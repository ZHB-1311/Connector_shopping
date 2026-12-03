<?php
/** 盘点：每个新一级下，实际有商品的二级有哪些（用于裁剪空分类） */
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
use think\facade\Db;
require __DIR__ . '/../../vendor/autoload.php';
$app = new \think\App();
$app->initialize();

$roots = [793 => '连接器2', 794 => '连接器3', 795 => '连接器4', 796 => '连接器5', 797 => '连接器6', 798 => '连接器7'];
foreach ($roots as $rid => $name) {
    $total = Db::name('goods_cate')->where('pid', $rid)->count();
    $rows = Db::query(
        "SELECT c.id, c.name, COUNT(g.id) n FROM sp_goods_cate c
         LEFT JOIN sp_goods g ON g.cate_id = c.id
         WHERE c.pid = {$rid} GROUP BY c.id, c.name ORDER BY n DESC"
    );
    $withGoods = 0;
    $empty = 0;
    $top = [];
    foreach ($rows as $r) {
        if ((int) $r['n'] > 0) {
            $withGoods++;
            if (count($top) < 5) {
                $top[] = "{$r['name']}={$r['n']}";
            }
        } else {
            $empty++;
        }
    }
    printf("%s(id=%d): 二级 %d 个，有商品 %d 个，空分类 %d 个\n", $name, $rid, $total, $withGoods, $empty);
    echo "    Top: " . implode(', ', $top) . "\n";
}
