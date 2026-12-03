<?php
/** 验证：分类总数、sort asc 排序后第 500 条是什么、新分类排第几位 */
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
use think\facade\Db;
require __DIR__ . '/../../vendor/autoload.php';
$app = new \think\App();
$app->initialize();

$total = Db::name('goods_cate')->where('status', 1)->count();
echo "分类总数(status=1): {$total}\n";

$rows = Db::name('goods_cate')->where('status', 1)->order('sort asc, id asc')->field('id,pid,sort,name')->select()->toArray();
echo "取到: " . count($rows) . "\n";

$pos = [];
foreach ($rows as $i => $r) {
    if (in_array((int) $r['id'], [793, 794, 795, 796, 797, 798], true)) {
        $pos[] = "id={$r['id']} 位于第 " . ($i + 1) . " 条（sort={$r['sort']}）";
    }
}
echo "新分类位置: " . (count($pos) ? implode('；', $pos) : '超出返回条数！') . "\n";
echo "第500条: " . ($rows[499]['id'] ?? '-') . " pid=" . ($rows[499]['pid'] ?? '-') . " sort=" . ($rows[499]['sort'] ?? '-') . "\n";
echo "limit(500) 后一级分类条数: " . count(array_filter(array_slice($rows, 0, 500), fn ($r) => (int) $r['pid'] === 0)) . "\n";
