<?php
/** 诊断：新一级分类 793~798 是否出现在首页数据 / liveCounts 中 */
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
use think\facade\Db;
require __DIR__ . '/../../vendor/autoload.php';
$app = new \think\App();
$app->initialize();

$cate = new \app\index\service\CateService();
$m = $cate->cateLiveCounts();
echo "== cateLiveCounts\n";
foreach ([793, 794, 795, 796, 797, 798] as $id) {
    echo "  {$id} => " . ($m[$id] ?? 'MISSING') . "\n";
}

echo "\n== pid=0 列表（sort asc,id asc）中是否有新分类\n";
$rows = Db::name('goods_cate')->where('pid', 0)->where('status', 1)->order('sort asc,id asc')->field('id,name,sort')->limit(500)->select()->toArray();
echo "  count=" . count($rows) . "\n";
$pos = [];
foreach ($rows as $i => $r) {
    if (in_array((int) $r['id'], [793, 794, 795, 796, 797, 798], true)) {
        $pos[] = "第" . ($i + 1) . "位 id={$r['id']} sort={$r['sort']}";
    }
}
echo "  " . (count($pos) ? implode('，', $pos) : '不在列表里！') . "\n";

echo "\n== 首页 getHomeData 里一级分类数\n";
$home = new \app\index\service\HomeService();
$data = $home->getHomeData();
$keys = array_keys($data);
echo "  返回顶层键: " . implode(',', $keys) . "\n";
foreach (['cate', 'cateList', 'categories', 'cate_list'] as $k) {
    if (isset($data[$k])) {
        $v = $data[$k];
        echo "  {$k}: " . (is_array($v) || $v instanceof \stdClass ? count((array) $v) : gettype($v)) . " 条\n";
        if (is_iterable($v)) {
            foreach ($v as $x) {
                $x = (array) $x;
                if (isset($x['id']) && in_array((int) $x['id'], [793, 794, 795, 796, 797, 798], true)) {
                    echo "    含新分类 id={$x['id']} name={$x['name']} amount=" . ($x['amount'] ?? '-') . "\n";
                }
            }
        }
    }
}
