<?php
// build2.php dry|run [--cid=] [--limit=] —— 为缺规格模板的二级分类，按其商品 attrs 建模板（补建版）
require "/www/wwwroot/new.dzyjzj.com/vendor/autoload.php";
(new think\App())->initialize();
// q：直接跑原生 SQL，DRY 与 RUN 都走这一条，避免 ORM 字段缓存干扰
$q = function ($sql) { return think\facade\Db::query($sql); };

$mode = $argv[1] ?? 'dry';
$onlyCid = 0;
foreach ($argv as $a) {
    if (strpos($a, '--cid=') === 0) $onlyCid = (int) substr($a, 6);
}

// 同义参数名归一：爬虫/华秋的英文参数名 → 站内既有规范名（避免同一含义建出两个规格项）
$ALIAS = [
    '极性' => '公母', '触芯数量' => '总PIN数', '针脚数' => '总PIN数', '引脚数' => '总PIN数', '触点数' => '触点数量',
    'D Sub连接器类型' => '连接器类型', 'D Sub 触点类型' => '触点类型', '触芯类型' => '触点类型',
    '连接器安装' => '安装方式', '触点材料' => '触头材质', '触芯镀层' => '触头镀层', '触头镀金' => '触头镀层',
    '连接器主体材料' => '外壳材料', 'D-Sub外壳尺寸' => '封装', 'D Sub Shell Size' => '封装',
    '接触终端类型' => '接触类型', '电线尺寸, AWG 最大值' => '线规(AWG)', '电线尺寸, AWG 最小值' => '线规(AWG)',
    'AWG' => '线规(AWG)', '包装方式' => '包装/方式', '连接器颜色' => '颜色', '外壳颜色' => '颜色',
    '接触数量' => '触点数量', '高度-板上' => '板上高度',
];
// 低选择性字段不进筛选面：唯一值/合规声明/长文本，筛了也筛不出东西
$SKIP_RE = '/SVHC|产品范围|长x宽|规格|温度范围|每个|标准|是否无铅|原始制造商|RoHS|无铅/u';

// 待建分类：二级、启用、没有自己的模板
$where = $onlyCid ? " AND c.id=$onlyCid" : '';
$cates = $q("SELECT c.id,c.pid,c.name FROM sp_goods_cate c WHERE c.pid<>0 AND c.status=1
  AND NOT EXISTS (SELECT 1 FROM sp_goods_rule_tpl t WHERE t.cid=c.id) $where ORDER BY c.pid,c.id");
$ids = array_column($cates, 'id');
if (!$ids) { echo "没有待建分类\n"; exit(0); }

// 一次取齐这些分类的商品 attrs，按分类聚合「规格名 → 值集合」
$vals = [];
$rows = $q("SELECT cate_id, attrs FROM sp_goods WHERE cate_id IN (" . implode(',', $ids) . ") AND is_del=2 AND attrs IS NOT NULL AND attrs<>'' AND attrs<>'null'");
foreach ($rows as $r) {
    $a = json_decode($r['attrs'], true);
    if (!is_array($a)) continue;
    foreach ($a as $x) {
        $n = trim($x['name'] ?? '');
        $v = trim((string) ($x['value'] ?? ''));
        if ($n === '' || $v === '') continue;
        // 品牌名是厂商而非参数，不入规格面（与立创口径一致）
        if ($n === '品牌') continue;
        if (preg_match($SKIP_RE, $n)) continue;
        $t = $ALIAS[$n] ?? $n;
        $vals[$r['cate_id']][$t][$v] = 1;
    }
}

$stat = ['tpl' => 0, 'item' => 0, 'opt' => 0, 'skip' => 0];
foreach ($cates as $c) {
    $own = $vals[$c['id']] ?? [];
    $items = [];
    foreach ($own as $t => $m) $items[$t] = array_keys($m);
    if (!$items) { $stat['skip']++; echo "SKIP {$c['id']}\t{$c['name']}\n"; continue; }

    $stat['tpl']++;
    $stat['item'] += count($items);
    foreach ($items as $vs) $stat['opt'] += count($vs);
    echo "PLAN {$c['id']}\t{$c['name']}\tpid={$c['pid']}\t项=" . count($items) . "\t值=" . array_sum(array_map('count', $items)) . "\n";
    if ($mode !== 'run') continue;

    // 单分类一个事务：失败整体回滚，不留下半截模板
    try {
        \think\facade\Db::startTrans();
        $q("INSERT INTO sp_goods_rule_tpl (seller_id,name,cid,pid,status,created_at,updated_at) VALUES (0,'" . addslashes($c['name']) . " 筛选模板',{$c['id']},{$c['pid']},1,NOW(),NOW())");
        $tplId = (int) $q("SELECT LAST_INSERT_ID() id")[0]['id'];
        $so = 0;
        foreach ($items as $t => $vs) {
            $q("INSERT INTO sp_goods_rule_item (rule_tpl_id,seller_id,title,sort_order,created_at,updated_at) VALUES ($tplId,0,'" . addslashes($t) . "',$so,NOW(),NOW())");
            $itemId = (int) $q("SELECT LAST_INSERT_ID() id")[0]['id'];
            $vso = 0;
            $seen = [];
            foreach ($vs as $v) {
                // 唯一索引 uk_rule_item_value 是大小写不敏感比较，同项内忽略大小写/空格去重
                $vk = mb_strtolower(trim($v));
                if (isset($seen[$vk])) continue;
                $seen[$vk] = 1;
                $q("INSERT INTO sp_goods_rule_option (rule_item_id,rule_tpl_id,seller_id,value,sort_order,created_at,updated_at) VALUES ($itemId,$tplId,0,'" . addslashes($v) . "',$vso,NOW(),NOW())");
                $vso++;
            }
            $so++;
        }
        \think\facade\Db::commit();
        echo "OK {$c['id']} tpl=$tplId\n";
    } catch (\Throwable $e) {
        \think\facade\Db::rollback();
        echo "FAIL {$c['id']}: " . $e->getMessage() . "\n";
    }
}
echo "\n合计: 模板 {$stat['tpl']}  项 {$stat['item']}  值 {$stat['opt']}  跳过 {$stat['skip']}\n";
