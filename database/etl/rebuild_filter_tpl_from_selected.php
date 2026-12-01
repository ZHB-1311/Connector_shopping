<?php
// rebuild_filter_tpl_from_selected：按商品真实已选值重建连接器3~7 的筛选模板
// 背景：连接器3~7 商品来自不同规格体系（贸泽/华秋/立创），照抄 409 模板会「面板有项、计数全 0」。
// 做法（每个有商品的二级 / 每个根）：
//   1) 取该分类下商品在 sp_goods_rule_selected 里的 (item_id, title) 与 (val_name) 集合
//   2) 以 title 去重建 item、以 val_name 去重建 option（新 id），并回写 selected 的 item_id/val_id/category_id 指向新模板
//   3) 原副本模板（name 含 [fork:）改为停用（status=0），不删，便于回滚
// 用法：php rebuild_filter_tpl_from_selected.php [--roots=2443,2665,2666,3109,3110] [--backup|--apply|--limit=1]
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
require '/www/wwwroot/new.dzyjzj.com/vendor/autoload.php';
use think\facade\Db;
$app = new \think\App('/www/wwwroot/new.dzyjzj.com/');
$app->initialize();

$args = getopt('', ['roots::', 'backup', 'apply', 'limit::']);
$ROOTS = isset($args['roots']) ? array_map('intval', explode(',', $args['roots'])) : [2443, 2665, 2666, 3109, 3110];
$doBackup = isset($args['backup']);
$doApply = isset($args['apply']);
$limit = isset($args['limit']) ? (int)$args['limit'] : 0;
$dir = '/www/wwwroot/backups/new.dzyjzj.com/database';
$ts = date('Ymd_His');

// 收集目标分类：根自身 + 有商品的二级
$targets = [];
foreach ($ROOTS as $root) {
    $targets[] = ['cate' => $root, 'pid' => 0, 'isRoot' => true];
    foreach (Db::name('goods_cate')->where('pid', $root)->field('id')->select()->toArray() as $s) {
        $n = Db::query("SELECT COUNT(*) c FROM sp_goods WHERE is_del=2 AND cate_id=?", [(int)$s['id']])[0]['c'];
        if ($n > 0) $targets[] = ['cate' => (int)$s['id'], 'pid' => $root, 'isRoot' => false];
    }
}
if ($limit > 0) $targets = array_slice($targets, 0, $limit);

echo ($doApply ? "== APPLY ==\n" : "== DRY-RUN ==\n");
echo "待处理分类: " . count($targets) . "\n";
foreach (array_slice($targets, 0, 6) as $t) {
    $cnt = Db::query("SELECT COUNT(DISTINCT s.item_id) i, COUNT(DISTINCT s.goods_id) g FROM sp_goods_rule_selected s JOIN sp_goods g ON g.id=s.goods_id WHERE g.is_del=2 AND " . ($t['isRoot'] ? "g.cate_pid=" . (int)$t['cate'] : "g.cate_id=" . (int)$t['cate']))[0];
    echo "  分类 {$t['cate']}" . ($t['isRoot'] ? '(根)' : '') . ": 商品 {$cnt['g']}，规格项 {$cnt['i']}\n";
}

if ($doBackup) {
    $pw = trim(shell_exec('docker exec mysql8-new printenv MYSQL_ROOT_PASSWORD'));
    $bk = "$dir/rebuild_filter_selected_before_{$ts}.txt";
    file_put_contents($bk, "待处理分类: " . implode(',', array_column($targets, 'cate')) . "\n");
    echo "备份说明 $bk\n";
}

