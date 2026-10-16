<?php
/**
 * 把「华秋并入」造出来的重复规格项「总PIN位数」并进立创的「总PIN数」。
 *
 * 背景：2026-10-13 16:00 的华秋筛选面并入（merge_hq_excel.py）用的是「纯追加」口径，
 * 华秋项名「总PIN位数」与立创项名「总PIN数」被当成两项各建一份，于是分类页筛选面板里
 * 出现两栏：立创那栏有商品（如 HDMI 连接器 19P 有 261 个商品），华秋那栏全站 0 商品恒灰。
 * 而两者其实是同一件事（19Pin == 19P）。
 *
 * 本脚本只处理「同一模板里两项同时存在」的模板（华秋项 0 商品勾选、立创项才是商品数据所在）：
 *   1) 把华秋项下的选项行改挂到立创项下（保留 option.id、value、sort_order，
 *      故它们排在立创各值之后，且不丢华秋独有写法，如 36P/164Pin）；
 *   2) 删除已经空掉的华秋项；
 *   3) 值层面的「19Pin == 19P」由 CateService::ruleClassKey() 归一处理（面板计数与筛选同一类）。
 *
 * 用法（服务器项目根目录下，以 www 身份跑，避免在 runtime/ 留下 root 属主文件）：
 *   /www/server/php/82/bin/php database/etl/filter_rebuild/merge_pin_item.php dry
 *   su -s /bin/bash www -c '/www/server/php/82/bin/php -d memory_limit=512M \
 *        database/etl/filter_rebuild/merge_pin_item.php run'
 *
 * 回滚：脚本边跑边把「每条改动」的还原语句写进 --rollback 指定的文件（先写回滚再改库）；
 *       跑完请把该文件移到 /www/wwwroot/backups/new.dzyjzj.com/database/ 并保留。
 *       整表回滚也可直接还原跑之前 mysqldump 的两张表。
 */

namespace think;

// 允许脚本放在任意位置执行：向上找到项目根的 vendor/autoload.php（think\App 会以它为准推导应用根目录）
$root = __DIR__;
while (!is_file($root . '/vendor/autoload.php') && dirname($root) !== $root) {
    $root = dirname($root);
}
if (!is_file($root . '/vendor/autoload.php')) {
    fwrite(STDERR, "找不到项目根的 vendor/autoload.php —— 请在项目目录内执行本脚本（可临时拷到项目根）\n");
    exit(1);
}
require $root . '/vendor/autoload.php';

$app = new App();
$app->initialize();

use think\facade\Db;

/** 生成一行 INSERT 语句（用于回滚文件里还原被删除的整行） */
function mergeInsertSql(string $table, array $row): string
{
    $cols = array_map(function ($c) {
        return '`' . $c . '`';
    }, array_keys($row));
    $vals = array_map(function ($v) {
        return is_null($v) ? 'NULL' : "'" . addslashes((string) $v) . "'";
    }, array_values($row));
    return "INSERT INTO {$table} (" . implode(',', $cols) . ") VALUES (" . implode(',', $vals) . ");";
}

$mode = $argv[1] ?? 'dry';
$run = ($mode === 'run');
$rollbackFile = $argv[2] ?? (sys_get_temp_dir() . '/merge_pin_item_' . date('Ymd_His') . '.rollback.sql');

// 华秋项（sort_order>=1000 是并入时打的标记）标题 → 立创项标题
$HQ_TITLE = '总PIN位数';
$LC_TITLE = '总PIN数';

$pairs = Db::query(
    "SELECT h.id AS hq_item, l.id AS lc_item, h.rule_tpl_id AS tpl, t.cid, t.name AS tpl_name,
            h.sort_order AS hq_sort, h.title AS hq_title,
            l.sort_order AS lc_sort, l.title AS lc_title
     FROM sp_goods_rule_item h
     JOIN sp_goods_rule_tpl t ON t.id = h.rule_tpl_id
     JOIN sp_goods_rule_item l ON l.rule_tpl_id = h.rule_tpl_id AND l.title = ?
     WHERE h.title = ? AND h.sort_order >= 1000
     ORDER BY t.cid",
    [$LC_TITLE, $HQ_TITLE]
);

echo "模式: {$mode}\n";
echo "命中模板: " . count($pairs) . " 个（同模板内同时存在「{$HQ_TITLE}」与「{$LC_TITLE}」）\n";

