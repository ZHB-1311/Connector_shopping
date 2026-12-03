<?php
/** 只读：sp_goods_cate 表结构与二级样例、cate_ids 实际格式 */
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
use think\facade\Db;
require __DIR__ . '/../../vendor/autoload.php';
$app = new \think\App();
$app->initialize();

echo "== sp_goods_cate 字段\n";
foreach (Db::query('SHOW COLUMNS FROM sp_goods_cate') as $c) {
    echo "  {$c['Field']}  {$c['Type']}  null={$c['Null']}  default=" . var_export($c['Default'], true) . "\n";
}

echo "\n== 409 下二级样例(前3)\n";
foreach (Db::name('goods_cate')->where('pid', 409)->limit(3)->select() as $r) {
    echo '  ' . json_encode($r, JSON_UNESCAPED_UNICODE) . "\n";
}

echo "\n== cate_ids 格式样例（各来源各1条）\n";
foreach ([2, 3, 4, 5, 6, 7] as $ps) {
    $g = Db::name('goods')->where('cate_pid', 409)->where('Product_Source', $ps)->field('id,sku,cate_id,cate_pid,cate_ids')->find();
    if ($g) {
        echo "  PS{$ps}: " . json_encode($g, JSON_UNESCAPED_UNICODE) . "\n";
    }
}

echo "\n== 已有同名一级检查\n";
foreach (['连接器2','连接器3','连接器4','连接器5','连接器6','连接器7'] as $n) {
    $r = Db::name('goods_cate')->where('pid', 0)->where('name', $n)->find();
    echo "  {$n}: " . ($r ? '已存在 id=' . $r['id'] : '不存在') . "\n";
}
