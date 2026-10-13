<?php
/**
 * 一次性：把「包装/方式」镜像进 sp_goods_rule_selected（值取商品字段 bzdw / 包装单位）。
 *
 * 为什么：分类页的「筛选面板计数」与「筛选结果」只认 sp_goods_rule_selected（CateService::ruleOptionCounts / matchAttr），
 * 而规格模板里的「包装/方式」项**全站 0 个商品勾过**——包装方式的真实数据都在 sp_goods.bzdw 里
 * （编带/管装/托盘/袋装/盒装/箱装），于是那一栏在筛选面上恒为 0 → 全灰、点不了。
 * 这里把 bzdw 映射成对应模板的「包装/方式」项 + 对应选项值，插一行规格勾选（镜像，bzdw 仍是真源）。
 * 商品保存时由 app/common.php::syncGoodsPackRule() 保持同步；本脚本只补历史欠账。
 *
 * 口径（用户确认）：只做选项表里能对上的值（编带/管装/托盘/袋装/盒装/箱装）；
 * bzdw 是「卷装/袋/盒/管」这类选项表里没有的值、或是占位 `--`/`-`/空、或商品分类没有对应模板时，
 * 该商品不插（包装维度筛不出来，其他维度不受影响）。
 *
 * 幂等：已存在同 item 同 val 的行会跳过；解析不出目标的商品会清掉历史行。
 *
 * 用法（服务器上，项目根目录；要往 /www/wwwroot/backups 写回滚文件，需 root）：
 *   /www/server/php/82/bin/php -d memory_limit=512M database/etl/backfill_rule_pack.php dry
 *   /www/server/php/82/bin/php -d memory_limit=512M database/etl/backfill_rule_pack.php run
 *
 * 回滚：run 写 backfill_rule_pack_<ts>.rollback.sql.gz（新插入的行按 id 删除；被更新/清理的行还原原值），
 *      在 /www/wwwroot/backups/new.dzyjzj.com/database/；执行：zcat 文件 | docker exec -i mysql8-new mysql -uroot -p"$P" nshop_tp8_v2
 */

error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);

use think\facade\Db;

require __DIR__ . '/../../vendor/autoload.php';

$app = new \think\App();
$app->initialize();

const BACKUP_DIR = '/www/wwwroot/backups/new.dzyjzj.com/database';
const BATCH      = 500;

$mode = $argv[1] ?? 'dry';
if (!in_array($mode, ['dry', 'run'], true)) {
    fwrite(STDERR, "用法：php backfill_rule_pack.php dry|run\n");
    exit(1);
}

$map     = packRuleMap();
$itemIds = array_values($map['itemByTpl']);
if (!$itemIds) {
    fwrite(STDERR, "没找到任何「包装/方式」规格项，退出\n");
    exit(1);
}
$itemIdSet = array_flip($itemIds);

// 已存在的「包装/方式」行：goods_id => row（用于幂等判断与回滚还原）
// 注意 Db::name() 走查询构造器，select() 出来的是数组（不是模型），别调 toArray()
$existing = [];
foreach (Db::name('goods_rule_selected')->whereIn('item_id', $itemIds)
    ->field('id,goods_id,item_id,val_id,val_name,tpl_id,category_id')->select() as $r) {
    $row = is_object($r) ? $r->toArray() : (array) $r;
    $existing[(int) $row['goods_id']] = $row;
}
printf("现有「包装/方式」勾选行：%d\n", count($existing));

$rollbackFn = null;
if ($mode === 'run') {
    if (!is_dir(BACKUP_DIR)) {
        mkdir(BACKUP_DIR, 0755, true);
    }
    $file = BACKUP_DIR . '/backfill_rule_pack_' . date('Ymd_His') . '.rollback.sql.gz';
    $rollbackFn = gzopen($file, 'wb');
    if (!$rollbackFn) {
        fwrite(STDERR, "打不开回滚文件：{$file}\n");
        exit(1);
    }
    echo "回滚 SQL：{$file}\n";
}

$scanned = 0;
$inserted = 0;
$updated = 0;
$cleared = 0;
$skipped = 0;
$sampled = 0;
$lastId = 0;

