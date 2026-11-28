<?php
// backfill_hot_brand_link.php：把 sp_hot_brand.link 统一截断为「协议://域名/」——域名后的路径、查询串全部丢弃
// 背景：运营要求外链只保留到域名根（如 http://www.acon.com/zh-tw/home → http://www.acon.com/）；
//       com.cn / com.tw / co.jp 等多段后缀按 parse_url 的 host 整体保留，不会截断到半截域名。
//       只缺尾斜杠的行（如 https://www.x.com）会补成 https://www.x.com/，统一形态。
// 用法（服务器上、以 root 跑——纯 PDO 直连、不碰 runtime/cache，无 www 属主文件问题）：
//   DB_PASS=*** php /tmp/backfill_hot_brand_link.php dry      # 只统计+打印样例，不改库
//   DB_PASS=*** php /tmp/backfill_hot_brand_link.php limit 1  # 只改 1 行跑通验证
//   DB_PASS=*** php /tmp/backfill_hot_brand_link.php all      # 分批事务全量改写
// 回滚：脚本在改每行之前先把该行的 UPDATE 回滚 SQL 写入
//   /www/wwwroot/backups/new.dzyjzj.com/database/rollback_hot_brand_link_<ts>.sql
//   （先写回滚、后改库，中途崩了已改的行也能还原）；另配合 mysqldump 整表备份双保险。
// 幂等：只更新「目标值 ≠ 现存值」的行，重跑 all 剩余命中应为 0。

// DB_CONF：数据库连接参数，密码走环境变量 DB_PASS，不落文件（与 scripts/reorder_goods_glm.php 同套路）
const DB_CONF = [
    'host'    => '127.0.0.1',
    'port'    => 3307,          // docker 容器 mysql8-new 映射的端口
    'db'      => 'nshop_tp8_v2',
    'user'    => 'root',
    'charset' => 'utf8mb4',
];

// BATCH：all 模式每多少行提交一次事务，500 行一批
const BATCH = 500;

// db()：建立 PDO 连接，关闭模拟预处理
function db(): PDO
{
    // 从环境变量取密码，拿不到就退出，不允许空密码硬连
    $pass = getenv('DB_PASS');
    // 密码缺失直接退出
    if ($pass === false || $pass === '') {
        fwrite(STDERR, "缺少环境变量 DB_PASS\n");
        exit(2);
    }
    // host/port 显式拼上，127.0.0.1 走 TCP 而不是 socket
    $dsn = sprintf('mysql:host=%s;port=%d;dbname=%s;charset=%s', DB_CONF['host'], DB_CONF['port'], DB_CONF['db'], DB_CONF['charset']);
    // 异常模式 + 关闭模拟预处理
    $pdo = new PDO($dsn, DB_CONF['user'], $pass, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ]);
    // 返回连接
    return $pdo;
}

// linkTarget()：算一行 link 的目标值——保留 协议://域名/，丢弃路径与查询串；解析失败返回 null（该行不动）
function linkTarget(string $link): ?string
{
    // 去首尾空格再解析
    $link = trim($link);
    // 空串不动
    if ($link === '') return null;
    // 解析 URL，取协议与域名
    $u = parse_url($link);
    // 协议或域名缺失的非法形态不动，留待人工处理
    if (!isset($u['scheme'], $u['host']) || $u['host'] === '') return null;
    // 目标值：协议://域名/（域名保留原大小写与多段后缀，如 com.cn 不被截半）
    return $u['scheme'] . '://' . $u['host'] . '/';
}

// loadRows()：全表取出 id/link
function loadRows(PDO $pdo): array
{
    // 只取两个用得到的字段
    return $pdo->query('SELECT id, link FROM sp_hot_brand ORDER BY id')->fetchAll();
}

// diffRows()：算出需要改写的行（id/old/new），与现存值相同的跳过保证幂等
function diffRows(array $rows): array
{
    // 有变化的行收集到这里
    $changed = [];
    // 统计无法解析、保持不动的行
    foreach ($rows as $r) {
        // 算目标值
        $target = linkTarget((string) $r['link']);
        // null = 空串或非法 URL，跳过不动
        if ($target === null) continue;
        // 与现存值相同就跳过——保证脚本幂等，重跑命中为 0
        if ($target === (string) $r['link']) continue;
        // 记录变化行：id、旧值、新值
        $changed[] = ['id' => (int) $r['id'], 'old' => (string) $r['link'], 'new' => $target];
    }
    // 返回变化集
    return $changed;
}

