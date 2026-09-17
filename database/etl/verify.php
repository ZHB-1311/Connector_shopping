<?php
// 对比 nshop_tp8 (5.7) 与 nshop_tp8_v2 (8.0) 逐表精确行数
function conn($port) {
    return new PDO("mysql:host=127.0.0.1;port=$port;charset=utf8mb4", 'root', 'huayu2024', array(
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    ));
}
$src = conn(3306);
$dst = conn(3307);

$srcTables = $src->query("SELECT table_name FROM information_schema.tables WHERE table_schema='nshop_tp8' AND table_type='BASE TABLE' ORDER BY table_name")->fetchAll(PDO::FETCH_COLUMN);
$dstTables = $dst->query("SELECT table_name FROM information_schema.tables WHERE table_schema='nshop_tp8_v2' AND table_type='BASE TABLE' ORDER BY table_name")->fetchAll(PDO::FETCH_COLUMN);

$missing = array_diff($srcTables, $dstTables);
$extra = array_diff($dstTables, $srcTables);

$bad = array(); $ok = 0;
foreach ($srcTables as $t) {
    if (!in_array($t, $dstTables, true)) continue;
    $a = (int)$src->query("SELECT COUNT(*) FROM `nshop_tp8`.`$t`")->fetchColumn();
    $b = (int)$dst->query("SELECT COUNT(*) FROM `nshop_tp8_v2`.`$t`")->fetchColumn();
    if ($a !== $b) { $bad[] = "$t src=$a dst=$b"; } else { $ok++; }
}
echo "src_tables=" . count($srcTables) . " dst_tables=" . count($dstTables) . "\n";
echo "count_match_ok=$ok\n";
echo "missing_in_v2=" . (count($missing) ? implode(',', $missing) : 'none') . "\n";
echo "extra_in_v2=" . (count($extra) ? implode(',', $extra) : 'none') . "\n";
echo "count_mismatch=" . count($bad) . "\n";
foreach ($bad as $b) echo "  MISMATCH $b\n";