function rb($fn, string $sql): void
{
    if ($fn) {
        gzwrite($fn, $sql . "\n");
    }
}

while (true) {
    $rows = Db::name('goods')->where('is_del', 2)->where('id', '>', $lastId)
        ->field('id,cate_id,cate_pid,bzdw')->order('id asc')->limit(BATCH)->select()->toArray();
    if (!$rows) {
        break;
    }
    $lastId = max(array_map('intval', array_column($rows, 'id')));
    $scanned += count($rows);

    foreach ($rows as $g) {
        $gid = (int) $g['id'];
        $target = goodsPackRuleTarget($g);
        $old = $existing[$gid] ?? null;

        if (!$target) {
            // 解析不出目标：清掉历史行（只处理「包装/方式」项上的行）
            if (!$old) {
                $skipped++;
                continue;
            }
            if ($sampled < 3) {
                printf("  [样例-清理] goods %d (bzdw=%s) 删除 val_id=%s\n", $gid, $g['bzdw'], $old['val_id']);
                $sampled++;
            }
            rb($rollbackFn, sprintf(
                "INSERT INTO sp_goods_rule_selected (id,goods_id,item_id,val_id,val_name,tpl_id,category_id) VALUES (%d,%d,%d,%d,%s,%d,%d);",
                $old['id'], $old['goods_id'], $old['item_id'], $old['val_id'],
                Db::connect()->getPdo()->quote($old['val_name']), $old['tpl_id'], $old['category_id']
            ));
            if ($mode === 'run') {
                Db::name('goods_rule_selected')->where('id', $old['id'])->delete();
            }
            $cleared++;
            continue;
        }

        if ($old && (int) $old['item_id'] === $target['item_id'] && (int) $old['val_id'] === $target['val_id']) {
            $skipped++;
            continue;
        }

        if ($old) {
            rb($rollbackFn, sprintf(
                "UPDATE sp_goods_rule_selected SET item_id=%d,val_id=%d,val_name=%s,tpl_id=%d,category_id=%d WHERE id=%d;",
                $old['item_id'], $old['val_id'], Db::connect()->getPdo()->quote($old['val_name']),
                $old['tpl_id'], $old['category_id'], $old['id']
            ));
            if ($mode === 'run') {
                Db::name('goods_rule_selected')->where('id', $old['id'])->update([
                    'item_id' => $target['item_id'], 'val_id' => $target['val_id'],
                    'val_name' => $target['val_name'], 'tpl_id' => $target['tpl_id'],
                    'category_id' => $target['category_id'],
                ]);
            }
            $updated++;
        } else {
            if ($sampled < 3) {
                printf("  [样例-新增] goods %d (bzdw=%s) item=%d val=%d cat=%d\n",
                    $gid, $g['bzdw'], $target['item_id'], $target['val_id'], $target['category_id']);
                $sampled++;
            }
            $newId = 0;
            if ($mode === 'run') {
                $newId = (int) Db::name('goods_rule_selected')->insertGetId([
                    'goods_id' => $gid, 'item_id' => $target['item_id'], 'val_id' => $target['val_id'],
                    'val_name' => $target['val_name'], 'tpl_id' => $target['tpl_id'],
                    'category_id' => $target['category_id'],
                ]);
            }
            rb($rollbackFn, $mode === 'run'
                ? "DELETE FROM sp_goods_rule_selected WHERE id={$newId};"
                : "-- [dry] 将新增 goods {$gid} item {$target['item_id']} val {$target['val_id']}");
            $inserted++;
        }
    }

    if ($scanned % 20000 < BATCH) {
        printf("  已扫描 %d：新增 %d / 更新 %d / 清理 %d / 跳过 %d\n", $scanned, $inserted, $updated, $cleared, $skipped);
    }
}

printf("%s：扫描 %d 行 → 新增 %d / 更新 %d / 清理 %d / 跳过 %d\n",
    $mode === 'run' ? '已执行' : 'dry-run（未写库）', $scanned, $inserted, $updated, $cleared, $skipped);

if ($rollbackFn) {
    gzclose($rollbackFn);
    echo "回滚 SQL 写入完毕\n";
}
