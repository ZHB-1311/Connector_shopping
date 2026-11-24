<?php
// reorder_goods_glm.php：把 sp_goods 中 Product_Source<>1 的商品按 create_time,id 升序重新编号为 HYC_000001…HYC_N
// Product_Source=1 的行一行都不动。三种用法：
//   dry   —— 只统计并打印首尾样例，不做任何修改
//   limit —— 只改前 N 行（先 --limit=1 跑通再放大）
//   all   —— 分批事务全量改写，同时逐行写回滚 SQL
//
// 用法（服务器上、以 www 用户跑）：
//   su -s /bin/bash www -c 'php /tmp/reorder_goods_glm.php dry'
//   su -s /bin/bash www -c 'php /tmp/reorder_goods_glm.php limit 1'
//   su -s /bin/bash www -c 'php /tmp/reorder_goods_glm.php all'
//
// 回滚：zcat <回滚文件> | mysql ... （回滚文件路径由脚本打印）

// DB_CONF：数据库连接参数直接写在这里，避免依赖 TP 框架引导和 .env 解析
const DB_CONF = [
    'host'    => '127.0.0.1',
    'port'    => 3307,          // docker 容器 mysql8-new 映射的端口
    'db'      => 'nshop_tp8_v2',
    'user'    => 'root',
    'pass'    => '',            // 实际值从环境变量 DB_PASS 传入，不落文件
    'charset' => 'utf8mb4',
];

// PS1_FILTER：定义「要重排」的行范围——凡是 Product_Source 不等于 1（含 NULL）的都要重排
const PS1_FILTER = '(Product_Source <> 1 OR Product_Source IS NULL)';

// BATCH：每多少行提交一次事务，2000 行一批，兼顾速度与回滚粒度
const BATCH = 2000;

// 后缀必须补到 6 位；超过 6 位的商品号会自然变成 7 位，不会截断
const PREFIX = 'HYC_';

// db()：建立 PDO 连接，关闭模拟预处理，保证 LIMIT 参数按整数下发
function db(): PDO
{
    // 从环境变量取密码，避免写进仓库
    $pass = getenv('DB_PASS');
    // 拿不到密码就直接退出，不允许空密码硬连
    if ($pass === false || $pass === '') {
        fwrite(STDERR, "缺少环境变量 DB_PASS\n");
        exit(2);
    }
    // host/port 显式拼上，127.0.0.1 走 TCP 而不是 socket
    $dsn = sprintf('mysql:host=%s;port=%d;dbname=%s;charset=%s', DB_CONF['host'], DB_CONF['port'], DB_CONF['db'], DB_CONF['charset']);
    // 长超时 + 关闭模拟预处理：13 万行批量更新需要更长的默认超时
    $pdo = new PDO($dsn, DB_CONF['user'], $pass, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ]);
    return $pdo;
}

// totalRows()：统计需要重排的总行数，用于校验与进度
function totalRows(PDO $pdo): int
{
    // 直接用过滤条件计数，走 Product_Source 的普通扫描，13 万行很快
    $n = $pdo->query('SELECT COUNT(*) FROM sp_goods WHERE ' . PS1_FILTER)->fetchColumn();
    return (int)$n;
}

// buildList()：按 create_time,id 升序生成「id → 新 glm」的完整映射，同时保留旧 glm
// 之所以一次性读进内存：13 万行×3 个字段约几十 MB，换来的是一次性定死顺序、绝不漂移
function buildList(PDO $pdo): array
{
    // 排序键写死 create_time ASC, id ASC：4.6 万行同 create_time 时靠 id 兜底保证唯一顺序
    $sql = 'SELECT id, glm, create_time FROM sp_goods WHERE ' . PS1_FILTER . ' ORDER BY create_time ASC, id ASC';
    // 只取需要改的列，不 SELECT *
    $rows = $pdo->query($sql)->fetchAll();
    // 序号从 1 开始
    $seq = 1;
    // 输出列表，每项含 id、旧值、新值
    $list = [];
    // 按排序好的顺序逐个分配新编号
    foreach ($rows as $r) {
        // %06d 补零到 6 位，超过 6 位不截断
        $new = PREFIX . sprintf('%06d', $seq);
        $list[] = [
            'id'   => (int)$r['id'],
            'old'  => (string)$r['glm'],
            'new'  => $new,
        ];
        $seq++;
    }
    return $list;
}

// cmdDry()：只打印统计与首尾样例，供人工核对后再执行
function cmdDry(PDO $pdo): void
{
    $total = totalRows($pdo);
    $list  = buildList($pdo);
    echo "待重排行数: {$total}（读取到 " . count($list) . " 行）\n";
    // 首尾样例各打印 5 条，同一时刻的大批数据也抽查一行
    $sample = array_slice($list, 0, 5);
    $tail   = array_slice($list, -5);
    echo "---- 前 5 行 ----\n";
    foreach ($sample as $x) {
        printf("id=%-8d 旧=%-14s 新=%s\n", $x['id'], $x['old'], $x['new']);
    }
    echo "---- 后 5 行 ----\n";
    foreach ($tail as $x) {
        printf("id=%-8d 旧=%-14s 新=%s\n", $x['id'], $x['old'], $x['new']);
    }
    // 统计有多少行的 glm 实际会变化（同号同格式的不变，也要算进“命中”）
    $changed = 0;
    foreach ($list as $x) {
        if ($x['old'] !== $x['new']) {
            $changed++;
        }
    }
    echo "旧值≠新值 的行数: $changed\n";
}

