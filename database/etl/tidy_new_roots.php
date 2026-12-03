<?php
/**
 * 整理连接器2~7：
 *   ① 删除各新一级下「没有任何商品」的二级分类（只删空分类，有商品的一律保留）
 *   ② 把这些一级排到一级列表最后面（sort 设为一个大于所有现有值的大数）
 * 用法：php tidy_new_roots.php dry|run
 */
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
use think\facade\Db;
require __DIR__ . '/../../vendor/autoload.php';
$app = new \think\App();
$app->initialize();

$mode = $argv[1] ?? 'dry';
$roots = [793 => '连接器2', 794 => '连接器3', 795 => '连接器4', 796 => '连接器5', 797 => '连接器6', 798 => '连接器7'];

// ---------- ① 空二级 ----------
$toDelete = [];
echo "== 空二级统计\n";
foreach ($roots as $rid => $name) {
    $rows = Db::query(
        "SELECT c.id, c.name, COUNT(g.id) n FROM sp_goods_cate c
         LEFT JOIN sp_goods g ON g.cate_id = c.id OR JSON_CONTAINS(g.cate_ids, CAST(c.id AS JSON))
         WHERE c.pid = {$rid} GROUP BY c.id, c.name"
    );
    $empty = [];
    foreach ($rows as $r) {
        if ((int) $r['n'] === 0) {
            $empty[] = (int) $r['id'];
        }
    }
    $toDelete = array_merge($toDelete, $empty);
    printf("  %s: 二级 %d，空 %d，保留 %d\n", $name, count($rows), count($empty), count($rows) - count($empty));
}
echo "  空二级合计: " . count($toDelete) . "\n";

// ---------- ② 排序：放最后 ----------
$maxSort = (int) Db::name('goods_cate')->where('pid', 0)->max('sort');
$newSort = [];
$s = $maxSort + 1;
foreach (array_keys($roots) as $rid) {
    $newSort[$rid] = $s++;
}
echo "\n== 排序（现有最大 sort={$maxSort}，新值从 " . ($maxSort + 1) . " 起）\n";
foreach ($newSort as $rid => $v) {
    $cur = Db::name('goods_cate')->where('id', $rid)->value('sort');
    echo "  {$roots[$rid]}(id={$rid}) sort={$cur} → {$v}\n";
}

if ($mode !== 'run') {
    echo "\n[DRY] 未写库\n";
    exit(0);
}

// 备份被删的二级
$dir = '/www/wwwroot/backups/new.dzyjzj.com/database';
$bk = $dir . '/deleted_empty_subs_' . date('Ymd_His') . '.json';
$rows = $toDelete ? Db::name('goods_cate')->whereIn('id', $toDelete)->select()->toArray() : [];
file_put_contents($bk, json_encode($rows, JSON_UNESCAPED_UNICODE));
echo "\n备份空二级: {$bk}（" . count($rows) . " 条）\n";

Db::startTrans();
try {
    foreach (array_chunk($toDelete, 500) as $chunk) {
        if ($chunk) {
            Db::name('goods_cate')->whereIn('id', $chunk)->delete();
        }
    }
    foreach ($newSort as $rid => $sort) {
        Db::name('goods_cate')->where('id', $rid)->update(['sort' => $sort, 'update_time' => date('Y-m-d H:i:s')]);
    }
    Db::commit();
} catch (\Throwable $e) {
    Db::rollback();
    echo "失败: " . $e->getMessage() . "\n";
    exit(1);
}
echo "已删除空二级 " . count($toDelete) . " 个，已调整排序\n";

// 清缓存
$n = 0;
foreach (glob(app()->getRootPath() . 'runtime/cache/*', GLOB_ONLYDIR) as $d) {
    foreach (glob($d . '/*') as $f) {
        if (is_file($f) && @unlink($f)) {
            $n++;
        }
    }
}
if (function_exists('bumpCateCache')) {
    bumpCateCache();
}
echo "已清缓存 {$n} 个\n";
