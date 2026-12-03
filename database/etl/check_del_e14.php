<?php
/** 删除前的引用检查（只读）：SKU 是否被保留下来的商品占用、规格勾选行数 */
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
use think\facade\Db;
require __DIR__ . '/../../vendor/autoload.php';
$app = new \think\App();
$app->initialize();

$del = array_values(array_filter(array_map('intval', file('/tmp/del_ids.txt', FILE_IGNORE_NEW_LINES))));
$keep = array_values(array_filter(array_map('intval', file('/tmp/keep_final.txt', FILE_IGNORE_NEW_LINES))));
echo 'del=' . count($del) . ' keep=' . count($keep) . "\n";
echo 'del 范围 ' . min($del) . ' - ' . max($del) . "\n";

$chunk = 1000;
$overlap = [];
$delSku = [];
foreach (array_chunk($del, $chunk) as $c) {
    foreach (Db::name('goods')->whereIn('id', $c)->column('sku', 'id') as $id => $sku) {
        $delSku[(string) $sku] = (int) $id;
    }
}
echo 'del skus=' . count($delSku) . "\n";
foreach (array_chunk($keep, $chunk) as $c) {
    foreach (Db::name('goods')->whereIn('id', $c)->column('sku', 'id') as $id => $sku) {
        if (isset($delSku[(string) $sku])) {
            $overlap[] = "sku={$sku} del_id={$delSku[$sku]} keep_id={$id}";
        }
    }
}
echo '与保留集 SKU 重叠: ' . count($overlap) . "\n";
foreach (array_slice($overlap, 0, 10) as $o) {
    echo "  $o\n";
}
$cnt = 0;
foreach (array_chunk($del, $chunk) as $c) {
    $cnt += (int) Db::name('goods_rule_selected')->whereIn('goods_id', $c)->count();
}
echo "待删规格勾选行: $cnt\n";
