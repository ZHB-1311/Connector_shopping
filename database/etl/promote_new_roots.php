<?php
/**
 * 把 连接器2~7（793~798）排到一级分类最前面
 * 做法：原 sort<=6 的一级统一 +100 顺延，新分类 sort 设为 1~6
 * 用法：php promote_new_roots.php dry|run
 */
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
use think\facade\Db;
require __DIR__ . '/../../vendor/autoload.php';
$app = new \think\App();
$app->initialize();

$mode = $argv[1] ?? 'dry';
$newIds = [793 => 1, 794 => 2, 795 => 3, 796 => 4, 797 => 5, 798 => 6];

$shift = Db::name('goods_cate')->where('pid', 0)->where('sort', '<=', 6)
    ->whereNotIn('id', array_keys($newIds))->field('id,name,sort')->select()->toArray();
echo "需顺延的一级: " . count($shift) . "\n";
foreach ($shift as $s) {
    echo "  id={$s['id']} {$s['name']} sort={$s['sort']} → " . ($s['sort'] + 100) . "\n";
}
foreach ($newIds as $id => $sort) {
    $r = Db::name('goods_cate')->where('id', $id)->find();
    echo "  {$r['name']}(id={$id}) sort={$r['sort']} → {$sort}\n";
}

if ($mode !== 'run') {
    echo "[DRY] 未写库\n";
    exit(0);
}

Db::startTrans();
try {
    foreach ($shift as $s) {
        Db::name('goods_cate')->where('id', $s['id'])->update(['sort' => $s['sort'] + 100, 'update_time' => date('Y-m-d H:i:s')]);
    }
    foreach ($newIds as $id => $sort) {
        Db::name('goods_cate')->where('id', $id)->update(['sort' => $sort, 'update_time' => date('Y-m-d H:i:s')]);
    }
    Db::commit();
} catch (\Throwable $e) {
    Db::rollback();
    echo "失败: " . $e->getMessage() . "\n";
    exit(1);
}
echo "已调整\n";

// 清缓存（分类总览/首页/树都在 cache 里）
$cacheDir = app()->getRootPath() . 'runtime/cache/';
$n = 0;
foreach (glob($cacheDir . '*', GLOB_ONLYDIR) as $d) {
    foreach (glob($d . '/*') as $f) {
        if (is_file($f) && @unlink($f)) {
            $n++;
        }
    }
}
echo "已清缓存文件 {$n} 个\n";
if (function_exists('bumpCateCache')) {
    bumpCateCache();
    echo "缓存版本号已 bump: " . cateCacheVer() . "\n";
}
