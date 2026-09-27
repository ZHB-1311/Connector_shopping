<?php
/**
 * 2026-09-27 小程序端补全 - 备份 + 建表 + 配置写入（幂等，可重复执行）
 * 1) 备份 sp_sys_setting 中将被修改的行（miniapp/diy 配置）
 * 2) 校验 22 张待建表是否已存在（已存在的不会重复创建/覆盖）
 * 3) 执行建表 SQL 与配置 SQL（自动剔除注释行后按分号切分执行）
 * 用法: php mp_20260927_backup.php [check|run]
 * 回滚: mp_20260927_rollback.sql
 */
$DIR = __DIR__;
$env = parse_ini_file("/www/wwwroot/new.dzyjzj.com/.env", true)["DATABASE"];
$pdo = new PDO("mysql:host={$env['HOSTNAME']};port={$env['HOSTPORT']};dbname={$env['DATABASE']};charset=utf8mb4", $env['USERNAME'], $env['PASSWORD']);
$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$MODE = $argv[1] ?? 'run';
$TS = date('Ymd_His');

$TABLES = ['sp_order_original','sp_order_pay_log','sp_order_status_change','sp_order_overdue','sp_order_refund',
'sp_order_express','sp_order_comment','sp_vip_card','sp_vip_card_user','sp_coupon','sp_coupon_goods',
'sp_coupon_receive_log','sp_user_balance_recharge','sp_user_experience_log','sp_user_footprint','sp_seller_pre_settle',
'sp_shipping_templates','sp_shipping_templates_region','sp_seckill_time','sp_seckill_activity','sp_seckill_activity_goods','sp_seckill_order'];

// 1. 备份将被修改的配置行
$rows = $pdo->query("SELECT id,type,`key`,`value` FROM sp_sys_setting WHERE (type='miniapp') OR (type='diy' AND `key` IN ('miniapp_home_diy','miniapp_home_bg_diy'))")->fetchAll(PDO::FETCH_ASSOC);
file_put_contents("{$DIR}/mp_20260927_backup_sys_setting_{$TS}.json", json_encode($rows, JSON_UNESCAPED_UNICODE|JSON_PRETTY_PRINT));
echo "backup rows: ", count($rows), " -> mp_20260927_backup_sys_setting_{$TS}.json\n";

// 2. 校验表存在情况
$existing = $pdo->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN);
$clash = array_intersect($TABLES, $existing);
echo "已存在: ", count($clash), " 张；待建: ", count($TABLES) - count($clash), " 张\n";
if ($MODE === 'check') exit;

// 3. 建表（剔除注释行 → 按 ; 结尾切分 → 仅执行 CREATE TABLE）
$sql = file_get_contents("{$DIR}/mp_20260927_create_tables.sql");
$done = 0;
foreach (explode(";\n", $sql) as $chunk) {
    $lines = array_filter(explode("\n", $chunk), function($l) { return strpos(trim($l), '--') !== 0 && trim($l) !== ''; });
    $st = trim(implode("\n", $lines));
    if (stripos($st, 'CREATE TABLE') !== 0) continue;
    preg_match('/CREATE TABLE IF NOT EXISTS `([^`]+)`/', $st, $m);
    if (in_array($m[1], $clash)) { echo "skip existing: {$m[1]}\n"; continue; }
    $pdo->exec($st);
    $done++;
}
echo "create tables done: {$done}\n";

// 4. 配置写入
$sql2 = file_get_contents("{$DIR}/mp_20260927_config.sql");
$lines2 = array_filter(explode("\n", $sql2), function($l) { return strpos(trim($l), '--') !== 0 && trim($l) !== ''; });
$buf = '';
foreach ($lines2 as $l) {
    $buf .= $l . "\n";
    if (preg_match('/;\s*$/', trim($l))) {
        $stmt = trim($buf);
        $buf = '';
        if ($stmt === '') continue;
        $n = $pdo->exec($stmt);
        echo "config: affected={$n} : ", substr(preg_replace('/\s+/', ' ', $stmt), 0, 60), "...\n";
    }
}

// 5. 结果核验
foreach ($pdo->query("SELECT `key`, LEFT(`value`,60) v FROM sp_sys_setting WHERE type='miniapp' OR `key` LIKE 'miniapp_home%'") as $r) {
    echo "SET ", $r['key'], " => ", trim(preg_replace('/\s+/', ' ', (string)$r['v'])), "\n";
}
echo "ALL DONE\n";
