<?php
/**
 * 一次性：给缺「品牌归属地」规格项的模板补上该项 + 3 个选项值。
 *
 * 为什么：`sp_goods.shudi`（后台「品牌属地」下拉）是这个维度的真源，而规格模板里只有立创筛选面重建时
 * 建的 91 个模板带「品牌归属地」项 —— 但 shudi 有值的 4,413 件商品里绝大部分挂在**老分类树**的模板上
 * （TYPE C 母座 / USB A TYPE / RJ45 …，共 117 个模板没有这一项），于是前台这些分类里连这张卡都不出现。
 * 补上项之后，backfill_rule_shudi.php 才能把商品挂上去；保存商品时 syncGoodsBrandOriginRule() 自动同步。
 *
 * 口径：只给「有 shudi>0 商品、且当前没有该项」的模板补；sort_order 用 1000 排在既有项之后（同华秋追加项惯例），
 * 选项顺序与立创模板一致（国产品牌 / 进口品牌 / 台产品牌）。
 *
 * 幂等：已存在同模板同标题的项会跳过。
 *
 * 用法（服务器上、项目根目录）：
 *   /www/server/php/82/bin/php -d memory_limit=512M database/etl/add_brand_origin_item.php dry
 *   /www/server/php/82/bin/php -d memory_limit=512M database/etl/add_brand_origin_item.php run
 *
 * 回滚：run 写 add_brand_origin_item_<ts>.rollback.sql.gz（按 id 删除插入的 option / item），
 *      在 /www/wwwroot/backups/new.dzyjzj.com/database/；执行：
 *      zcat 文件 | docker exec -i mysql8-new mysql -uroot -p"$P" nshop_tp8_v2
 */

error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);

use think\facade\Db;

require __DIR__ . '/../../vendor/autoload.php';

$app = new \think\App();
$app->initialize();

const BACKUP_DIR = '/www/wwwroot/backups/new.dzyjzj.com/database';
const ITEM_TITLE = '品牌归属地';
const ITEM_SORT  = 1000;
const OPTIONS    = ['国产品牌', '进口品牌', '台产品牌'];

$mode = $argv[1] ?? 'dry';
if (!in_array($mode, ['dry', 'run'], true)) {
    fwrite(STDERR, "用法：php add_brand_origin_item.php dry|run\n");
    exit(1);
}

// 有 shudi>0 商品、且没有该项的模板
$tplIds = Db::query(
    "SELECT DISTINCT t.id FROM sp_goods_rule_tpl t
     JOIN sp_goods g ON g.is_del = 2 AND g.shudi IN (1,2,3) AND t.cid IN (g.cate_id, g.cate_pid)
     WHERE NOT EXISTS (SELECT 1 FROM sp_goods_rule_item i WHERE i.rule_tpl_id = t.id AND i.title = ?)
     ORDER BY t.id", [ITEM_TITLE]
);
$tplIds = array_map(function ($r) {
    return (int) (is_object($r) ? $r->id : $r['id']);
}, $tplIds);
printf("待补「%s」项的模板：%d 个\n", ITEM_TITLE, count($tplIds));
if (!$tplIds) {
    exit(0);
}

$rollbackFn = null;
if ($mode === 'run') {
    if (!is_dir(BACKUP_DIR)) {
        mkdir(BACKUP_DIR, 0755, true);
    }
    $file = BACKUP_DIR . '/add_brand_origin_item_' . date('Ymd_His') . '.rollback.sql.gz';
    $rollbackFn = gzopen($file, 'wb');
    if (!$rollbackFn) {
        fwrite(STDERR, "打不开回滚文件：{$file}\n");
        exit(1);
    }
    echo "回滚 SQL：{$file}\n";
}

$itemIds = [];
$optIds  = [];
$now = date('Y-m-d H:i:s');

foreach ($tplIds as $tplId) {
    if ($mode === 'run') {
        $itemId = (int) Db::name('goods_rule_item')->insertGetId([
            'rule_tpl_id' => $tplId, 'seller_id' => 0, 'title' => ITEM_TITLE,
            'sort_order' => ITEM_SORT, 'created_at' => $now, 'updated_at' => $now,
        ]);
        $itemIds[] = $itemId;
        foreach (OPTIONS as $i => $val) {
            $optIds[] = (int) Db::name('goods_rule_option')->insertGetId([
                'rule_item_id' => $itemId, 'rule_tpl_id' => $tplId, 'seller_id' => 0,
                'value' => $val, 'sort_order' => $i + 1, 'created_at' => $now, 'updated_at' => $now,
            ]);
        }
    } else {
        $itemIds[] = 0;
    }
}

if ($rollbackFn) {
    if ($optIds) {
        gzwrite($rollbackFn, 'DELETE FROM sp_goods_rule_option WHERE id IN (' . implode(',', $optIds) . ");\n");
    }
    if ($itemIds) {
        gzwrite($rollbackFn, 'DELETE FROM sp_goods_rule_item WHERE id IN (' . implode(',', $itemIds) . ");\n");
    }
    gzclose($rollbackFn);
    echo "回滚 SQL 写入完毕\n";
}

printf("%s：模板 %d 个 → 新增规格项 %d 个 / 规格值 %d 个\n",
    $mode === 'run' ? '已执行' : 'dry-run（未写库）', count($tplIds),
    $mode === 'run' ? count($itemIds) : 0, $mode === 'run' ? count($optIds) : 0);
