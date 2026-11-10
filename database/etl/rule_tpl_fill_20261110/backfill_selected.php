<?php
// backfill_sel.php dry|run [--source=1,3,6] [--limit=N] —— 把商品 attrs 回填成 sp_goods_rule_selected
// 只处理「该分类自己有模板、但商品零勾选」的商品；规格名/值与建模板时同一套归一规则，否则勾不上
require "/www/wwwroot/new.dzyjzj.com/vendor/autoload.php";
(new think\App())->initialize();
// q：原生 SQL，dry/run 共用
$q = function ($sql) { return think\facade\Db::query($sql); };

$mode = $argv[1] ?? 'dry';
$srcFilter = [];
$limit = 0;
foreach ($argv as $a) {
    if (strpos($a, '--source=') === 0) $srcFilter = array_map('intval', explode(',', substr($a, 9)));
    if (strpos($a, '--limit=') === 0) $limit = (int) substr($a, 8);
}

// 与 build2.php 完全一致的归一表与跳过规则
$ALIAS = [
    '极性' => '公母', '触芯数量' => '总PIN数', '针脚数' => '总PIN数', '引脚数' => '总PIN数', '触点数' => '触点数量',
    'D Sub连接器类型' => '连接器类型', 'D Sub 触点类型' => '触点类型', '触芯类型' => '触点类型',
    '连接器安装' => '安装方式', '触点材料' => '触头材质', '触芯镀层' => '触头镀层', '触头镀金' => '触头镀层',
    '连接器主体材料' => '外壳材料', 'D-Sub外壳尺寸' => '封装', 'D Sub Shell Size' => '封装',
    '接触终端类型' => '接触类型', '电线尺寸, AWG 最大值' => '线规(AWG)', '电线尺寸, AWG 最小值' => '线规(AWG)',
    'AWG' => '线规(AWG)', '包装方式' => '包装/方式', '连接器颜色' => '颜色', '外壳颜色' => '颜色',
    '接触数量' => '触点数量', '高度-板上' => '板上高度',
];
$SKIP_RE = '/SVHC|产品范围|长x宽|规格|温度范围|每个|标准|是否无铅|原始制造商|RoHS|无铅/u';

$srcWhere = $srcFilter ? " AND g.Product_Source IN (" . implode(',', $srcFilter) . ")" : '';
// 目标：有自己模板（含刚建的）、但零勾选的商品
$goods = $q("SELECT g.id, g.cate_id, g.attrs, g.Product_Source ps FROM sp_goods g
  WHERE g.is_del=2 $srcWhere
    AND EXISTS (SELECT 1 FROM sp_goods_rule_tpl t WHERE t.cid=g.cate_id)
    AND NOT EXISTS (SELECT 1 FROM sp_goods_rule_selected s WHERE s.goods_id=g.id)
  ORDER BY g.id");
if ($limit) $goods = array_slice($goods, 0, $limit);
echo "目标商品: ", count($goods), "\n";

// 模板索引：cid → tpl_id；tpl_id → (项名 → 项id)；项id → (小写值 → 值id)
$tplIds = array_map('intval', array_column($q("SELECT id FROM sp_goods_rule_tpl"), 'id'));
$tplByCid = [];
foreach ($q("SELECT id,cid FROM sp_goods_rule_tpl") as $t) $tplByCid[(int) $t['cid']] = (int) $t['id'];
$itemMap = [];
foreach ($q("SELECT id,rule_tpl_id,title FROM sp_goods_rule_item WHERE rule_tpl_id IN (" . implode(',', $tplIds) . ")") as $i) {
    $itemMap[(int) $i['rule_tpl_id']][trim($i['title'])] = (int) $i['id'];
}
$optMap = [];
foreach ($q("SELECT id,rule_item_id,value FROM sp_goods_rule_option WHERE rule_tpl_id IN (" . implode(',', $tplIds) . ")") as $o) {
    $optMap[(int) $o['rule_item_id']][mb_strtolower(trim($o['value']))] = (int) $o['id'];
}

$hitGoods = 0; $hitRows = 0; $miss = []; $pending = []; $per = [];
foreach ($goods as $g) {
    $ps = (int) $g['ps'];
    $per[$ps]['t'] = ($per[$ps]['t'] ?? 0) + 1;
    // 只勾该分类「自己的」模板，不回退父模板（父模板由已有流程管理，这里不越界）
    $tid = $tplByCid[(int) $g['cate_id']] ?? 0;
    if (!$tid) continue;
    $a = json_decode($g['attrs'], true);
    if (!is_array($a)) continue;
    $rows = [];
    foreach ($a as $x) {
        $n = trim($x['name'] ?? ''); $v = trim((string) ($x['value'] ?? ''));
        if ($n === '' || $v === '' || $n === '品牌') continue;   // 品牌绑定供应商，不写勾选
        if (preg_match($SKIP_RE, $n)) continue;
        $t = $ALIAS[$n] ?? $n;
        $itemId = $itemMap[$tid][$t] ?? null;
        $valId = $itemId ? ($optMap[$itemId][mb_strtolower($v)] ?? null) : null;
        if ($valId) $rows[] = [$g['id'], (int) $g['cate_id'], $itemId, $valId, $tid, $v];
        elseif (count($miss) < 12) $miss[] = "{$g['id']} {$n}={$v} item=" . ($itemId ?: '-');
    }
    if ($rows) {
        $per[$ps]['h'] = ($per[$ps]['h'] ?? 0) + 1;
        $hitGoods++; $hitRows += count($rows); $pending[] = $rows;
    }
}
ksort($per);
foreach ($per as $ps => $x) echo "  source=$ps 目标={$x['t']} 可回填=" . ($x['h'] ?? 0) . "\n";
echo "合计可回填商品: $hitGoods  将写入勾选行: $hitRows\n";
echo "未命中样例:\n  " . implode("\n  ", $miss), "\n";
if ($mode !== 'run') exit(0);

// 边写边落回滚清单：先写文件行再入库，中途崩了也能按 id 还原
$log = "/tmp/backfill_sel_" . date('Ymd_His') . ".log";
$fh = fopen($log, 'w');
fwrite($fh, "-- 回滚：删除以下行（本批插入）\n");
$done = 0;
foreach ($pending as $rows) {
    try {
        \think\facade\Db::startTrans();
        foreach ($rows as $r) {
            $vn = addslashes($r[5]);
            // 表结构：item_id/val_id/val_name/tpl_id/category_id（前台参数展示直接读 val_name）
            $q("INSERT INTO sp_goods_rule_selected (goods_id,item_id,val_id,val_name,tpl_id,category_id) VALUES ({$r[0]},{$r[2]},{$r[3]},'{$vn}',{$r[4]},{$r[1]})");
            $id = (int) $q("SELECT LAST_INSERT_ID() id")[0]['id'];
            fwrite($fh, "DELETE FROM sp_goods_rule_selected WHERE id=$id;\n");
        }
        \think\facade\Db::commit();
        $done += count($rows);
    } catch (\Throwable $e) {
        \think\facade\Db::rollback();
        echo "FAIL goods=", $rows[0][0], " ", $e->getMessage(), "\n";
    }
}
fclose($fh);
echo "已写入 $done 行；回滚文件 $log\n";
