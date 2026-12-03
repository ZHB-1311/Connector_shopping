<?php
/** 为贸泽 3 个未命中的类目找候选（按关键词扫描全库分类） */
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
use think\facade\Db;
require __DIR__ . '/../../vendor/autoload.php';
$app = new \think\App();
$app->initialize();

$all = [];
foreach (Db::name('goods_cate')->field('id,pid,name')->select() as $c) {
    $all[(int) $c['id']] = ['pid' => (int) $c['pid'], 'name' => (string) $c['name']];
}
function path(array $all, int $id): string
{
    $parts = [];
    $g = 0;
    while ($id > 0 && isset($all[$id]) && $g++ < 10) {
        array_unshift($parts, $all[$id]['name'] . '(' . $id . ')');
        $id = $all[$id]['pid'];
    }
    return implode(' > ', $parts);
}

$groups = [
    'IC 与器件插座' => ['插座', 'IC座', '芯片座', '器件座'],
    'IEEE 1394连接器' => ['1394', 'FireWire'],
    '板对板与夹层连接器' => ['板对板', '夹层', 'Mezzanine', 'B2B'],
];
foreach ($groups as $label => $kws) {
    echo "== {$label}\n";
    $seen = [];
    foreach ($all as $id => $c) {
        foreach ($kws as $kw) {
            if (mb_stripos($c['name'], $kw) !== false) {
                $seen[$id] = true;
                break;
            }
        }
    }
    foreach (array_keys($seen) as $id) {
        echo "   {$id}: " . path($all, $id) . "\n";
    }
    echo "   共 " . count($seen) . " 个\n";
}
