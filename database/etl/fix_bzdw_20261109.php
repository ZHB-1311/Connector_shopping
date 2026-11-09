<?php
/**
 * fix_bzdw_20261109.php：把 sp_goods.bzdw 的「托盘」统一成「吸塑盘」、「散装」统一成「编带」；
 *                    可选地把 attrs 里「包装方式/包装/方式」类参数的值做同样的替换。
 * 用法（在服务器上以 www 跑，避免 runtime 留下 root 属主文件）：
 *   php fix_bzdw_20261109.php dry              # 只统计 + 打印将命中的 id 与旧值→新值，不改库
 *   php fix_bzdw_20261109.php backup <kind>    # 生成整行备份+行级回滚 SQL（kind = bzdw | attrs）
 *   php fix_bzdw_20260909.php run  <kind>      # 真正执行（kind = bzdw | attrs），分批+事务
 * 参数 kind：bzdw = 只改 bzdw 字段；attrs = 只改 attrs 里的包装类参数值。
 * 备份/回滚文件统一放 /www/wwwroot/backups/new.dzyjzj.com/database/。
 */

// 统一入口：按命令行第一个参数分派到 dry / backup / run
$cmd = $argv[1] ?? 'dry';
// 第二参数是本次要处理的列（bzdw 或 attrs）
$kind = $argv[2] ?? 'bzdw';
// 允许的 kind 白名单，防止误传导致奇怪的行为
if (!in_array($kind, ['bzdw', 'attrs'], true)) {
    // 传错就直接退出，不要靠猜
    fwrite(STDERR, "kind 只能是 bzdw 或 attrs\n");
    // 非 0 退出码方便 shell 判断失败
    exit(2);
}

// 数据库连接：容器 mysql8-new 映射在宿主 3307 端口，库 nshop_tp8_v2
$dsn = 'mysql:host=127.0.0.1;port=3307;dbname=nshop_tp8_v2;charset=utf8mb4';
// 连接参数：关掉模拟预处理以保证 int 绑定类型干净
$pdo = new PDO($dsn, 'root', 'huayu2024', [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,   // 出错就抛异常，不要静默继续
    PDO::ATTR_EMULATE_PREPARES => false,           // 真预处理，避免拼接注入
]);

// BACKUP_DIR：备份与回滚 SQL 的落盘目录（服务器规范路径）；www 用户无写权限时由环境变量改到 /tmp，事后由 root 移过去
define('BACKUP_DIR', rtrim(getenv('BZDW_BACKUP_DIR') ?: '/www/wwwroot/backups/new.dzyjzj.com/database/', '/') . '/');

// MAP：旧值 → 新值 的映射表，只处理这四个键
$MAP = ['托盘' => '吸塑盘', '散装' => '编带'];

// PACK_KEYS：attrs 里算「包装类参数名」的白名单（三种写法都见过）
$PACK_KEYS = ['包装方式', '包装/方式', '包装'];

// charLen：按字符（不是字节）截断，用于打印样例时避免切坏中文
function charLen($s, $n = 120) {
    // mb_substr 按字符切，UTF-8 中文不会变乱码
    return mb_substr($s, 0, $n, 'UTF-8');
}

// mapAttrs：把一条 attrs JSON 里包装类参数的值做映射；返回 [新JSON, 变更描述数组]
// 变更描述形如 ['包装方式: 托盘 -> 吸塑盘']，空数组表示这条不需要改
function mapAttrs($raw, array $map, array $packKeys) {
    // 空值或非字符串直接跳过，避免 json_decode(null) 的 8.4 弃用警告
    if (!is_string($raw) || trim($raw) === '') return [null, []];
    // 解析 JSON；保持关联数组风格即可（这里只用 name/value 两个键）
    $arr = json_decode($raw, true);
    // 解析失败（历史脏数据）就不动它，交给上层记日志
    if (!is_array($arr)) return [null, []];
    // 收集本条发生的变更，供日志与回滚说明使用
    $diffs = [];
    // 是否真的改过东西，决定要不要重新编码写回
    $changed = false;
    // 逐条参数检查：只认包装类参数名，且值精确等于映射旧值
    foreach ($arr as $i => $row) {
        // 结构不合法（不是对象或缺键）就跳过这一条
        if (!is_array($row)) continue;
        // 参数名
        $name = $row['name'] ?? null;
        // 参数值
        $val  = $row['value'] ?? null;
        // 名字必须是包装类白名单之一，否则不管（避免误伤「托盘式」之类别的参数）
        if (!is_string($name) || !in_array($name, $packKeys, true)) continue;
        // 值必须精确等于旧值，才替换
        if (!is_string($val) || !isset($map[$val])) continue;
        // 写回新值
        $arr[$i]['value'] = $map[$val];
        // 记一条变更描述
        $diffs[] = $name . ': ' . $val . ' -> ' . $map[$val];
        // 标记已变更
        $changed = true;
    }
    // 没变更就不用重新编码（保持原字节不变，避免无谓改写）
    if (!$changed) return [null, []];
    // JSON_UNESCAPED_UNICODE 保持中文原样，不转 \uXXXX
    return [json_encode($arr, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), $diffs];
}

