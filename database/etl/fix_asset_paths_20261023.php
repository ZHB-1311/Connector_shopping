<?php
/**
 * 资源路径修正（会写库，按 AGENTS.md「数据库修改必须防护」流程实现）
 *
 * 两个作业，互不相交：
 *   hash: SKU 含 `#` 的立创商品，把 10 个资源字段里的裸 `#` 编码成 `%23`。
 *         `#` 在 URL 里是锚点分隔符，浏览器会丢弃其后内容 → 数据手册 404、后台图集裂图。
 *         logoimg 本来就已编码，不涉及。
 *   case: 把 `/storage/Product/` 改成 `/storage/product/`（Linux 区分大小写，磁盘是小写）。
 *         当前只有 1 行（96853，位于回收站）。
 *
 * 安全性：
 *   - dry 只打印「旧值 → 新值」并逐条核验目标文件是否存在于磁盘；
 *   - run 会先把受影响整行导出为 gz SQL，再写逐行回滚 SQL（先写回滚、后改库）；
 *   - 所有 UPDATE 在一个事务内执行，失败整体 ROLLBACK；
 *   - 幂等：替换是 `#`→`%23`、`Product/`→`product/` 的单向替换，重跑命中 0 行。
 *
 * 用法（服务器，root）：
 *   /www/server/php/82/bin/php fix_asset_paths_20261023.php dry [--job=hash|case]
 *   /www/server/php/82/bin/php fix_asset_paths_20261023.php run [--job=hash|case] [--only=<id>]
 */

$NEW_ROOT = '/www/wwwroot/new.dzyjzj.com';
$PUBLIC = $NEW_ROOT . '/public';
$BACKUP_DIR = '/www/wwwroot/backups/new.dzyjzj.com/database';

$mode = $argv[1] ?? 'dry';
if (!in_array($mode, ['dry', 'run'], true)) {
    fwrite(STDERR, "用法: php fix_asset_paths_20261023.php dry|run [--job=hash|case] [--only=<id>]\n");
    exit(2);
}
$job = 'all';
$only = null;
foreach ($argv as $a) {
    if (strpos($a, '--job=') === 0) {
        $job = substr($a, strlen('--job='));
    }
    if (strpos($a, '--only=') === 0) {
        $only = (int) substr($a, strlen('--only='));
    }
}
if (!in_array($job, ['hash', 'case', 'all'], true)) {
    fwrite(STDERR, "--job 只能是 hash / case / all\n");
    exit(2);
}

/** 10 个资源字段（都是路径或 JSON 路径数组） */
$FIELDS = ['logoimg', 'slider_image', 'epdf', 'ppdf', 'img2d', 'img3d', 'img3dlist', 'imglist', 'sgsimg', 'comimg'];

$pdo = new PDO(
    'mysql:host=127.0.0.1;port=3307;dbname=nshop_tp8_v2;charset=utf8mb4',
    'root',
    'huayu2024',
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]
);

// ---------- 收集待改行 ----------
$jobs = [];
if ($job === 'hash' || $job === 'all') {
    $jobs['hash'] = [
        'desc' => "裸 # 编码为 %23",
        'where' => implode(' OR ', array_map(fn($f) => "`{$f}` LIKE '%#%'", $FIELDS)),
        'transform' => fn(string $v): string => str_replace('#', '%23', $v),
    ];
}
if ($job === 'case' || $job === 'all') {
    // 兼容两种历史写法：`/storage/Product/` 与 JSON 转义斜杠 `\/storage\/Product\/`
    // （96853 的 slider_image 就是后者，普通 LIKE 匹配不到）
    $jobs['case'] = [
        'desc' => "/storage/Product/ → /storage/product/（含转义斜杠形式）",
        'where' => implode(' OR ', array_map(
            fn($f) => "(`{$f}` LIKE BINARY '%/storage/Product/%' OR `{$f}` LIKE BINARY '%Product/%')",
            $FIELDS
        )),
        'transform' => fn(string $v): string => str_replace(
            ['/storage/Product/', '\\/storage\\/Product\\/'],
            ['/storage/product/', '\\/storage\\/product\\/'],
            $v
        ),
    ];
}