if ($doApply) {
    $done = 0;
    foreach ($targets as $t) {
        $cate = (int)$t['cate'];
        $cond = $t['isRoot'] ? "cate_pid=" . $cate : "cate_id=" . $cate;
        // ① 先取该分类下的 goods_id 集合（走 sp_goods 索引），后续一律按 goods_id 精确更新，避免大表 JOIN 扫描
        $gids = array_column(Db::query("SELECT id FROM sp_goods WHERE is_del=2 AND $cond"), 'id');
        if (!$gids) { echo "跳过 $cate：无商品\n"; continue; }
        $gidList = implode(',', array_map('intval', $gids));
        // 该分类商品的已选行（带标题），之后按 title 分组用
        $rows = Db::query("SELECT s.id sid, s.item_id, i.title, s.val_name FROM sp_goods_rule_selected s
            JOIN sp_goods_rule_item i ON i.id=s.item_id
            WHERE s.goods_id IN ($gidList)");
        if (!$rows) { echo "跳过 $cate：无已选值\n"; continue; }
        // 已选行 id 按「标题|归一值」分桶，后面一次性批量改指
        $selByKey = [];
        foreach ($rows as $r) {
            $k = (string)$r['title'] . "\x00" . mb_strtolower(trim((string)$r['val_name']));
            $selByKey[$k][] = (int)$r['sid'];
        }
        // 按标题汇总选项；键用 mb_strtolower(trim()) 归一，避免 (rule_item_id,value) 唯一索引冲突
        $byTitle = [];
        foreach ($rows as $r) {
            $raw = (string)$r['val_name'];                                  // 选项原文
            $k = mb_strtolower(trim($raw));                                 // 归一后的去重键
            if ($k === '') continue;                                        // 空值跳过
            if (!isset($byTitle[(string)$r['title']][$k])) {
                $byTitle[(string)$r['title']][$k] = $raw;                   // 首次出现的原文
            }
        }

        Db::startTrans();
        try {
            // ② 停用旧副本模板：proFilter 取模板不按 status 过滤，故把 cid 取负让它查不到（数据保留，便于回滚）
            Db::execute("UPDATE sp_goods_rule_tpl SET cid=-cid WHERE cid=? AND name LIKE '%[fork:%'", [$cate]);
            // ③ 新建/复用模板
            $tpl = Db::name('goods_rule_tpl')->where('cid', $cate)->where('status', 1)->find();
            if (!$tpl) {
                $tid = Db::name('goods_rule_tpl')->insertGetId([
                    'seller_id' => 0, 'name' => mb_substr("重建-" . $cate, 0, 40), 'cid' => $cate, 'pid' => (int)$t['pid'],
                    'status' => 1, 'created_at' => date('Y-m-d H:i:s'), 'updated_at' => date('Y-m-d H:i:s'),
                ]);
            } else {
                $tid = (int)$tpl['id'];
                Db::name('goods_rule_item')->where('rule_tpl_id', $tid)->delete();     // 清旧项（同模板重跑）
                Db::name('goods_rule_option')->where('rule_tpl_id', $tid)->delete();
            }
            // ④ 建 item + option，并改写 selected
            $sort = 1;
            foreach ($byTitle as $title => $vals) {
                $itemId = Db::name('goods_rule_item')->insertGetId([
                    'rule_tpl_id' => $tid, 'seller_id' => 0, 'title' => $title, 'sort_order' => $sort++,
                    'created_at' => date('Y-m-d H:i:s'), 'updated_at' => date('Y-m-d H:i:s'),
                ]);
                $seenVal = [];                                              // 本 item 已插入的精确值（防唯一索引冲突）
                foreach ($vals as $k => $val) {
                    $exact = (string)$val;
                    if ($exact === '') continue;                             // 空值跳过
                    if (isset($seenVal[$exact])) continue;                   // 精确重复跳过
                    $seenVal[$exact] = 1;
                    // 按数据库排序规则查重：µ(U+00B5) 与 μ(U+03BC) 等字形相同、字节不同的值在唯一索引下相同
                    $dup = Db::query("SELECT id FROM sp_goods_rule_option WHERE rule_item_id=? AND value=? LIMIT 1", [$itemId, $exact]);
                    if ($dup) {
                        $optId = (int)$dup[0]['id'];                          // 复用已有选项
                    } else {
                        $optId = Db::name('goods_rule_option')->insertGetId([
                            'rule_item_id' => $itemId, 'rule_tpl_id' => $tid, 'seller_id' => 0, 'value' => $exact, 'sort_order' => 0,
                            'created_at' => date('Y-m-d H:i:s'), 'updated_at' => date('Y-m-d H:i:s'),
                        ]);
                    }
                    // 把已选行按主键批量改指（只碰本分类的商品，走主键，不扫全表）
                    $sids = $selByKey[$title . "\x00" . $k] ?? [];
                    foreach (array_chunk($sids, 1000) as $chunk) {
                        if (!$chunk) continue;
                        Db::execute("UPDATE sp_goods_rule_selected SET item_id=?, val_id=?, tpl_id=?, category_id=? WHERE id IN (" . implode(',', $chunk) . ")",
                            [$itemId, $optId, $tid, $cate]);
                    }
                }
            }
            Db::commit();
            $done++;
            echo "已重建 " . $cate . "：标题 " . count($byTitle) . "\n";
        } catch (\Throwable $e) {
            Db::rollback();
            fwrite(STDERR, "出错 $cate: " . $e->getMessage() . "\n");
            exit(3);
        }
    }
    bumpCateCache();
    echo "完成 $done，已 bumpCateCache\n";
}
