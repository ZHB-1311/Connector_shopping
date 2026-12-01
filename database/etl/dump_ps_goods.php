<?php
// 把「源根」下指定 Product_Source 的商品行备份（用显式 id），分批导出，避免 mysqldump 命令行过长
// 用法：php dump_ps_goods.php [--src=409] [--ps=2]
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
require '/www/wwwroot/new.dzyjzj.com/vendor/autoload.php';
$app = new \think\App('/www/wwwroot/new.dzyjzj.com/');
$app->initialize();
use think\facade\Db;

$args = getopt('', ['src:', 'ps::']);
$SRC = (int)($args['src'] ?? 409);                 // 源根
$PS  = (int)($args['ps'] ?? 2);                    // Product_Source
$ts = date('Ymd_His');
$out = "/www/wwwroot/backups/new.dzyjzj.com/database/fork_{$SRC}_{$PS}_goods_{$ts}.sql.gz";
$pw = trim(shell_exec('docker exec mysql8-new printenv MYSQL_ROOT_PASSWORD'));
$ids = array_column(Db::query("SELECT id FROM sp_goods WHERE is_del=2 AND Product_Source=? AND JSON_CONTAINS(cate_ids, ?) ORDER BY id", [$PS, (string)$SRC]), 'id');
echo "总行数: " . count($ids) . "\n";
$total = 0;                                                       // 已导出行数
$chunks = array_chunk($ids, 2000);                                // 每 2000 个 id 一次 dump
foreach ($chunks as $i => $chunk) {
    $idIn = implode(',', $chunk);                                 // 显式 id 列表
    $cmd = "docker exec mysql8-new mysqldump -uroot -p" . escapeshellarg($pw)
        . " --no-create-info --complete-insert --skip-extended-insert nshop_tp8_v2 sp_goods --where=\"id IN ($idIn)\" 2>/dev/null | gzip";
    $part = preg_replace('/\.sql\.gz$/', sprintf('_p%03d.sql.gz', $i + 1), $out);   // 每片独立 gz 文件
    shell_exec($cmd . " > " . escapeshellarg($part));                                  // 直接写盘
    $cnt = (int)trim(shell_exec("zcat " . escapeshellarg($part) . " | grep -c '^INSERT INTO'")); // 读回校验
    $total += $cnt;
    echo "第 " . ($i + 1) . "/" . count($chunks) . " 批: $cnt 行, 累计 $total\n";
}
echo "分片目录: " . dirname($out) . "，前缀 " . basename($out, '.sql.gz') . "_pNNN.sql.gz\n";
echo "合计行数: $total（期望 " . count($ids) . "）\n";