// openRollback()：打开回滚 SQL 文件并写入表头注释，返回文件句柄；失败立即退出
function openRollback()
{
    // 回滚文件固定放备份目录，带时间戳防覆盖
    $path = '/www/wwwroot/backups/new.dzyjzj.com/database/rollback_hot_brand_link_' . date('Ymd_His') . '.sql';
    // 打不开（目录不存在/权限不足）直接退出，绝不允许「边改库边没回滚」
    $fh = fopen($path, 'w');
    if ($fh === false) {
        fwrite(STDERR, "无法创建回滚文件: $path\n");
        exit(2);
    }
    // 表头注释：用途与生成时间
    fwrite($fh, "-- sp_hot_brand.link 截断为 协议://域名/ 的回滚（新值→旧值的反向 UPDATE，每行改库前先写入）\n");
    fwrite($fh, "-- 生成时间: " . date('Y-m-d H:i:s') . "\n\n");
    // 把路径打印出来供记录
    echo "回滚文件: $path\n";
    // 返回句柄
    return $fh;
}

// applyChanged()：把变化行按事务分批落库；每行先写回滚 SQL 并 fflush，再执行 UPDATE（先写回滚后改库）
function applyChanged(PDO $pdo, array $changed, int $limit): void
{
    // 打开回滚文件（失败即退出）
    $fh = openRollback();
    // 超出 limit 的行截掉；limit<=0 表示不限（all 模式）
    if ($limit > 0) {
        // 只取前 N 行做单条验证
        $changed = array_slice($changed, 0, $limit);
    }
    // 预编译按 id 更新 link 的语句
    $stmt = $pdo->prepare('UPDATE sp_hot_brand SET link = ? WHERE id = ?');
    // 分批计数器
    $done = 0;
    // 开启本批事务
    $pdo->beginTransaction();
    try {
        // 逐行处理变化集
        foreach ($changed as $c) {
            // 先把「新值改回旧值」的回滚 SQL 写进文件并立刻刷盘，之后才动库
            fwrite($fh, sprintf("UPDATE sp_hot_brand SET link = '%s' WHERE id = %d;\n", str_replace("'", "''", $c['old']), $c['id']));
            fflush($fh);
            // 执行 UPDATE：id 精确匹配，只动 link 一列
            $stmt->execute([$c['new'], $c['id']]);
            // 计数器累加
            $done++;
            // 达到一批的量就提交并开新事务
            if ($done % BATCH === 0) {
                // 提交本批事务
                $pdo->commit();
                // 进度打印
                echo "已提交 $done 行\n";
                // 开启下一批事务
                $pdo->beginTransaction();
            }
        }
        // 提交最后一批
        $pdo->commit();
    } catch (Throwable $e) {
        // 出任何异常立刻回滚当前事务，已提交批次靠回滚 SQL 还原
        if ($pdo->inTransaction()) $pdo->rollBack();
        // 关闭回滚文件
        fclose($fh);
        // 打印异常信息并退出
        fwrite(STDERR, '执行失败已 ROLLBACK: ' . $e->getMessage() . "\n");
        exit(1);
    }
    // 关闭回滚文件
    fclose($fh);
    // 打印本次实际改写行数
    echo "共改写 $done 行\n";
}

// main：按命令行参数分发 dry / limit N / all
$mode = $argv[1] ?? 'dry';
// 连接数据库
$pdo = db();
// 全表载入并统计
$rows = loadRows($pdo);
// 计算变化集
$changed = diffRows($rows);
// 打印总行数
echo '总行数: ' . count($rows) . "\n";
// 打印将改写的行数
echo '将改写: ' . count($changed) . " 行\n";

// dry：只打印样例不动库
if ($mode === 'dry') {
    // 打印前 30 条变化样例：id | 旧 → 新
    echo str_repeat('-', 60) . "\n";
    foreach (array_slice($changed, 0, 30) as $c) {
        echo sprintf("%6d | %s => %s\n", $c['id'], $c['old'], $c['new']);
    }
    // 样例超过 30 条时提示剩余未打印
    if (count($changed) > 30) {
        echo '… 其余 ' . (count($changed) - 30) . " 行未打印\n";
    }
    // dry 到此结束
    exit(0);
}

// limit N：只改前 N 行，用于先单条验证再放大
if ($mode === 'limit') {
    // 取命令行第二个参数作为 N，缺省 1
    $n = max(1, (int) ($argv[2] ?? 1));
    // 按限额执行
    applyChanged($pdo, $changed, $n);
    // 执行完退出
    exit(0);
}

// all：全量分批改写
if ($mode === 'all') {
    // 全量执行
    applyChanged($pdo, $changed, 0);
    // 幂等复核：重新载入并 diff，剩余应为 0
    $left = count(diffRows(loadRows($pdo)));
    // 打印复核结果
    echo "复核剩余待改: $left 行（应为 0）\n";
    // 正常退出
    exit(0);
}

// 未知模式给出用法提示
fwrite(STDERR, "未知模式: $mode（可用: dry / limit N / all）\n");
exit(1);
