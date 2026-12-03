<?php
/** 统计：近期爬虫导入商品中，attrs 有值但无规格勾选（未进筛选）的分类分布与模板情况 */
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
use think\facade\Db;
require __DIR__ . '/../../vendor/autoload.php';
$app = new \think\App();
$app->initialize();

$goods = Db::name('goods')->whereIn('Product_Source', [4, 5, 6])->where('id', '>=', 355096)
    ->field('id,Product_Source,cate_id')->select()->toArray();
echo "近期导入商品: " . count($goods) . "\n";

// 有勾选的商品 id 集合
$sel = [];
foreach (array_chunk(array_column($goods, 'id'), 1000) as $c) {
    foreach (Db::name('goods_rule_selected')->whereIn('goods_id', $c)->distinct(true)->column('goods_id') as $gid) {
        $sel[(int) $gid] = true;
    }
}
echo "有规格勾选: " . count($sel) . "\n";

// 按分类聚合
$agg = [];
foreach ($goods as $g) {
    $key = $g['Product_Source'] . '|' . $g['cate_id'];
    $agg[$key]['ps'] = $g['Product_Source'];
    $agg[$key]['cate_id'] = (int) $g['cate_id'];
    $agg[$key]['total'] = ($agg[$key]['total'] ?? 0) + 1;
    if (isset($sel[(int) $g['id']])) {
        $agg[$key]['sel'] = ($agg[$key]['sel'] ?? 0) + 1;
    }
}

// 分类名 & 模板数
$cateIds = array_unique(array_column($agg, 'cate_id'));
$names = [];
foreach (array_chunk($cateIds, 1000) as $c) {
    foreach (Db::name('goods_cate')->whereIn('id', $c)->column('name', 'id') as $id => $nm) {
        $names[(int) $id] = $nm;
    }
}
$tplCnt = [];
foreach (array_chunk($cateIds, 1000) as $c) {
    $rs = Db::name('goods_rule_tpl')->whereIn('cid', $c)->field('cid,COUNT(*) n')->group('cid')->select();
    foreach ($rs as $r) {
        $tplCnt[(int) $r['cid']] = (int) $r['n'];
    }
}

$rows = [];
foreach ($agg as $a) {
    $t = $a['total'];
    $s = $a['sel'] ?? 0;
    if ($s >= $t) {
        continue;   // 全都有勾选，跳过
    }
    $rows[] = [$s, $t, $a['ps'], $a['cate_id'], $names[$a['cate_id']] ?? '?', $tplCnt[$a['cate_id']] ?? 0];
}
usort($rows, fn ($x, $y) => ($y[1] - $y[0]) <=> ($x[1] - $x[0]));
echo "分类(部分/全部无勾选) 共 " . count($rows) . " 个：\n";
echo str_pad('有勾选/总数', 14) . str_pad('PS', 4) . str_pad('cate', 6) . str_pad('分类名', 28) . "模板数\n";
foreach (array_slice($rows, 0, 25) as $r) {
    echo str_pad($r[0] . '/' . $r[1], 14) . str_pad($r[2], 4) . str_pad($r[3], 6) . str_pad(mb_substr($r[4], 0, 14), 28) . $r[5] . "\n";
}
$noTpl = array_filter($rows, fn ($r) => $r[5] == 0);
echo "\n其中完全没有模板的分类: " . count($noTpl) . " 个，涉及商品 " . array_sum(array_map(fn ($r) => $r[1] - $r[0], $noTpl)) . " 个\n";
