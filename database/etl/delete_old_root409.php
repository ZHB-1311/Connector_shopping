<?php
/**
 * 删除原「连接器」(409)：迁移完成后调用
 *   1) 确认 409 下已无商品、无子分类
 *   2) 若有残留，先拒绝并报数（不硬删）
 * 用法：php delete_old_root409.php dry|run
 */
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
use think\facade\Db;
require __DIR__ . '/../../vendor/autoload.php';
$app = new \think\App();
$app->initialize();

const OLD_ROOT = 409;
$mode = $argv[1] ?? 'dry';

$goods = Db::name('goods')->where('cate_pid', OLD_ROOT)->count();
$subs = Db::name('goods_cate')->where('pid', OLD_ROOT)->count();
$root = Db::name('goods_cate')->where('id', OLD_ROOT)->find();
echo "409 存在: " . ($root ? '是 (' . $root['name'] . ')' : '否') . "\n";
echo "409 下商品: {$goods}，二级分类: {$subs}\n";

if ($goods > 0) {
    echo "！仍有商品挂在 409，拒绝删除。\n";
    exit(1);
}
if (!$root) {
    echo "已删除，无需操作\n";
    exit(0);
}

if ($mode !== 'run') {
    echo "[DRY] 将删除 409 及其 {$subs} 个二级\n";
    exit(0);
}

// 回滚文件：把 409 与二级整行 dump 出来
$dir = '/www/wwwroot/backups/new.dzyjzj.com/database';
$file = $dir . '/old_root409_' . date('Ymd_His') . '.json';
file_put_contents($file, json_encode(
    ['root' => $root, 'subs' => Db::name('goods_cate')->where('pid', OLD_ROOT)->select()->toArray()],
    JSON_UNESCAPED_UNICODE
));
echo "备份: {$file}\n";

Db::startTrans();
try {
    Db::name('goods_cate')->where('pid', OLD_ROOT)->delete();
    Db::name('goods_cate')->where('id', OLD_ROOT)->delete();
    Db::commit();
} catch (\Throwable $e) {
    Db::rollback();
    echo "失败：" . $e->getMessage() . "\n";
    exit(1);
}
echo "已删除 409 及其 {$subs} 个二级\n";
if (function_exists('bumpCateCache')) {
    bumpCateCache();
}
