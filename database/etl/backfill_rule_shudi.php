<?php
/**
 * 一次性：把「品牌归属地」镜像进 sp_goods_rule_selected（值取商品字段 shudi / 后台「品牌属地」下拉）。
 *
 * 为什么：分类页面板只统计「该商品分类模板链上的」规格项（CateService::ruleOptionCounts / matchAttr 只认
 * sp_goods_rule_selected），而规格模板里的「品牌归属地」项**全站 0 个商品勾过**——品牌归属地的真实数据都在
 * sp_goods.shudi 里（1=国际 / 2=中国大陆 / 3=中国台湾），于是那一栏在筛选面上恒为 0 → 全灰、点不了。
 * 这里把 shudi 映射成对应模板的「品牌归属地」项 + 同名选项值，插一行规格勾选（镜像，shudi 仍是真源）。
 * 商品保存时由 app/common.php::syncGoodsBrandOriginRule() 保持同步；本脚本只补历史欠账。
 *
 * 口径：只做能对上的项/值。规格模板里没有「品牌归属地」项（当前只有立创筛选面重建时建的 91 个模板有）、
 * 或该项没有对应值的选项、或 shudi = 0（未设置）时，该商品不插（这一维度筛不出来，其他维度不受影响）。
 *
 * 幂等：已存在同 item 同 val 的行会跳过；解析不出目标的商品会清掉历史行。
 *
 * 用法（服务器上、项目根目录；要往 /www/wwwroot/backups 写回滚文件，需 root）：
 *   /www/server/php/82/bin/php -d memory_limit=512M database/etl/backfill_rule_shudi.php dry
 *   /www/server/php/82/bin/php -d memory_limit=512M database/etl/backfill_rule_shudi.php run
 *
 * 回滚：run 写 backfill_rule_shudi_<ts>.rollback.sql.gz（新插入的行按 id 删除；被更新的行还原原值），
 *      在 /www/wwwroot/backups/new.dzyjzj.com/database/；执行：
 *      zcat 文件 | docker exec -i mysql8-new mysql -uroot -p"$P" nshop_tp8_v2
 * 跑完记得 bump 分类缓存（只改 sp_goods_rule_selected 不会让它失效）：
 *   su -s /bin/bash www -c '/www/server/php/82/bin/php -r "require \"vendor/autoload.php\"; \$a=new think\App(); \$a->initialize(); bumpCateCache();"'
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
    fwrite(STDERR, "用法：php backfill_rule_shudi.php dry|run\n");
    exit(1);
}

$map     = brandOriginRuleMap();
$itemIds = array_values($map['itemByTpl']);
if (!$itemIds) {
    fwrite(STDERR, "没找到任何「品牌归属地」规格项，退出\n");
    exit(1);
}

// 已存在的「品牌归属地」行：goods_id => row（幂等判断 + 回滚还原）
$existing = [];
foreach (Db::name('goods_rule_selected')->whereIn('item_id', $itemIds)
    ->field('id,goods_id,item_id,val_id,val_name,tpl_id,category_id')->select() as $r) {
    $row = is_object($r) ? $r->toArray() : (array) $r;
    $existing[(int) $row['goods_id']] = $row;
}
printf("「品牌归属地」规格项：%d 个模板；现有勾选行：%d\n", count($itemIds), count($existing));

$rollbackFn = null;
if ($mode === 'run') {
    if (!is_dir(BACKUP_DIR)) {
        mkdir(BACKUP_DIR, 0755, true);
    }
    $file = BACKUP_DIR . '/backfill_rule_shudi_' . date('Ymd_His') . '.rollback.sql.gz';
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

// 只扫 shudi 有值的商品（全库仅 4,413 行有值），不必全表过一遍
while (true) {
    $rows = Db::name('goods')->where('is_del', 2)->where('shudi', 'in', [1, 2, 3])->where('id', '>', $lastId)
        ->field('id,cate_id,cate_pid,shudi')->order('id asc')->limit(BATCH)->select()->toArray();
    if (!$rows) {
        break;
    }
    $lastId = max(array_map('intval', array_column($rows, 'id')));
    $scanned += count($rows);

    foreach ($rows as $g) {
        $gid    = (int) $g['id'];
        $target = goodsBrandOriginTarget($g);
        $old    = $existing[$gid] ?? null;

        if (!$target) {
            $skipped++;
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
            if ($sampled < 5) {
                printf("  [样例-新增] goods %d (shudi=%d → %s) item=%d val=%d cat=%d\n",
                    $gid, $g['shudi'], $target['val_name'], $target['item_id'], $target['val_id'], $target['category_id']);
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
}

printf("%s：扫描 %d 行（shudi 有值） → 新增 %d / 更新 %d / 跳过 %d\n",
    $mode === 'run' ? '已执行' : 'dry-run（未写库）', $scanned, $inserted, $updated, $skipped);

if ($rollbackFn) {
    gzclose($rollbackFn);
    echo "回滚 SQL 写入完毕\n";
}
