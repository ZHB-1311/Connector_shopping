<?php
/**
 * 给「无规格模板」的分类按商品 attrs 自动建模板 + 回填 sp_goods_rule_selected
 *
 * 规则（保证筛选面可用，不灌垃圾值）：
 *   - 只在该分类建 1 个模板（seller_id=0，name=分类名，cid=分类id，status=1）
 *   - 规格项 = attrs 里出现率 ≥ MIN_COVERAGE 的参数名，最多 MAX_ITEMS 个（按覆盖率高到低）
 *   - 每项的规格值：去重，且该值的商品数 ≥ MIN_VALUE_GOODS 或占比 ≥ 1%（太稀疏的值不建）
 *   - 每项每商品只取第一个非空值（与前台筛选单值口径一致）
 *   - 品牌也作为普通参数项（来自 attrs 名称为「品牌」的项）
 *
 * 用法：php fix_spec_tpl.php dry|run [限制分类数]
 * 幂等：已有模板的分类跳过；已存在的值不重复建；已有勾选不重复写
 */
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
use think\facade\Db;
require __DIR__ . '/../../vendor/autoload.php';
$app = new \think\App();
$app->initialize();

const MIN_COVERAGE = 0.30;   // 参数名覆盖率门槛
const MAX_ITEMS = 12;        // 每分类最多规格项
const MIN_VALUE_GOODS = 2;   // 值至少覆盖几个商品才建
const MIN_VALUE_RATIO = 0.01;

$mode = $argv[1] ?? 'dry';
$limit = (int) ($argv[2] ?? 0);
$t0 = time();

// ① 找出需要修的分类：本期导入商品中，分类没有模板
$goods = Db::name('goods')->whereIn('Product_Source', [4, 5, 6, 7])->where('id', '>=', 355096)
    ->field('id,cate_id,attrs')->select()->toArray();
echo '本期商品 ' . count($goods) . "\n";

$cateGoods = [];
foreach ($goods as $g) {
    $cateGoods[(int) $g['cate_id']][] = $g;
}
$tplCids = [];
foreach (Db::name('goods_rule_tpl')->column('cid') as $cid) {
    $tplCids[(int) $cid] = true;
}
// 「有模板但一个规格项都没有」也算要修（上次失败留下的空壳模板）
$emptyTplCids = [];
$tplRows = Db::name('goods_rule_tpl')->field('id,cid')->select();
$itemCntByTpl = [];
foreach (Db::name('goods_rule_item')->field('rule_tpl_id,COUNT(*) n')->group('rule_tpl_id')->select() as $r) {
    $itemCntByTpl[(int) $r['rule_tpl_id']] = (int) $r['n'];
}
foreach ($tplRows as $t) {
    if (($itemCntByTpl[(int) $t['id']] ?? 0) === 0) {
        $emptyTplCids[(int) $t['cid']] = true;
    }
}
$todo = [];
foreach ($cateGoods as $cid => $list) {
    if (!isset($tplCids[$cid]) || isset($emptyTplCids[$cid])) {
        $todo[$cid] = $list;
    }
}
uasort($todo, fn ($a, $b) => count($b) <=> count($a));
if ($limit > 0) {
    $todo = array_slice($todo, 0, $limit, true);
}
echo '需要建模板的分类: ' . count($todo) . "（mode={$mode}）\n\n";

$totalItems = 0;
$totalOpts = 0;
$totalSel = 0;
$totalGoods = 0;
$itemsPlan = [];

