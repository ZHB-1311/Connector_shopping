<?php
/** 盘点2：「连接器」(409) 下商品来源分布 + 各来源实际用的二级分类（只读） */
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
use think\facade\Db;
require __DIR__ . '/../../vendor/autoload.php';
$app = new \think\App();
$app->initialize();

echo "== 连接器(409) 下商品按 Product_Source\n";
$tot = 0;
foreach (Db::query("SELECT Product_Source ps, COUNT(*) c FROM sp_goods WHERE cate_pid=409 GROUP BY Product_Source ORDER BY c DESC") as $r) {
    echo "  PS={$r['ps']}  {$r['c']}\n";
    $tot += (int) $r['c'];
}
echo "  合计 {$tot}\n";

echo "\n== 连接器(409) 下二级分类，按来源使用数（源=4 络盟 / 5 贸泽 / 6 得捷 / 2-立创1-华秋 等等）\n";
$rows = Db::query(
    "SELECT c.id, c.name, g.Product_Source ps, COUNT(*) n
     FROM sp_goods g JOIN sp_goods_cate c ON c.id=g.cate_id
     WHERE g.cate_pid=409
     GROUP BY c.id, c.name, g.Product_Source
     ORDER BY n DESC"
);
$byCate = [];
foreach ($rows as $r) {
    $byCate[$r['id']]['name'] = $r['name'];
    $byCate[$r['id']]['src'][$r['ps']] = (int) $r['n'];
}
echo "  二级分类数: " . count($byCate) . "\n";
$multi = 0;
foreach ($byCate as $id => $c) {
    if (count($c['src']) > 1) {
        $multi++;
    }
}
echo "  被多个来源共用的二级分类: {$multi}\n";
foreach ($byCate as $id => $c) {
    $s = [];
    foreach ($c['src'] as $ps => $n) {
        $s[] = "PS{$ps}:{$n}";
    }
    if (count($c['src']) > 1) {
        echo "    [{$id}] {$c['name']}  " . implode(' ', $s) . "\n";
    }
}

// 各来源主力二级（前5）
echo "\n== 各来源在 409 下用的二级 Top5\n";
$byPs = [];
foreach ($rows as $r) {
    $byPs[$r['ps']][] = [$r['name'], (int) $r['n'], $r['id']];
}
foreach ($byPs as $ps => $list) {
    usort($list, fn ($a, $b) => $b[1] <=> $a[1]);
    $top = array_slice($list, 0, 5);
    $s = array_map(fn ($x) => "{$x[0]}({$x[2]})={$x[1]}", $top);
    echo "  PS{$ps}: " . implode(', ', $s) . "\n";
}
