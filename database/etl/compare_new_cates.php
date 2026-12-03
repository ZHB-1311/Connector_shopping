<?php
/** 对比待建分类与库内「连接器」下已有二级分类 */
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
use think\facade\Db;
require __DIR__ . '/../../vendor/autoload.php';
$app = new \think\App();
$app->initialize();

$want = array_values(array_filter(array_map('trim', file('/tmp/new_cate_names.txt', FILE_IGNORE_NEW_LINES))));

// 「连接器」一级分类（pid=0）
$roots = Db::name('goods_cate')->where('pid', 0)->where('name', 'like', '%连接器%')->field('id,name')->select()->toArray();
foreach ($roots as $r) {
    $cnt = Db::name('goods_cate')->where('pid', $r['id'])->count();
    echo "根分类: {$r['id']} {$r['name']}（二级 {$cnt} 个）\n";
}
$rootIds = array_column($roots, 'id');
if (!$rootIds) {
    exit("未找到「连接器」根分类\n");
}
$rootId = $rootIds[0];

$exist = [];
foreach (Db::name('goods_cate')->whereIn('pid', $rootIds)->field('id,pid,name')->select() as $c) {
    $exist[mb_strtolower(trim($c['name']))] = $c;
}
echo "现有二级: " . count($exist) . "\n";

$toAdd = [];
$already = [];
foreach ($want as $n) {
    $k = mb_strtolower(trim($n));
    if (isset($exist[$k])) {
        $already[] = $n . ' (' . $exist[$k]['id'] . ')';
    } else {
        $toAdd[] = $n;
    }
}
echo "已存在 " . count($already) . "：" . implode('、', array_slice($already, 0, 30)) . "\n";
echo "需新建 " . count($toAdd) . "：\n";
foreach ($toAdd as $n) {
    echo "  {$n}\n";
}
file_put_contents('/tmp/cate_to_add.txt', implode("\n", $toAdd));
echo "ROOT_ID={$rootId}\n";