// collectBzdw：取出所有 bzdw 命中旧值的行（id, 旧 bzdw）
function collectBzdw(PDO $pdo) {
    // 只取两列，按 id 排序保证输出稳定、便于分批
    $st = $pdo->query("SELECT id, bzdw FROM sp_goods WHERE bzdw IN ('托盘','散装') ORDER BY id");
    // 直接取全量，数量约 4k，内存无压力
    return $st->fetchAll(PDO::FETCH_ASSOC);
}

// collectAttrs：取出 attrs 里可能含旧值的行（id, attrs），再用 mapAttrs 精判
function collectAttrs(PDO $pdo, array $map, array $packKeys) {
    // 先用 LIKE 粗筛减少行数（6021 行左右）——注意 LIKE 只是粗筛，真正判定在 mapAttrs
    $st = $pdo->query("SELECT id, attrs FROM sp_goods WHERE attrs LIKE '%托盘%' OR attrs LIKE '%散装%' ORDER BY id");
    // 结果集
    $rows = [];
    // 逐行精判
    while ($r = $st->fetch(PDO::FETCH_ASSOC)) {
        // 精判：只有包装类参数且值精确匹配才算命中
        [$new, $diffs] = mapAttrs($r['attrs'], $map, $packKeys);
        // 未命中的行丢掉（属于「托盘式」等其它含义）
        if ($new === null) continue;
        // 记下旧值/新值/变更说明
        $rows[] = ['id' => (int)$r['id'], 'old' => $r['attrs'], 'new' => $new, 'diffs' => $diffs];
    }
    // 返回精确命中集
    return $rows;
}

// sqlQuote：把字符串安全地写成 SQL 字面量（用于回滚脚本），走 PDO 的 quote 并改成 MySQL 习惯
function sqlQuote(PDO $pdo, $s) {
    // 用 utf8mb4 连接 quote，中文与 emoji 都不会被截断
    return str_replace("\\'", "''", $pdo->quote((string)$s));
}

// ---------- dry：只统计与抽样，不改库 ----------
if ($cmd === 'dry') {
    // 当前分布，便于前后对比
    echo "== 当前 bzdw 分布（托盘/散装/吸塑盘/编带）\n";
    // 统计四条
    foreach ($pdo->query("SELECT bzdw, COUNT(*) c FROM sp_goods WHERE bzdw IN ('托盘','散装','吸塑盘','编带') GROUP BY bzdw") as $r) {
        echo "  {$r['bzdw']}\t{$r['c']}\n";
    }
    // kind = bzdw 时统计字段命中数
    if ($kind === 'bzdw') {
        // 取出命中集
        $rows = collectBzdw($pdo);
        // 打印总行数
        echo "\n== bzdw 将改写 " . count($rows) . " 行\n";
        // 按新值分组计数
        $by = [];
        // 逐行归类（键可能还没建过，先兜底 0，否则 PHP 报 Undefined array key）
        foreach ($rows as $r) {
            $by[$r['bzdw']] = ($by[$r['bzdw']] ?? 0) + 1;
        }
        // 输出分组结果
        foreach ($by as $k => $v) {
            echo "  {$k} -> " . $MAP[$k] . "：{$v}\n";
        }
        // 打前 5 条样例（id 与旧值→新值）
        echo "\n== 样例（前 5 条）\n";
        // 截取前 5
        foreach (array_slice($rows, 0, 5) as $r) {
            echo "  id={$r['id']}  {$r['bzdw']} -> " . $MAP[$r['bzdw']] . "\n";
        }
    } else {
        // kind = attrs 时做精确匹配统计
        $rows = collectAttrs($pdo, $MAP, $PACK_KEYS);
        // 打印一行
        echo "\n== attrs 将改写 " . count($rows) . " 行\n";
        // 统计每个参数名被改了多少次
        $byKey = [];
        // 逐行累计
        foreach ($rows as $r) {
            // 一条行里可能有多个参数被改
            foreach ($r['diffs'] as $d) {
                // 取出「参数名: 旧 -> 新」里的参数名部分
                $k = strstr($d, ':', true);
                // 计数
                $byKey[$k] = ($byKey[$k] ?? 0) + 1;
            }
        }
        // 输出按参数名分组
        foreach ($byKey as $k => $v) {
            echo "  {$k}：{$v} 处\n";
        }
        // 打前 3 条样例
        echo "\n== 样例（前 3 条）\n";
        // 截取前 3
        foreach (array_slice($rows, 0, 3) as $r) {
            echo "  id={$r['id']}  " . implode('; ', $r['diffs']) . "\n";
        }
    }
    // dry 模式下到此结束
    echo "\n(dry-run 未修改任何数据)\n";
    // 正常退出
    exit(0);
}

