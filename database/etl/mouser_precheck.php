<?php
/** 贸泽导入前置：品牌→商户简码(seller_id)、类目路径→分类 id */
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
use think\facade\Db;
require __DIR__ . '/../../vendor/autoload.php';
$app = new \think\App();
$app->initialize();

$brands = array_values(array_filter(array_map('trim', file('/tmp/mouser_brands.txt', FILE_IGNORE_NEW_LINES))));
echo "品牌数: " . count($brands) . "\n";

// ① 品牌 → sp_seller（按 name 归一化比对）
function norm(string $s): string
{
    $s = preg_replace('/[（(][^（）()]*[)）]/u', '', $s);
    $s = preg_replace('/\s+/u', '', $s);
    return mb_strtolower(trim((string) $s));
}
$sellers = Db::name('seller')->field('id,code,name')->select()->toArray();
$byName = [];
foreach ($sellers as $s) {
    $byName[norm((string) $s['name'])][] = $s;
}
echo "商户总数: " . count($sellers) . "\n";
$miss = [];
foreach ($brands as $b) {
    $hit = $byName[norm($b)] ?? [];
    if (!$hit) {
        $miss[] = $b;
        continue;
    }
    $s = $hit[0];
    echo "HIT\t{$b}\t{$s['code']}\t{$s['id']}\t{$s['name']}\n";
}
echo "MISS(" . count($miss) . "): " . implode(', ', $miss) . "\n";

// ② 类目：连接器>xxx 的二级
$root = Db::name('goods_cate')->where('pid', 0)->where('name', 'like', '%连接器%')->find();
echo "一级(连接器) id=" . ($root['id'] ?? 'NONE') . "\n";
if ($root) {
    foreach (Db::name('goods_cate')->where('pid', $root['id'])->field('id,name')->select() as $c) {
        echo "CATE\t{$root['id']}|{$c['id']}\t{$c['name']}\n";
    }
}
