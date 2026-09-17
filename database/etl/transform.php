<?php
// 5.7 mysqldump -> 8.0 normalized schema+data
$src = '/tmp/tp8_full.sql';
$dst = '/tmp/tp8_v2.sql';

$junk = array(
    'sp_admin_node_bak_20260915',
    'sp_goods_bak_20260828',
    'sp_goods_bak_20260829',
    'sp_goods_bak_20260829b',
    'sp_goods_bak_bzdw_20260829',
    'sp_goods_bak_bzs_20260829',
    'sp_goods_bak_pin_20260831_v2',
    'sp_goods_bak_pin_applied_20260831',
    'sp_goods_bak_pricemode_20260829',
    'sp_goods_beizhu_bak_20260831',
    'sp_goods_content_bak_20260831',
    'sp_goods_pin_bak_20260831',
    'sp_poster_bak_20260915',
    'sp_sys_setting_bak_20260829',
    'sp_user_group_bak_20260914',
    'sp_user_groupid_bak_20260914',
    'crontab_task_log_202401',
);

$sql = file_get_contents($src);
if ($sql === false) { fwrite(STDERR, "cannot read $src\n"); exit(1); }

// ---- split into per-table chunks ----
$chunks = preg_split('/(?=DROP TABLE IF EXISTS )/', $sql);
$out = array();
$kept = 0; $dropped = array();
foreach ($chunks as $c) {
    if ($c === '') continue;
    if (preg_match('/^DROP TABLE IF EXISTS `([^`]+)`;/', $c, $m)) {
        if (in_array($m[1], $junk, true)) { $dropped[] = $m[1]; continue; }
        $kept++;
    }
    $out[] = $c;
}
$sql = implode('', $out);

// ---- 1. strip column-level charset/collate ----
$sql = preg_replace('/ CHARACTER SET \w+/', '', $sql);
$sql = preg_replace('/ COLLATE \w+/', '', $sql);

// ---- 2. rewrite table options line ----
$sql = preg_replace_callback('/^\) ENGINE=.*$/m', function ($m) {
    $line = $m[0];
    $line = preg_replace('/ DEFAULT CHARSET=\w+/', '', $line);
    $line = preg_replace('/ COLLATE=\w+/', '', $line);
    $line = rtrim($line, ';');
    return $line . ' DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;';
}, $sql);

// ---- 3. drop integer display widths ----
$sql = preg_replace('/\b(tinyint|smallint|mediumint|int|bigint)\(\d+\)/', '$1', $sql);

// ---- 4. zerofill removal ----
$sql = preg_replace('/unsigned zerofill/i', 'unsigned', $sql);
$sql = preg_replace('/\szerofill/i', '', $sql);

// ---- 5. MyISAM -> InnoDB ----
$sql = str_replace('ENGINE=MyISAM', 'ENGINE=InnoDB', $sql);

// ---- 6. sanitize zero dates ----
$sql = str_replace("'0000-00-00 00:00:00'", 'NULL', $sql);
$sql = str_replace("'0000-00-00'", 'NULL', $sql);

// ---- 7. header ----
$header = "SET NAMES utf8mb4;\nSET FOREIGN_KEY_CHECKS=0;\nSET UNIQUE_CHECKS=0;\nSET SQL_MODE='';\n\n";

file_put_contents($dst, $header . $sql);
printf("kept_tables=%d dropped_tables=%d out_bytes=%d\n", $kept, count($dropped), strlen($header) + strlen($sql));
echo "dropped: " . implode(', ', $dropped) . "\n";