// ---------- backup：整行备份 + 行级回滚 SQL ----------
if ($cmd === 'backup') {
    // 备份目录必须已存在（不存在就报错，而不是悄悄写到别处）——仅当用的是默认规范目录时检查
    if (!is_dir(BACKUP_DIR) || !is_writable(BACKUP_DIR)) {
        // 明确提示改道方式，避免「以为备份了其实没写」
        fwrite(STDERR, "备份目录不可写：" . BACKUP_DIR . "\n以 www 跑时请设环境变量 BZDW_BACKUP_DIR=/tmp/bzdw_bak（先 mkdir）\n");
        // 非 0 退出
        exit(4);
    }
    // 时间戳，保证每次文件唯一
    $ts = date('Ymd_His');
    // kind = bzdw 时的备份文件名
    if ($kind === 'bzdw') {
        // 先取命中 id 列表，用显式 id IN (...) 备份（不能用子查询，会静默导 0 行）
        $rows = collectBzdw($pdo);
        // id 列表
        $ids = array_map(function ($r) { return (int)$r['id']; }, $rows);
        // 没有命中就不用备份
        if (!$ids) {
            // 提示并退出
            echo "没有需要备份的行\n";
            // 正常结束
            exit(0);
        }
        // 分块拼 id 列表，避免 IN 过长
        $out = BACKUP_DIR . "sp_goods_bzdw_before_{$ts}.sql";
        // 打开文件写 INSERT 形式备份（每行一条 INSERT，恢复简单）
        $fh = fopen($out, 'w');
        // 写表头注释
        fwrite($fh, "-- 备份：sp_goods(id,bzdw) 命中 托盘/散装 的整行字段\n");
        // 按 500 个 id 一批查整行
        foreach (array_chunk($ids, 500) as $chunk) {
            // 拼 IN 列表（全是 int，直接内联安全）
            $in = implode(',', $chunk);
            // 取整行
            $st = $pdo->query("SELECT * FROM sp_goods WHERE id IN ({$in}) ORDER BY id");
            // 逐行生成 INSERT 语句
            while ($r = $st->fetch(PDO::FETCH_ASSOC)) {
                // 列名
                $cols = implode('`,`', array_keys($r));
                // 值，全部走 quote
                $vals = implode(',', array_map(function ($v) use ($pdo) { return $v === null ? 'NULL' : sqlQuote($pdo, $v); }, array_values($r)));
                // 写成 REPLACE INTO，保证可重复执行
                fwrite($fh, "REPLACE INTO `sp_goods` (`{$cols}`) VALUES ({$vals});\n");
            }
        }
        // 关文件
        fclose($fh);
        // 回滚 SQL：逐行 UPDATE 回旧值
        $rb = BACKUP_DIR . "sp_goods_bzdw_rollback_{$ts}.sql";
        // 打开
        $fh2 = fopen($rb, 'w');
        // 写注释
        fwrite($fh2, "-- 回滚：把 bzdw 改回旧值（逐行 UPDATE）\nSTART TRANSACTION;\n");
        // 逐行写 UPDATE
        foreach ($rows as $r) {
            // 只回滚本项目改过的值，防止把别人后来改的值也覆盖
            fwrite($fh2, "UPDATE `sp_goods` SET `bzdw`=" . sqlQuote($pdo, $r['bzdw']) . " WHERE `id`={$r['id']} AND `bzdw`=" . sqlQuote($pdo, $MAP[$r['bzdw']]) . ";\n");
        }
        // 结束事务
        fwrite($fh2, "COMMIT;\n");
        // 关文件
        fclose($fh2);
        // 输出路径与行数
        echo "备份：{$out}（" . count($ids) . " 行）\n回滚：{$rb}\n";
    } else {
        // kind = attrs：精确命中集
        $rows = collectAttrs($pdo, $MAP, $PACK_KEYS);
        // 没命中就不用备份
        if (!$rows) {
            // 提示
            echo "没有需要备份的行\n";
            // 结束
            exit(0);
        }
        // 整行备份（只备份 id + attrs 即可回滚，但整行更稳；这里为省体积只存 id/attrs）
        $out = BACKUP_DIR . "sp_goods_attrs_before_{$ts}.sql";
        // 打开
        $fh = fopen($out, 'w');
        // 注释
        fwrite($fh, "-- 备份：sp_goods.attrs 命中包装类参数(托盘/散装) 的旧值\n");
        // 逐行写 UPDATE 形式的「恢复旧值」语句，本身就是完整回滚（JSON 列必须 CAST 比较）
        foreach ($rows as $r) {
            // 只在当前值仍是本次写入的新值时才恢复，避免覆盖后续改动
            fwrite($fh, "UPDATE `sp_goods` SET `attrs`=" . sqlQuote($pdo, $r['old']) . " WHERE `id`={$r['id']} AND CAST(`attrs` AS CHAR)=" . sqlQuote($pdo, $r['new']) . ";\n");
        }
        // 关文件
        fclose($fh);
        // 回滚文件同内容（保证符合「回滚脚本」规范），另存一份便于区分
        $rb = BACKUP_DIR . "sp_goods_attrs_rollback_{$ts}.sql";
        // 复制
        copy($out, $rb);
        // 输出路径
        echo "备份/回滚：{$out}\n           {$rb}（" . count($rows) . " 行）\n";
    }
    // 正常退出
    exit(0);
}

