<?php
/** 诊断 cates 总览接口：buildCategoryTree 返回的一级里有没有 793~798，以及缓存键当前值 */
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
use think\facade\Db;
require __DIR__ . '/../../vendor/autoload.php';
$app = new \think\App();
$app->initialize();

$svc = new \app\index\service\CateService();
$out = $svc->getOneCateList(0);
$list = $out['data']['list'] ?? [];
echo "一级条数: " . count($list) . "  amount=" . ($out['data']['amount'] ?? '-') . "\n";

$found = [];
$last5 = [];
foreach ($list as $i => $n) {
    $id = (int) ($n['id'] ?? 0);
    $last5[] = "{$id}:" . ($n['name'] ?? '') . "(" . ($n['amount'] ?? 0) . ")";
    if (in_array($id, [793, 794, 795, 796, 797, 798], true)) {
        $found[] = "第" . ($i + 1) . "  id={$id} name={$n['name']} amount=" . ($n['amount'] ?? 0)
            . " 子分类=" . (is_array($n['children'] ?? null) ? count($n['children']) : 0);
    }
}
echo "新分类命中: " . (count($found) ? implode("\n  ", array_merge([''], $found)) : "没有！") . "\n";
echo "末尾5条: " . implode(' | ', array_slice($last5, -5)) . "\n";

// 缓存版本号
echo "\ncateCacheVer: " . (function_exists('cateCacheVer') ? cateCacheVer() : 'n/a') . "\n";
$ck = 'wcate_cates_' . cateCacheVer() . '_0';
$c = cache($ck);
echo "缓存键 {$ck} 存在: " . (is_array($c) ? '是（一级 ' . count($c['data']['list'] ?? []) . ' 条）' : '否') . "\n";
