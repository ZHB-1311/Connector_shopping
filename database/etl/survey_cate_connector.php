<?php
/** 盘点：一级分类「连接器」及其下属商品，按 Product_Source 统计（只读） */
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
use think\facade\Db;
require __DIR__ . '/../../vendor/autoload.php';
$app = new \think\App();
$app->initialize();

// ① 一级分类「连接器」及其二级数量
$roots = Db::name('goods_cate')->where('pid', 0)->where('name', 'like', '%连接器%')->field('id,name')->select()->toArray();
echo "== 一级分类（名字含连接器）\n";
foreach ($roots as $r) {
    $n2 = Db::name('goods_cate')->where('pid', $r['id'])->count();
    $g = Db::name('goods')->where('cate_pid', $r['id'])->count();
    echo "  id={$r['id']} {$r['name']}  二级={$n2}  商品(cate_pid)={$g}\n";
}

// ② 全库一级分类
echo "\n== 全部一级分类\n";
foreach (Db::name('goods_cate')->where('pid', 0)->field('id,name')->select() as $r) {
    $n2 = Db::name('goods_cate')->where('pid', $r['id'])->count();
    $g = Db::name('goods')->where('cate_pid', $r['id'])->count();
    printf("  %5d  %-20s 二级=%-4d 商品=%d\n", $r['id'], $r['name'], $n2, $g);
}

// ③ 连接器一级下商品按 Product_Source 分布
$rootId = 0;
foreach ($roots as $r) {
    if ($r['name'] === '连接器') {
        $rootId = (int) $r['id'];
    }
}
if ($rootId > 0) {
    echo "\n== 「连接器」(pid={$rootId}) 下商品按 Product_Source\n";
    $rows = Db::query("SELECT Product_Source ps, COUNT(*) c FROM sp_goods WHERE cate_pid={$rootId} GROUP BY Product_Source ORDER BY c DESC");
    $tot = 0;
    foreach ($rows as $r) {
        echo "  PS={$r['ps']}  {$r['c']}\n";
        $tot += (int) $r['c'];
    }
    echo "  合计 {$tot}\n";
}