// ---------- run：事务 + 分批执行 ----------
if ($cmd === 'run') {
    // 先要求已备份：检查目录里当天是否有对应备份
    $has = glob(BACKUP_DIR . "sp_goods_{$kind}_before_" . date('Ymd') . "*.sql");
    // 没备份就不许跑
    if (!$has) {
        // 明确报错
        fwrite(STDERR, "未找到今日备份（" . BACKUP_DIR . "sp_goods_{$kind}_before_" . date('Ymd') . "*.sql），请先跑 backup\n");
        // 非 0 退出
        exit(3);
    }
    // kind = bzdw 分支
    if ($kind === 'bzdw') {
        // 命中集
        $rows = collectBzdw($pdo);
        // 统计成功条数
        $done = 0;
        // 每 500 行一个事务，出问题能及时停下
        foreach (array_chunk($rows, 500) as $chunk) {
            // 开事务
            $pdo->beginTransaction();
            // 预处理：UPDATE 限定当前值仍是旧值，保证幂等
            $st = $pdo->prepare("UPDATE sp_goods SET bzdw=? WHERE id=? AND bzdw=?");
            // 逐行执行
            foreach ($chunk as $r) {
                // 新值/ id / 旧值
                $st->execute([$MAP[$r['bzdw']], $r['id'], $r['bzdw']]);
                // 累计（0 表示已被改过，忽略）
                $done += $st->rowCount();
            }
            // 提交本批
            $pdo->commit();
            // 打印进度
            echo "已改 {$done} 行\n";
        }
        // 收尾统计
        echo "bzdw 完成，共 {$done} 行\n";
    } else {
        // attrs 分支：命中集已在内存中，直接分批更
        $rows = collectAttrs($pdo, $MAP, $PACK_KEYS);
        // 成功条数
        $done = 0;
        // 每 200 行一批（attrs 单行较大，批次小一点）
        foreach (array_chunk($rows, 200) as $chunk) {
            // 开事务
            $pdo->beginTransaction();
            // 预处理：限定旧值仍一致，幂等；attrs 是 JSON 列，直接与字符串比较永远不等，必须 CAST 成文本再比
            $st = $pdo->prepare("UPDATE sp_goods SET attrs=? WHERE id=? AND CAST(attrs AS CHAR)=?");
            // 逐行写
            foreach ($chunk as $r) {
                // 新值 / id / 旧值
                $st->execute([$r['new'], $r['id'], $r['old']]);
                // 累计
                $done += $st->rowCount();
            }
            // 提交
            $pdo->commit();
            // 进度
            echo "已改 {$done} 行\n";
        }
        // 收尾
        echo "attrs 完成，共 {$done} 行\n";
    }
    // 正常退出
    exit(0);
}

// 其它命令
fwrite(STDERR, "未知命令：{$cmd}\n");
// 退出码 2
exit(2);
