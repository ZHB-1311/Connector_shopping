<?php
/**
 * 一次性：把 sp_goods.attrs 补成「规格派生 + 附加参数」的物化投影。
 *
 * 背景：规格（sp_goods_rule_selected）是商品参数的唯一真源，attrs 只是它的投影：
 *   前台详情/列表/H5 由 app/common.php::goodsAttrRows() 实时派生，所以「页面」一直是对的；
 *   但 attrs 这一列过去只在保存时写「附加参数」，于是后台新加规格后 attrs 与页面不一致。
 *   保存链路已改为写穿（app/{admin,merchant}/service/GoodsService.php::dealOther），
 *   本脚本只补历史欠账。
 *
 * 只处理「attrs 为空」或「attrs 缺了至少一个规格项名」的商品：
 *   全库有规格勾选的商品 120,708 个，其中 attrs 为空 4,356 个、部分缺 3 个（含 303254）。
 *   其余 116,349 个的 attrs 本来就覆盖了规格项名（当年导入写进去的），不动它们，
 *   避免无谓地重写十几万行（页面显示也不会变，读取按规格项名去重）。
 *
 * 幂等：跑完这些商品的 attrs 已覆盖全部规格项名，再跑选不出行。
 *
 * 用法（服务器上，项目根目录）：
 *   /www/server/php/82/bin/php database/etl/backfill_attrs_from_rules.php dry
 *   /www/server/php/82/bin/php database/etl/backfill_attrs_from_rules.php run
 *
 * 回滚：run 写 backfill_attrs_from_rules_<ts>.rollback.sql（逐行把 attrs 还原为原值，含 NULL），
 *      文件在 /www/wwwroot/backups/new.dzyjzj.com/database/；执行它即可回滚。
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
    fwrite(STDERR, "用法：php backfill_attrs_from_rules.php dry|run\n");
    exit(1);
}

/** 目标商品：有规格勾选，且 attrs 为空 或 缺了至少一个规格项名 */
function target_ids(): array
{
    $rows = Db::query(
        "SELECT s.goods_id
           FROM sp_goods_rule_selected s
           JOIN sp_goods_rule_item i ON i.id = s.item_id
           JOIN sp_goods g ON g.id = s.goods_id
          WHERE g.attrs IS NULL OR g.attrs = '' OR g.attrs = '[]'
             OR LOCATE(CONCAT('\"', i.title, '\"'), g.attrs) = 0
          GROUP BY s.goods_id"
    );
    return array_map('intval', array_column($rows, 'goods_id'));
}

$ids = target_ids();
printf("目标商品：%d 个（attrs 为空或缺规格项名）\n", count($ids));

if (!$ids) {
    echo "没有需要处理的行。\n";
    exit(0);
}

$rollback = [];
$changed  = 0;
$sampled  = 0;

foreach (array_chunk($ids, BATCH) as $chunk) {
    // 投影：规格派生行（按规格项 sort_order 排序，同项多值用「、」）+ attrs 里规格项没覆盖到的额外行
    $projected = goodsAttrRows($chunk);
    $before    = Db::name('goods')->whereIn('id', $chunk)->column('attrs', 'id');

    foreach ($chunk as $gid) {
        $old = $before[$gid] ?? null;
        $new = $projected[$gid] ?? [];
        $newJson = $new ? json_encode($new, JSON_UNESCAPED_UNICODE) : null;

        if (($old ?? '') === ($newJson ?? '')) {
            continue;
        }

        if ($sampled < 5) {
            $sampled++;
            printf("  [样例] goods %d\n    旧: %s\n    新: %s\n", $gid, $old ?? 'NULL', $newJson ?? 'NULL');
        }

        $rollback[] = sprintf(
            'UPDATE sp_goods SET attrs = %s WHERE id = %d;',
            $old === null ? 'NULL' : Db::connect()->getPdo()->quote($old),
            $gid
        );
        $changed++;

        if ($mode === 'run') {
            Db::name('goods')->where('id', $gid)->update(['attrs' => $newJson]);
        }
    }
}

printf("%s：应更新 %d 行\n", $mode === 'run' ? '已更新' : 'dry-run（未写库）', $changed);

if ($mode === 'run' && $rollback) {
    if (!is_dir(BACKUP_DIR)) {
        mkdir(BACKUP_DIR, 0755, true);
    }
    $file = BACKUP_DIR . '/backfill_attrs_from_rules_' . date('Ymd_His') . '.rollback.sql';
    file_put_contents($file, implode("\n", $rollback) . "\n");
    echo "回滚 SQL：{$file}\n";
}