$rollbackFp = null;
if ($run) {
    $rollbackFp = fopen($rollbackFile, 'w');
    if (!$rollbackFp) {
        fwrite(STDERR, "无法写回滚文件: {$rollbackFile}\n");
        exit(1);
    }
    fwrite($rollbackFp, "-- 回滚 merge_pin_item.php（华秋「{$HQ_TITLE}」并进立创「{$LC_TITLE}」）\n");
    fwrite($rollbackFp, "-- 用法: docker exec -i mysql8-new mysql -uroot -p'***' nshop_tp8_v2 < 本文件\n\n");
}

$movedTotal = 0;
$deleted = 0;
foreach ($pairs as $p) {
    $hqItem = (int) $p['hq_item'];
    $lcItem = (int) $p['lc_item'];
    $tpl = (int) $p['tpl'];

    $hqRow = Db::name('goods_rule_item')->where('id', $hqItem)->find();
    $opts = Db::name('goods_rule_option')->where('rule_item_id', $hqItem)->column('id');
    $sels = Db::name('goods_rule_selected')->where('item_id', $hqItem)->count();

    printf(
        "  cid=%-6s tpl=%-4s %-28s hq=%d(%d 值, %d 商品) -> lc=%d(%d 值)\n",
        $p['cid'], $tpl, mb_substr((string) $p['tpl_name'], 0, 14, 'UTF-8'),
        $hqItem, count($opts), $sels, $lcItem,
        Db::name('goods_rule_option')->where('rule_item_id', $lcItem)->count()
    );

    if ($sels > 0) {
        // 有商品勾选说明它不是重复项 —— 不动，人工确认
        echo "    ⚠ 跳过：该华秋项有 {$sels} 条商品勾选，需人工确认\n";
        continue;
    }
    if (!$opts) {
        echo "    ⚠ 跳过：华秋项没有选项值\n";
        continue;
    }

    if ($run) {
        Db::startTrans();
        try {
            $moved = 0;
            $dropped = 0;
            foreach ($opts as $oid) {
                $oid = (int) $oid;
                $optRow = Db::name('goods_rule_option')->where('id', $oid)->find();
                if (!$optRow) {
                    continue;
                }
                // 立创项里已有同名值（option 表有 uk_rule_item_value 唯一键）→ 本来就是同一个值，
                // 直接删掉华秋这一份；否则把选项行改挂到立创项下（保留 id/sort_order，排在其后）
                $dup = Db::name('goods_rule_option')
                    ->where('rule_item_id', $lcItem)->where('value', $optRow['value'])->find();
                if ($dup) {
                    $used = Db::name('goods_rule_selected')->where('val_id', $oid)->count();
                    if ($used > 0) {
                        echo "    ⚠ 值「{$optRow['value']}」重复但有 {$used} 条商品勾选，保留华秋那份\n";
                        continue;
                    }
                    Db::name('goods_rule_option')->where('id', $oid)->delete();
                    fwrite($rollbackFp, mergeInsertSql('sp_goods_rule_option', $optRow));
                    $dropped++;
                    continue;
                }
                fwrite($rollbackFp, "UPDATE sp_goods_rule_option SET rule_item_id={$hqItem} WHERE id={$oid};\n");
                Db::name('goods_rule_option')->where('id', $oid)
                    ->update(['rule_item_id' => $lcItem, 'rule_tpl_id' => $tpl]);
                $moved++;
            }
            // 先写回滚，再删华秋项
            fwrite($rollbackFp, mergeInsertSql('sp_goods_rule_item', $hqRow) . "\n");
            Db::name('goods_rule_item')->where('id', $hqItem)->delete();
            Db::commit();

            $movedTotal += $moved;
            $deleted++;
            echo "    ✔ 并入 {$moved} 个值、删除同名重复值 {$dropped} 个，并删除华秋项\n";
        } catch (\Throwable $e) {
            Db::rollback();
            echo "    ✖ 失败：" . $e->getMessage() . "\n";
        }
    }
}

if ($run && $rollbackFp) {
    fclose($rollbackFp);
    echo "\n回滚文件: {$rollbackFile}\n";
    echo "已并入值 {$movedTotal} 个、删除重复项 {$deleted} 个\n";
    // 分类页面板/列表带缓存，批量改数据后必须 bump（否则面板仍按旧数据算）
    bumpCateCache();
    echo "已 bumpCateCache()\n";
} else {
    echo "\n[dry] 未改库。加参数 run 执行。\n";
}
