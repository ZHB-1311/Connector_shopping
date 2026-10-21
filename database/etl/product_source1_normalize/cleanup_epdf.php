<?php
/**
 * S1 清垃圾（只改数据库，不动任何文件）：
 * Product_Source=1 的 epdf 一律收敛为 ppdf（= 水印版由 WatermarkService 读取时生成）。
 *
 * 背景：老站把「工程图」写进 epdf（图片/PDF 都有），新站 Source 2/3 的语义是
 *       epdf = ppdf 的水印版。按用户 2026-10-21 的决定统一为后者。
 *       收敛后不再被引用的工程图文件留在旧目录，不删、不迁。
 *
 * 用法（服务器上，root）：
 *   /www/server/php/82/bin/php database/etl/product_source1_normalize/cleanup_epdf.php dry
 *   /www/server/php/82/bin/php database/etl/product_source1_normalize/cleanup_epdf.php run
 *
 * 回滚：run 会写 cleanup_epdf_<ts>.rollback.sql（把 epdf 还原为原值）。
 */

error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);

const DB_HOST = '127.0.0.1';
const DB_PORT = 3307;
const DB_NAME = 'nshop_tp8_v2';
const DB_USER = 'root';
const DB_PASS = 'huayu2024';
const BACKUP_DIR = '/www/wwwroot/backups/new.dzyjzj.com/database';

$mode = $argv[1] ?? 'dry';
if (!in_array($mode, ['dry', 'run'], true)) {
    fwrite(STDERR, "用法：php cleanup_epdf.php dry|run\n");
    exit(1);
}

$pdo = new PDO(
    'mysql:host=' . DB_HOST . ';port=' . DB_PORT . ';dbname=' . DB_NAME . ';charset=utf8mb4',
    DB_USER,
    DB_PASS,
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]
);

$rows = $pdo->query("SELECT id, sku, ppdf, epdf FROM sp_goods
    WHERE Product_Source = 1 AND epdf <> ppdf AND ppdf <> ''
    ORDER BY id")->fetchAll();

echo 'Product_Source=1 中 epdf≠ppdf：' . count($rows) . " 行\n";
foreach (array_slice($rows, 0, 10) as $r) {
    echo "  id={$r['id']} {$r['sku']}\n    old epdf={$r['epdf']}\n    new epdf={$r['ppdf']}\n";
}

if ($mode === 'dry') {
    echo "\n(干跑结束，未改动任何数据)\n";
    exit(0);
}
if (!$rows) {
    echo "无需改写。\n";
    exit(0);
}

if (!is_dir(BACKUP_DIR) && !@mkdir(BACKUP_DIR, 0755, true) && !is_dir(BACKUP_DIR)) {
    fwrite(STDERR, "无法创建备份目录 " . BACKUP_DIR . "\n");
    exit(1);
}

$ts  = date('Ymd_His');
$bak = BACKUP_DIR . "/cleanup_epdf_{$ts}.rollback.sql";
$sql = "-- 回滚：cleanup_epdf 于 {$ts} 把 epdf 收敛为 ppdf\n";
foreach ($rows as $r) {
    $sql .= sprintf(
        "UPDATE sp_goods SET epdf='%s' WHERE id=%d;\n",
        addslashes((string) $r['epdf']),
        (int) $r['id']
    );
}
file_put_contents($bak, $sql);
echo "回滚 SQL：{$bak}\n";

$pdo->beginTransaction();
try {
    $stmt = $pdo->prepare("UPDATE sp_goods SET epdf = ppdf WHERE id = ?");
    foreach ($rows as $r) {
        $stmt->execute([(int) $r['id']]);
    }
    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    fwrite(STDERR, "更新失败，已回滚：{$e->getMessage()}\n");
    exit(1);
}

$left = (int) $pdo->query("SELECT COUNT(*) FROM sp_goods WHERE Product_Source=1 AND epdf <> ppdf")->fetchColumn();
echo "完成：改写 " . count($rows) . " 行；剩余不一致 {$left} 行\n";
