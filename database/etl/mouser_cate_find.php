<?php
/** 查找贸泽 7 个二级类目名在 sp_goods_cate 中的位置（含层级） */
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
use think\facade\Db;
require __DIR__ . '/../../vendor/autoload.php';
$app = new \think\App();
$app->initialize();

$want = array_values(array_filter(array_map('trim', file('/tmp/mouser_cates.txt', FILE_IGNORE_NEW_LINES))));

$all = [];
foreach (Db::name('goods_cate')->field('id,pid,name')->select() as $c) {
    $all[(int) $c['id']] = ['pid' => (int) $c['pid'], 'name' => (string) $c['name']];
}
function path(array $all, int $id): string
{
    $parts = [];
    $guard = 0;
    while ($id > 0 && isset($all[$id]) && $guard++ < 10) {
        array_unshift($parts, $all[$id]['name'] . '(' . $id . ')');
        $id = $all[$id]['pid'];
    }
    return implode(' > ', $parts);
}
function norm(string $s): string
{
    return mb_strtolower(preg_replace('/\s+/u', '', $s));
}

foreach ($want as $w) {
    // 连接器>XXX
    $leaf = trim(explode('>', $w)[1] ?? $w);
    $hits = [];
    foreach ($all as $id => $c) {
        if (norm($c['name']) === norm($leaf) || mb_strpos(norm($c['name']), norm($leaf)) !== false) {
            $hits[] = $id;
        }
    }
    echo "== {$w} → 叶子「{$leaf}」命中 " . count($hits) . " 个\n";
    foreach (array_slice($hits, 0, 8) as $id) {
        echo "   {$id}: " . path($all, $id) . "\n";
    }
}