// writeRollback()：把「新→旧」的反向 SQL 追加写到回滚文件，逐行执行
// glm 是 NOT NULL 所以不会出现 NULL 旧值；格式只有字母/数字/横杠，仍需转义以防万一
function writeRollback($fh, array $x): void
{
    // 单引号内的 ' 和 \ 需要转义，addslashes 正好覆盖这两种
    $old = addslashes($x['old']);
    fwrite($fh, sprintf("UPDATE sp_goods SET glm='%s' WHERE id=%d;\n", $old, $x['id']));
}

// cmdApply()：分批事务执行改写，$limit=0 表示全量
function cmdApply(PDO $pdo, int $limit): void
{
    $list = buildList($pdo);
    $total = count($list);
    // limit 大于 0 时只截取前 N 行
    if ($limit > 0) {
        $list = array_slice($list, 0, $limit);
    }
    $job = count($list);
    echo "本次将改写 $job 行（总待重排 $total 行）\n";
    // 回滚文件用时间戳命名，放备份目录，与 SQL 备份同处
    $ts = date('Ymd_His');
    $rbDir  = '/www/wwwroot/backups/new.dzyjzj.com/database';
    $rbFile = "$rbDir/rollback_goods_glm_$ts.sql";
    $snapFile = "$rbDir/snapshot_goods_glm_$ts.tsv";
    // dry 之外的执行都必须有可写的备份目录，否则拒绝动库
    if (!is_writable($rbDir)) {
        fwrite(STDERR, "备份目录不可写: $rbDir（请以 root 跑或先 chown）\n");
        exit(3);
    }
    $rb   = fopen($rbFile, 'w');
    $snap = fopen($snapFile, 'w');
    // 快照先写表头，便于人工比对
    fwrite($snap, "id\told_glm\tcreate_time\tnew_glm\n");
    // 更新语句只改 glm 一列，避免碰其他字段
    $stmt = $pdo->prepare('UPDATE sp_goods SET glm=? WHERE id=?');
    $done = 0;
    // 分批：每 BATCH 行一个事务，一起提交
    foreach (array_chunk($list, BATCH) as $chunk) {
        $pdo->beginTransaction();
        try {
            foreach ($chunk as $x) {
                // 先把回滚写进磁盘，再改库：中途崩了已改的行也能还原
                writeRollback($rb, $x);
                fflush($rb);
                // 快照同样先写
                fwrite($snap, sprintf("%d\t%s\t-\t%s\n", $x['id'], $x['old'], $x['new']));
                // 执行单行更新
                $stmt->execute([$x['new'], $x['id']]);
                $done++;
            }
            // 整批成功才提交
            $pdo->commit();
        } catch (Throwable $e) {
            // 任何异常立即回滚本批，保留备份与已有回滚文件
            $pdo->rollBack();
            fflush($rb);
            fflush($snap);
            fwrite(STDERR, "第 $done 行处失败，本批已回滚: " . $e->getMessage() . "\n");
            fwrite(STDERR, "回滚文件: $rbFile\n快照文件: $snapFile\n");
            exit(4);
        }
        // 每批打印一次进度
        echo "已提交 $done / $job\n";
    }
    fflush($rb);
    fflush($snap);
    fclose($rb);
    fclose($snap);
    echo "完成：$done 行\n回滚文件: $rbFile\n快照文件: $snapFile\n";
    echo "回滚命令见上方回滚文件路径，直接用 mysql 执行该 .sql 即可\n";
}

// verify()：跑完统计格式分布与重号数，确认结果正确
function verify(PDO $pdo): void
{
    // 检查 PS≠1 的行是否全部是 HYC_+6位数字
    $bad = $pdo->query("SELECT COUNT(*) FROM sp_goods WHERE " . PS1_FILTER . " AND glm NOT REGEXP '^HYC_[0-9]{6,}$'")->fetchColumn();
    // 检查 PS≠1 内部是否有重复
    $dup = $pdo->query("SELECT COUNT(*) FROM (SELECT glm FROM sp_goods WHERE " . PS1_FILTER . " GROUP BY glm HAVING COUNT(*)>1) t")->fetchColumn();
    // PS=1 是否有被误改（应为 HYC- 横杠）
    $ps1 = $pdo->query("SELECT COUNT(*) FROM sp_goods WHERE Product_Source=1 AND glm LIKE 'HYC\\_%'")->fetchColumn();
    $min = $pdo->query("SELECT MIN(glm), MAX(glm) FROM sp_goods WHERE " . PS1_FILTER)->fetchAll(PDO::FETCH_NUM)[0];
    echo "格式不符: $bad | PS≠1 重号组数: $dup | PS=1 被改成下划线的行: $ps1 | 范围: {$min[0]} ~ {$min[1]}\n";
}

// main：解析命令行参数，决定跑哪个模式
$mode  = $argv[1] ?? 'dry';
$limit = (int)($argv[2] ?? 0);
$pdo   = db();
if ($mode === 'dry') {
    cmdDry($pdo);
} elseif ($mode === 'limit' || $mode === 'all') {
    cmdApply($pdo, $mode === 'limit' ? $limit : 0);
    verify($pdo);
} elseif ($mode === 'verify') {
    verify($pdo);
} else {
    fwrite(STDERR, "未知模式: $mode（可选 dry / limit N / all / verify）\n");
    exit(1);
}
