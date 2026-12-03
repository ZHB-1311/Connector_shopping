<?php
/** 验证后台分类接口：一级/二级条数、连接器是否在列表里 */
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
use think\facade\Db;
require __DIR__ . '/../../vendor/autoload.php';
$app = new \think\App();
$app->initialize();

$list = Db::name('goods_cate')->order('sort asc, id asc')->limit(5000)->select()->toArray();
$roots = array_values(array_filter($list, fn ($r) => (int) $r['pid'] === 0));
$subs = array_values(array_filter($list, fn ($r) => (int) $r['pid'] !== 0));
echo "取到分类: " . count($list) . "（一级 " . count($roots) . "，二级 " . count($subs) . "）\n";

$f = null;
foreach ($roots as $i => $r) {
    if ((int) $r['id'] === 409) {
        $f = "连接器 在第 " . ($i + 1) . " 位，sort={$r['sort']}";
    }
}
echo "连接器(409): " . ($f ?: '不在列表里！') . "\n";

$n = Db::name('goods_cate')->where('pid', 409)->count();
echo "409 下二级: {$n} 个\n";
echo "全表分类总数: " . Db::name('goods_cate')->count() . "\n";
