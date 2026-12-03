<?php
/** 检查贸泽待导入 SKU 在库中是否已存在（任意 Product_Source、任意 is_del） */
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
use think\facade\Db;
require __DIR__ . '/../../vendor/autoload.php';
$app = new \think\App();
$app->initialize();

$skus = array_values(array_filter(array_map('trim', file('/tmp/mouser_skus.txt', FILE_IGNORE_NEW_LINES))));
echo "待检查 SKU: " . count($skus) . "\n";
$exist = [];
foreach (array_chunk($skus, 800) as $c) {
    foreach (Db::name('goods')->whereIn('sku', $c)->field('id,sku,Product_Source,is_del,slider_image,ppdf')->select() as $g) {
        $exist[] = $g;
    }
}
echo "库中已存在: " . count($exist) . "\n";
foreach (array_slice($exist, 0, 10) as $g) {
    echo "  id={$g['id']} sku={$g['sku']} ps={$g['Product_Source']} is_del={$g['is_del']} img=" . substr((string) $g['slider_image'], 0, 40) . "\n";
}
$byPs = [];
foreach ($exist as $g) {
    $byPs[(string) $g['Product_Source']] = ($byPs[(string) $g['Product_Source']] ?? 0) + 1;
}
echo "按 Product_Source: " . json_encode($byPs) . "\n";