foreach ($todo as $cid => $list) {
    $n = count($list);
    $cateName = (string) (Db::name('goods_cate')->where('id', $cid)->value('name') ?: ('cate' . $cid));

    // 统计参数名出现率 + 取值分布
    $nameCount = [];
    $vals = [];   // name => [value => count]
    $brandVals = [];
    foreach ($list as $g) {
        $seen = [];
        foreach ((array) json_decode((string) $g['attrs'], true) as $a) {
            $nm = trim((string) ($a['name'] ?? ''));
            $vl = trim((string) ($a['value'] ?? ''));
            if ($nm === '' || $vl === '' || isset($seen[$nm])) {
                continue;
            }
            $seen[$nm] = true;
            $nameCount[$nm] = ($nameCount[$nm] ?? 0) + 1;
            $vals[$nm][$vl] = ($vals[$nm][$vl] ?? 0) + 1;
        }

    }
    // 选规格项：按覆盖率（品牌只是 attrs 里的普通一项）
    $chosen = [];
    arsort($nameCount);
    foreach ($nameCount as $nm => $c) {
        if (count($chosen) >= MAX_ITEMS) {
            continue;
        }
        // 跳过派生项：包装/方式 是「包装」「封装」的镜像，重复建会在筛选面出现两个同名区间
        if (in_array($nm, ['包装/方式'], true)) {
            continue;
        }
        if ($c / $n < MIN_COVERAGE) {
            continue;
        }
        $chosen[] = $nm;
    }

    echo "== [{$cid}] {$cateName}  商品 {$n}，规格项 " . count($chosen) . "\n";
    foreach ($chosen as $nm) {
        $vc = $vals[$nm];
        arsort($vc);
        $okVals = [];
        // 值普遍很长（>30 字，如「板尺寸」的整段尺寸描述）→ 不适合做筛选，整项跳过
        $longCnt = 0;
        foreach ($vc as $v => $cnt) {
            if (mb_strlen((string) $v) > 30) {
                $longCnt++;
            }
        }
        if (count($vc) > 0 && $longCnt / count($vc) > 0.5) {
            unset($itemPlanSkip);
            continue;
        }
        foreach ($vc as $v => $cnt) {
            if ($cnt >= MIN_VALUE_GOODS || $cnt / $n >= MIN_VALUE_RATIO) {
                $okVals[$v] = $cnt;
            }
        }
        $totalItems++;
        $totalOpts += count($okVals);
        echo '   - ' . $nm . '（覆盖 ' . $nameCount[$nm] . '/' . $n . '，值 ' . count($okVals) . '/' . count($vc) . '）'
            . ' 例：' . implode('、', array_slice(array_keys($okVals), 0, 5)) . "\n";
        $itemsPlan[$cid][$nm] = $okVals;
    }
    $totalGoods += $n;

    if ($mode !== 'run') {
        continue;
    }

    // ---- 建模板 ----
    Db::startTrans();
    try {
        $tplId = (int) Db::name('goods_rule_tpl')->where('cid', $cid)->value('id');
        if ($tplId <= 0) {
            $tplId = (int) Db::name('goods_rule_tpl')->insertGetId([
                'seller_id'  => 0,
                'name'       => mb_substr($cateName, 0, 50),
                'cid'        => $cid,
                'pid'        => null,
                'status'     => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
        // ---- 规格项 + 规格值 ----
        $itemId = [];
        $optId = [];   // "item\0value" => optionId
        $sort = 1000;
        // 重跑兜底：模板可能是上次失败留下的空壳，$itemsPlan 为空时按 chosen 重新统计值
        if (empty($itemsPlan[$cid])) {
            $itemsPlan[$cid] = [];
        }
        foreach ($chosen as $nm) {
            if (!isset($itemsPlan[$cid][$nm])) {
                $itemsPlan[$cid][$nm] = $vals[$nm] ?? [];
            }
        }
        foreach ($chosen as $nm) {
            $exist = (int) Db::name('goods_rule_item')->where('rule_tpl_id', $tplId)->where('title', $nm)->value('id');
            if ($exist <= 0) {
                $exist = (int) Db::name('goods_rule_item')->insertGetId([
                    'rule_tpl_id' => $tplId,
                    'seller_id'   => 0,
                    'title'       => mb_substr($nm, 0, 100),
                    'sort_order'  => $sort++,
                    'created_at'  => now(),
                    'updated_at'  => now(),
                ]);
            }
            $itemId[$nm] = $exist;
            foreach (array_keys($itemsPlan[$cid][$nm]) as $v) {
                $oid = (int) Db::name('goods_rule_option')->where('rule_item_id', $exist)->where('value', $v)->value('id');
                if ($oid <= 0) {
                    $oid = (int) Db::name('goods_rule_option')->insertGetId([
                        'rule_item_id' => $exist,
                        'rule_tpl_id'  => $tplId,
                        'seller_id'    => 0,
                        'value'        => mb_substr($v, 0, 100),
                        'sort_order'   => 1000,
                        'created_at'   => now(),
                        'updated_at'   => now(),
                    ]);
                }
                $optId[$nm . "\0" . $v] = $oid;
            }
        }
        // ---- 商品勾选 ----
        $rows = [];
        foreach ($list as $g) {
            $seen = [];
            foreach ((array) json_decode((string) $g['attrs'], true) as $a) {
                $nm = trim((string) ($a['name'] ?? ''));
                $vl = trim((string) ($a['value'] ?? ''));
                if ($nm === '' || $vl === '' || isset($seen[$nm]) || !isset($itemId[$nm])) {
                    continue;
                }
                if (!isset($optId[$nm . "\0" . $vl])) {
                    continue;
                }
                $seen[$nm] = true;
                $rows[] = [
                    'goods_id'    => (int) $g['id'],
                    'item_id'     => $itemId[$nm],
                    'val_id'      => $optId[$nm . "\0" . $vl],
                    'val_name'    => mb_substr($vl, 0, 100),
                    'tpl_id'      => $tplId,
                    'category_id' => $cid,
                ];
            }
        }
        foreach (array_chunk($rows, 500) as $chunk) {
            Db::name('goods_rule_selected')->insertAll($chunk);
        }
        $totalSel += count($rows);
        Db::commit();
    } catch (\Throwable $e) {
        Db::rollback();
        fwrite(STDERR, "[{$cid}] 失败：" . $e->getMessage() . "\n");
        continue;
    }
}

echo "\n" . ($mode === 'run' ? '完成' : 'DRY 预估') . '：分类 ' . count($todo) . '，商品 ' . $totalGoods
    . '，规格项 ' . $totalItems . '，规格值 ' . $totalOpts . '，勾选行 ' . ($mode === 'run' ? $totalSel : '(run 时写入)')
    . '，耗时 ' . (time() - $t0) . "s\n";