/** 把 URL（可能带 %23 / version token）映射到磁盘，用于 dry 自检 */
function diskCheck(string $public, string $url): ?bool
{
    if ($url === '' || preg_match('#^(https?:)?//#i', $url) || strpos($url, '/storage/') !== 0) {
        return null;
    }
    $rel = substr($url, strlen('/storage/'));
    $rel = str_replace('\\/', '/', $rel);   // JSON 转义斜杠
    foreach (['?', '#'] as $c) {
        if (($p = strpos($rel, $c)) !== false) {
            $rel = substr($rel, 0, $p);
        }
    }
    $rel = rawurldecode($rel);
    $wm = 'watermark_image_cache/';
    if (strpos($rel, $wm) === 0) {
        $rel = preg_replace('/_watermark(\.[^.]+)?$/i', '$1', substr($rel, strlen($wm)));
        return is_file($public . '/storage/' . $rel);
    }
    return is_file($public . '/storage/' . $rel);
}

$plan = [];       // id => ['sku'=>, 'changes'=>[field=>[old,new]]]
$idSet = [];
foreach ($jobs as $name => $j) {
    // where 是「(...) OR (...) OR ...」，追加 AND 时必须先整段加括号，
    // 否则 AND 只作用于最后一个 OR 分支（--only 会失效）
    $sql = "SELECT id, sku, `" . implode('`,`', $FIELDS) . "` FROM sp_goods WHERE ({$j['where']})";

    if ($only !== null) {
        $sql .= ' AND id = ' . $only;
    }
    $rows = $pdo->query($sql)->fetchAll();
    foreach ($rows as $r) {
        $id = (int) $r['id'];
        $changes = [];
        foreach ($FIELDS as $f) {
            $old = (string) ($r[$f] ?? '');
            if ($old === '') {
                continue;
            }
            $new = ($j['transform'])($old);
            if ($new !== $old) {
                $changes[$f] = [$old, $new];
            }
        }
        if (!$changes) {
            continue;
        }
        if (!isset($plan[$id])) {
            $plan[$id] = ['sku' => $r['sku'], 'jobs' => [], 'changes' => []];
        }
        $plan[$id]['jobs'][] = $name;
        $plan[$id]['changes'] += $changes;
        $idSet[$id] = true;
    }
}
ksort($plan);

echo "模式: {$mode}  作业: {$job}  命中商品: ", count($plan), " 件\n\n";
if (!$plan) {
    echo "没有需要修改的行（已幂等）。\n";
    exit(0);
}

$warn = 0;
foreach ($plan as $id => $p) {
    printf("== id=%d sku=%s  作业=%s\n", $id, $p['sku'], implode(',', array_unique($p['jobs'])));
    foreach ($p['changes'] as $f => [$old, $new]) {
        printf("   %-12s %s\n", $f, $old);
        printf("   %-12s → %s\n", '', $new);
        // 校验新路径指向的文件是否存在（JSON 数组逐条）
        $vals = [];
        if ($new !== '' && $new[0] === '[') {
            $arr = json_decode($new, true);
            $vals = is_array($arr) ? $arr : [$new];
        } else {
            $vals = [$new];
        }
        foreach ($vals as $v) {
            if (!is_string($v)) {
                continue;
            }
            $ok = diskCheck($PUBLIC, $v);
            if ($ok === false) {
                printf("   [WARN] 磁盘无此文件: %s\n", $v);
                $warn++;
            }
        }
    }
    echo "\n";
}
if ($warn > 0) {
    printf("⚠ 有 %d 个新路径指向的文件不存在，请确认后再 run。\n", $warn);
}

if ($mode === 'dry') {
    echo "dry-run 结束（未改动数据库）。执行: php fix_asset_paths_20261023.php run --job={$job}\n";
    exit($warn > 0 ? 1 : 0);
}

// ---------- run：备份 → 回滚 SQL → 事务改动 ----------
if (!is_dir($BACKUP_DIR) || !is_writable($BACKUP_DIR)) {
    fwrite(STDERR, "备份目录不可写: {$BACKUP_DIR}（请以 root 运行）\n");
    exit(2);
}
$ids = array_keys($plan);
$ts = date('Ymd_His');
$base = $BACKUP_DIR . '/asset_paths_fix_' . $job . '_' . $ts;

// 1) 整行备份（全列 INSERT），先于任何写操作
$cols = array_column($pdo->query('SHOW COLUMNS FROM sp_goods')->fetchAll(), 'Field');
$selCols = implode(',', array_map(fn($c) => '`' . $c . '`', $cols));
$rows = $pdo->query(
    'SELECT ' . $selCols . ' FROM sp_goods WHERE id IN (' . implode(',', array_map('intval', $ids)) . ')'
)->fetchAll();

