<?php
// roots.php dry|run —— 给有子模板但自己缺模板行的分类补「空根模板」，使其子模板能挂进后台树
require "/www/wwwroot/new.dzyjzj.com/vendor/autoload.php";
(new think\App())->initialize();
$q = function ($sql) { return think\facade\Db::query($sql); };
$rows = $q("SELECT c.id,c.pid,c.name FROM sp_goods_cate c WHERE c.status=1
  AND EXISTS (SELECT 1 FROM sp_goods_rule_tpl t WHERE t.cid=c.id)
  ORDER BY c.id");
// 只要「有子分类有模板」但自身无模板的分类
$need = $q("SELECT c.id,c.pid,c.name FROM sp_goods_cate c WHERE c.status=1
  AND NOT EXISTS (SELECT 1 FROM sp_goods_rule_tpl t WHERE t.cid=c.id)
  AND EXISTS (SELECT 1 FROM sp_goods_cate ch JOIN sp_goods_rule_tpl t ON t.cid=ch.id WHERE ch.pid=c.id)");
echo "需补根模板: ", count($need), "\n";
foreach ($need as $c) {
    echo "PLAN {$c['id']}\t{$c['name']}\tpid={$c['pid']}\n";
    if (($argv[1] ?? 'dry') !== 'run') continue;
    $q("INSERT INTO sp_goods_rule_tpl (seller_id,name,cid,pid,status,created_at,updated_at) VALUES (0,'" . addslashes($c['name']) . " 筛选模板',{$c['id']},{$c['pid']},1,NOW(),NOW())");
    echo "OK {$c['id']} tpl=", $q("SELECT LAST_INSERT_ID() id")[0]['id'], "\n";
}
