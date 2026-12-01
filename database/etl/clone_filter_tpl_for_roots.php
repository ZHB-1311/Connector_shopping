<?php
// clone_filter_tpl_for_roots：给连接器2~7 下有商品的二级建「筛选模板副本」，并挂上 409 原模板的规格项/选项
// 背景：筛选面板按 sp_goods_rule_tpl.cid = 分类 id 取模板；新根二级是复制出来的新 id，没有模板 → 无筛选条件。
// 做法：
//   1) 对 2221/2443/2665/2666/3109/3110 下「有商品」的二级，按名称找到 409 的同名二级
//   2) 若无同名（极少数），按 409 根模板（cid=409）兜底
//   3) 新建 sp_goods_rule_tpl（cid=新二级, pid=新根），复制其 item / option（新 id），
//      并在 name 里带 [fork:源tpl] 标记以便幂等复用
//   4) 不改 sp_goods_rule_selected：计数走 cateMemberWhere(goods)，商品已在新二级下，模板新 id 也能对上
// 用法：php clone_filter_tpl_for_roots.php [--backup|--apply] [--limit=1]   （backup 用 root，apply 用 www）
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
require '/www/wwwroot/new.dzyjzj.com/vendor/autoload.php';
use think\facade\Db;
$app = new \think\App('/www/wwwroot/new.dzyjzj.com/');
$app->initialize();

$SRC = 409;                                                         // 源根
$ROOTS = [2221, 2443, 2665, 2666, 3109, 3110];                      // 目标根
$args = getopt('', ['backup', 'apply', 'limit::']);
$doBackup = isset($args['backup']);
$doApply = isset($args['apply']);
$limit = isset($args['limit']) ? (int)$args['limit'] : 0;
$dir = '/www/wwwroot/backups/new.dzyjzj.com/database';
$ts = date('Ymd_His');

// ① 409 原模板：按二级 id → tpl 行；以及按名称 → 二级 id
$srcTplByCid = [];
foreach (Db::query("SELECT * FROM sp_goods_rule_tpl WHERE cid=" . $SRC . " OR cid IN (SELECT id FROM sp_goods_cate WHERE pid=" . $SRC . ")") as $t) {
    $srcTplByCid[(int)$t['cid']] = $t;                                // 每个 409 分类一份模板
}
$srcSubByName = [];
foreach (Db::name('goods_cate')->where('pid', $SRC)->field('id,name')->select()->toArray() as $s) {
    $srcSubByName[$s['name']] = (int)$s['id'];                        // 409 二级按名称索引
}

// ② 收集待建模板：目标根下有商品的二级
$plan = [];
foreach ($ROOTS as $root) {
    // 根自身也要建模板：proFilter 找不到本分类/父分类模板会直接返回空，一级页就显示「暂无可筛选条件」
    if (!empty($srcTplByCid[$SRC])) {
        $rc = Db::name('goods_cate')->where('id', $root)->field('id,name')->find();
        $plan[] = ['root' => 0, 'cate' => (int)$root, 'name' => (string)$rc['name'], 'tpl' => $srcTplByCid[$SRC], 'isRoot' => true];
    }
    $subs = Db::name('goods_cate')->where('pid', $root)->field('id,name')->select()->toArray();
    foreach ($subs as $s) {
        $n = Db::query("SELECT COUNT(*) c FROM sp_goods WHERE is_del=2 AND cate_id=?", [(int)$s['id']])[0]['c'];
        if ($n === 0) continue;                                       // 无商品不建模板
        $srcCate = $srcSubByName[$s['name']] ?? $SRC;                 // 同名 409 二级，找不到则用根模板
        $tpl = $srcTplByCid[$srcCate] ?? ($srcTplByCid[$SRC] ?? null);
        if (!$tpl) continue;
        $plan[] = ['root' => $root, 'cate' => (int)$s['id'], 'name' => $s['name'], 'tpl' => $tpl];
    }
}
if ($limit > 0) $plan = array_slice($plan, 0, $limit);
echo ($doApply ? "== APPLY ==\n" : "== DRY-RUN ==\n");
echo "待建模板: " . count($plan) . "\n";
foreach (array_slice($plan, 0, 8) as $p) {
    echo "  根" . $p['root'] . " 分类" . $p['cate'] . " " . $p['name'] . " ← tpl#" . $p['tpl']['id'] . "(cid=" . $p['tpl']['cid'] . ")\n";
}

