<?php
/**
 * 剔除「无图纸资源」的 11-27 导入商品：删 sp_goods + sp_goods_rule_selected
 * 用法：php prune_goods_e14.php dry|run
 * 幂等：删完再跑 dry，命中数应为 0
 */
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
use think\facade\Db;
require __DIR__ . '/../../vendor/autoload.php';
$app = new \think\App();
$app->initialize();

$mode = $argv[1] ?? 'dry';
$ids = array_values(array_filter(array_map('intval', file('/tmp/del_ids.txt', FILE_IGNORE_NEW_LINES))));
echo "目标 id: " . count($ids) . "（mode={$mode}）\n";

$chunk = 500;
$delGoods = 0;
$delRules = 0;
$i = 0;
foreach (array_chunk($ids, $chunk) as $c) {
    if ($mode !== 'run') {
        $delGoods += (int) Db::name('goods')->whereIn('id', $c)->count();
        $delRules += (int) Db::name('goods_rule_selected')->whereIn('goods_id', $c)->count();
        continue;
    }
    // 事务：先删勾选，再删商品
    Db::startTrans();
    try {
        $delRules += Db::name('goods_rule_selected')->whereIn('goods_id', $c)->delete();
        $delGoods += Db::name('goods')->whereIn('id', $c)->delete();
        Db::commit();
    } catch (\Throwable $e) {
        Db::rollback();
        fwrite(STDERR, "批次 {$i} 失败，已回滚：" . $e->getMessage() . "\n");
        exit(1);
    }
    $i++;
    if ($i % 5 === 0) {
        echo "已处理 " . ($i * $chunk) . " 个，goods={$delGoods} rules={$delRules}\n";
    }
}
echo ($mode === 'run' ? '删除完成' : 'DRY 预计删除') . "：商品 {$delGoods} 行，规格勾选 {$delRules} 行\n";
if ($mode === 'run') {
    if (function_exists('bumpCateCache')) {
        bumpCateCache();
        echo "分类缓存已刷新\n";
    }
    echo "剩余 PS=4 商品：" . Db::name('goods')->where('Product_Source', 4)->count() . "\n";
}
