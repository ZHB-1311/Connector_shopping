<?php
/**
 * 2026-09-27 小程序端补全 - 执行前备份
 * 1) 备份 sp_sys_setting 中将被修改的行（miniapp/diy 配置）
 * 2) 校验 22 张待建表确实不存在（防误覆盖）
 * 3) 依次执行建表 SQL 与配置 SQL（幂等，可重复执行）
 * 用法: php mp_20260927_backup.php [check|run]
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

// 2. 校验表不存在
$existing = $pdo->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN);
$clash = array_intersect($TABLES, $existing);
if ($clash) {
    echo "!! 以下表已存在，跳过建表（不会覆盖）: ", implode(',', $clash), "\n";
    $TABLES = array_diff($TABLES, $clash);
    if ($MODE === 'run' && $clash) {
        echo "已存在的表不再重复创建；若需重建请人工处理。\n";
    }
}
if ($MODE === 'check') {
    echo "check 模式结束。待建表数: ", count($TABLES), "\n";
    exit;
}

// 3. 建表（过滤掉已存在的 CREATE 语句）
$sql = file_get_contents("{$DIR}/mp_20260927_create_tables.sql");
if ($clash) {
    foreach ($clash as $t) {
        $sql = preg_replace('/CREATE TABLE IF NOT EXISTS `' . $t . '`.*?ENGINE=InnoDB [^;]+;/s', "-- {$t} 已存在，跳过", $sql);
    }
}
$stmts = array_filter(array_map('trim', preg_split('/;\s*\n/', $sql)));
foreach ($stmts as $st) {
    if ($st === '' || strpos($st, '--') === 0) continue;
    $pdo->exec($st);
}
echo "create tables done: ", count($stmts), " statements\n";

// 4. 配置写入
$sql2 = file_get_contents("{$DIR}/mp_20260927_config.sql");
$stmts2 = array_filter(array_map('trim', preg_split('/;\s*\n/', $sql2)));
foreach ($stmts2 as $st) {
    if ($st === '' || strpos($st, '--') === 0) continue;
    $n = $pdo->exec($st);
    echo "config: affected={$n} : ", substr(preg_replace('/\s+/', ' ', $st), 0, 60), "...\n";
}

// 5. 结果核验
$now = $pdo->query("SELECT `key`, LEFT(`value`,60) v FROM sp_sys_setting WHERE type='miniapp' OR `key` LIKE 'miniapp_home%'")->fetchAll(PDO::FETCH_ASSOC);
foreach ($now as $r) echo "SET ", $r['key'], " => ", trim(preg_replace('/\s+/',' ',(string)$r['v'])), "\n";
echo "ALL DONE\n";