// ③ 备份：记录每个目标分类的模板情况，便于回滚（回滚=删掉新建的 tpl/item/option）
if ($doBackup) {
    $pw = trim(shell_exec('docker exec mysql8-new printenv MYSQL_ROOT_PASSWORD'));
    $bk = "$dir/clone_filter_tpl_before_{$ts}.txt";
    $fh = fopen($bk, 'w');
    foreach ($plan as $p) fwrite($fh, "cate={$p['cate']} root={$p['root']} name={$p['name']}\n");
    fclose($fh);
    echo "清单 $bk\n";
    fwrite(STDERR, "回滚：删除 tpl.name LIKE '%[fork:%' 且 cid IN (" . implode(',', array_column($plan, 'cate')) . ") 的模板及其 item/option\n");
}

// ④ 执行：逐条建模板 + 复制 item/option（每条一个事务）
if ($doApply) {
    $done = 0;
    foreach ($plan as $p) {
        $mark = '[fork:' . $p['tpl']['id'] . ']';                     // 幂等标记
        $exists = Db::name('goods_rule_tpl')->where('cid', $p['cate'])->find();
        if ($exists) { echo "跳过 {$p['cate']}（已有模板 {$exists['id']}）\n"; continue; }
        Db::startTrans();
        try {
            $tplId = Db::name('goods_rule_tpl')->insertGetId([
                'seller_id' => 0,                                     // 平台模板
                'name' => mb_substr($p['name'], 0, 40) . ' 筛选模板 ' . $mark,
                'cid' => $p['cate'],                                  // 挂到新分类（根或二级）
                'pid' => (int)$p['root'],                             // 父类目 id（后台建树要求；根为 0）
                'status' => 1,
                'created_at' => date('Y-m-d H:i:s'),
                'updated_at' => date('Y-m-d H:i:s'),
            ]);
            // 复制规格项
            $items = Db::name('goods_rule_item')->where('rule_tpl_id', (int)$p['tpl']['id'])->select()->toArray();
            $mapItem = [];
            foreach ($items as $it) {
                $newItem = $it;
                unset($newItem['id']);
                $newItem['rule_tpl_id'] = $tplId;
                $newItem['created_at'] = date('Y-m-d H:i:s');
                $newItem['updated_at'] = date('Y-m-d H:i:s');
                $mapItem[(int)$it['id']] = (int)Db::name('goods_rule_item')->insertGetId($newItem);
            }
            // 复制规格选项（按旧 item_id 映射到新 item_id）
            $opts = Db::name('goods_rule_option')->where('rule_tpl_id', (int)$p['tpl']['id'])->select()->toArray();
            foreach (array_chunk($opts, 500) as $chunk) {
                $rows = [];
                foreach ($chunk as $o) {
                    $newO = $o;
                    unset($newO['id']);
                    $newO['rule_tpl_id'] = $tplId;
                    $newO['rule_item_id'] = $mapItem[(int)$o['rule_item_id']] ?? 0;
                    $newO['created_at'] = date('Y-m-d H:i:s');
                    $newO['updated_at'] = date('Y-m-d H:i:s');
                    $rows[] = $newO;
                }
                Db::name('goods_rule_option')->insertAll($rows);
            }
            Db::commit();
            $done++;
            echo "已建 {$p['cate']} {$p['name']}: tpl={$tplId}, item=" . count($items) . ", option=" . count($opts) . "\n";
        } catch (\Throwable $e) {
            Db::rollback();
            fwrite(STDERR, "出错 {$p['cate']}: " . $e->getMessage() . "\n");
            exit(3);
        }
    }
    bumpCateCache();
    echo "完成 $done 个模板，已 bumpCateCache\n";
}