$dump = "-- sp_goods 备份（资产路径修正 {$job}，{$ts}）\n-- 命中 id: " . implode(',', $ids) . "\n"
    . "SET NAMES utf8mb4;\n";
foreach ($rows as $r) {
    $vals = [];
    foreach ($cols as $c) {
        $v = $r[$c];
        $vals[] = $v === null ? 'NULL' : $pdo->quote((string) $v);
    }
    $dump .= 'INSERT INTO `sp_goods` (' . $selCols . ') VALUES (' . implode(',', $vals) . ");\n";
}
$gz = gzencode($dump, 6);
if (@file_put_contents($base . '.sql.gz', $gz) === false) {
    fwrite(STDERR, "整行备份写入失败\n");
    exit(2);
}
printf("整行备份: %s.sql.gz（%d 行，%d 字节）\n", $base, count($rows), strlen($gz));

// 2) 逐行回滚 SQL（先写盘，再改库）
$rollback = "-- 回滚：资产路径修正 {$job}（{$ts}）\nSET NAMES utf8mb4;\n";
foreach ($plan as $id => $p) {
    $sets = [];
    foreach ($p['changes'] as $f => [$old, $new]) {
        $sets[] = "`{$f}`=" . $pdo->quote($old);
    }
    $rollback .= 'UPDATE `sp_goods` SET ' . implode(',', $sets) . ' WHERE `id`=' . (int) $id . ";\n";
}
if (@file_put_contents($base . '.rollback.sql', $rollback) === false) {
    fwrite(STDERR, "回滚 SQL 写入失败\n");
    exit(2);
}
echo "回滚 SQL: {$base}.rollback.sql\n";

// 3) 事务内改动 + 立即复核
$pdo->beginTransaction();
try {
    $st = $pdo->prepare('UPDATE sp_goods SET ' . implode(',', array_map(fn($f) => "`{$f}`=?", $FIELDS)) . ' WHERE id=?');
    $affected = 0;
    foreach ($plan as $id => $p) {
        // 重新读取当前值，避免覆盖并发改动
        $cur = $pdo->query('SELECT `' . implode('`,`', $FIELDS) . "` FROM sp_goods WHERE id=" . (int) $id)->fetch();
        if (!$cur) {
            throw new RuntimeException("行不存在: {$id}");
        }
        $vals = [];
        foreach ($FIELDS as $f) {
            $old = (string) ($cur[$f] ?? '');
            $vals[] = isset($p['changes'][$f]) ? $p['changes'][$f][1] : $old;
        }
        $st->execute([...$vals, $id]);
        $affected += $st->rowCount();
    }
    // 事务内复核：改动字段里不应再有残留
    if ($job === 'hash' || $job === 'all') {
        $left = (int) $pdo->query(
            'SELECT COUNT(*) FROM sp_goods WHERE id IN (' . implode(',', array_map('intval', $ids)) . ") AND ("
            . implode(' OR ', array_map(fn($f) => "`{$f}` LIKE '%#%'", $FIELDS)) . ')'
        )->fetchColumn();
        if ($left > 0) {
            throw new RuntimeException("事务内复核失败：仍有 {$left} 行含 #");
        }
    }
    if ($job === 'case' || $job === 'all') {
        $left = (int) $pdo->query(
            'SELECT COUNT(*) FROM sp_goods WHERE id IN (' . implode(',', array_map('intval', $ids)) . ") AND ("
            . implode(' OR ', array_map(fn($f) => "`{$f}` LIKE BINARY '%/storage/Product/%'", $FIELDS)) . ')'
        )->fetchColumn();
        if ($left > 0) {
            throw new RuntimeException("事务内复核失败：仍有 {$left} 行含大写 Product/");
        }
    }
    $pdo->commit();
    printf("已提交：%d 件商品，UPDATE 影响 %d 行\n", count($plan), $affected);
} catch (\Throwable $e) {
    $pdo->rollBack();
    fwrite(STDERR, "执行失败，已 ROLLBACK：{$e->getMessage()}\n");
    fwrite(STDERR, "备份仍在 {$base}.sql.gz，可用它恢复\n");
    exit(1);
}

// 4) 提交后再跑一次 dry 等价检查（幂等）
foreach ($jobs as $name => $j) {
    $sql = "SELECT COUNT(*) FROM sp_goods WHERE ({$j['where']})";
    if ($only !== null) {
        $sql .= ' AND id = ' . $only;
    }
    printf("复核 %s 剩余命中: %d\n", $name, (int) $pdo->query($sql)->fetchColumn());
}
