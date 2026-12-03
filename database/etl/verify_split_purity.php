<?php
/** 校验：新一级下的商品来源是否纯净（每个一级只应包含对应 Product_Source） */
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
use think\facade\Db;
require __DIR__ . '/../../vendor/autoload.php';
$app = new \think\App();
$app->initialize();

$map = [793 => 2, 794 => 3, 795 => 4, 796 => 5, 797 => 6, 798 => 7];
foreach ($map as $rootId => $expectPs) {
    $rows = Db::query("SELECT Product_Source ps, COUNT(*) c FROM sp_goods WHERE cate_pid={$rootId} GROUP BY Product_Source");
    $name = Db::name('goods_cate')->where('id', $rootId)->value('name');
    $parts = [];
    $bad = 0;
    foreach ($rows as $r) {
        $parts[] = "PS{$r['ps']}:{$r['c']}";
        if ((int) $r['ps'] !== $expectPs) {
            $bad += (int) $r['c'];
        }
    }
    printf("%s(id=%d, 应只含PS%d): %s  异常=%d\n", $name, $rootId, $expectPs, implode(' ', $parts), $bad);
}

echo "\n== 抽查：cate_id 是否都指向本一级下的二级\n";
$bad2 = Db::query("SELECT COUNT(*) c FROM sp_goods g JOIN sp_goods_cate sc ON sc.id=g.cate_id
  WHERE g.cate_pid IN (793,794,795,796,797,798) AND sc.pid <> g.cate_pid");
echo "  cate_id 与 cate_pid 不一致的商品: " . ($bad2[0]['c'] ?? '?') . "\n";

echo "\n== 原「连接器」409 是否已清空\n";
echo "  409 商品数: " . Db::name('goods')->where('cate_pid', 409)->count()
    . "，分类存在: " . (Db::name('goods_cate')->where('id', 409)->find() ? '是' : '否（已删）') . "\n";
