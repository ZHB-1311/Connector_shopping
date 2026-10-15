<?php
/**
 * 一次性：给「品牌」规格值（sp_goods_rule_option.seller_id）回填绑定供应商。
 *
 * 背景：分类页的「品牌」筛选维度不再是 sp_goods_brands 聚合，而是**后台「商品规格」页该分类模板里的
 * 品牌规格项**（模板里那份品牌名录，值是 FOXCONN(富士康) 这种）。每个品牌规格值在
 * sp_goods_rule_option.seller_id 上绑一个供应商，筛选时按 goods.seller_id 命中商品
 * （CateService::proFilter 里 is_brand 分支 + WebCate::goods 的 seller_id 多值）。
 *
 * 口径（用户确认，「( 前缀」归一这一档）：
 *   1. 先在 sp_seller 里按「全名」匹配（归一：去空格、转小写、全角括号转半角）；
 *   2. 没命中则按「第一个 '(' 之前的部分」匹配（FOXCONN ↔ FOXCONN(富士康)、LX ↔ LX(连欣科技)）；
 *   3. 命中多家供应商（歧义）或一家都没命中 → 不写，输出清单让运营人工处理（脚本不猜、不合并）。
 *   4. 已经有人工绑定的（seller_id > 0）一律保留，不覆盖。
 * 注：TE Connectivity/DEUTSCH（供应商）与 TE Connectivity(泰科电子)（品牌名）是两条不同的记录，
 *     归一后仍不同，不会被误并到一条上。
 *
 * 幂等：跑第二遍时 dry 选不出要改的行。
 *
 * 用法（服务器上、项目根目录；要往 /www/wwwroot/backups 写回滚与清单，需 root）：
 *   /www/server/php/82/bin/php -d memory_limit=512M database/etl/backfill_option_seller.php dry
 *   /www/server/php/82/bin/php -d memory_limit=512M database/etl/backfill_option_seller.php run
 *   /www/server/php/82/bin/php -d memory_limit=512M database/etl/backfill_option_seller.php bump   # 只清分类面板缓存（以 www 跑）
 *
 * 回滚：run 会写 backfill_option_seller_<ts>.rollback.sql.gz（逐行的 UPDATE ... SET seller_id=旧值），
 *      与两份清单 unmatched_<ts>.txt / ambiguous_<ts>.txt，都在 /www/wwwroot/backups/new.dzyjzj.com/database/。
 *      回滚执行：zcat 该 rollback.sql.gz | docker exec -i mysql8-new mysql -uroot -p"$P" nshop_tp8_v2
 *      回滚后同样要跑一次 bump（或清 runtime/cache/*）。
 */

error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);

use think\facade\Db;

require __DIR__ . '/../../vendor/autoload.php';

$app = new \think\App();
$app->initialize();

const BACKUP_DIR = '/www/wwwroot/backups/new.dzyjzj.com/database';

$mode = $argv[1] ?? 'dry';
if (!in_array($mode, ['dry', 'run', 'bump'], true)) {
    fwrite(STDERR, "用法：php backfill_option_seller.php dry|run|bump\n");
    exit(1);
}

if ($mode === 'bump') {
    bumpCateCache();
    echo "已 bumpCateCache()\n";
    exit(0);
}

/** 归一：去首尾与中间空白、全角括号转半角、转小写 */
function normText($s): string
{
    $s = trim((string) $s);
    $s = str_replace(['（', '）', '　'], ['(', ')', ''], $s);
    $s = preg_replace('/\s+/u', '', $s);
    return mb_strtolower($s, 'UTF-8');
}

/** 「( 之前」的部分（没有括号就是整串） */
function prefixOf($s): string
{
    $n = normText($s);
    $p = mb_strpos($n, '(');
    return $p === false ? $n : mb_substr($n, 0, $p);
}

// 1) 供应商索引
$exactMap = [];   // 全名归一 => [seller_id,...]
$prefixMap = [];  // 前缀归一 => [seller_id,...]
foreach (Db::name('seller')->field('id,name')->select() as $r) {
    $id = (int) $r['id'];
    $name = (string) $r['name'];
    if ($name === '') {
        continue;
    }
    $exactMap[normText($name)][] = $id;
    $prefixMap[prefixOf($name)][] = $id;
}
printf("供应商 %d 家（全名键 %d / 前缀键 %d）\n", count($exactMap) + 0, count($exactMap), count($prefixMap));

// 2) 待处理的「品牌」规格值（含当前绑定，用于「已人工绑定则保留」与回滚）
$itemIds = Db::name('goods_rule_item')->where('title', '品牌')->column('id');
if (!$itemIds) {
    fwrite(STDERR, "没找到任何「品牌」规格项，退出\n");
    exit(1);
}
$options = Db::name('goods_rule_option')->whereIn('rule_item_id', $itemIds)
    ->field('id,rule_item_id,rule_tpl_id,value,seller_id')->order('id asc')->select()->toArray();
printf("品牌规格值 %d 条（涉及 %d 个规格项）\n", count($options), count($itemIds));

$plan = [];        // [option_id, seller_id, value, matched_by, tpl_id]
$unmatched = [];   // [option_id, tpl_id, value]
$ambiguous = [];   // [option_id, tpl_id, value, 候选]
$kept = 0;

foreach ($options as $o) {
    $oid = (int) $o['id'];
    $val = (string) $o['value'];
    $cur = (int) ($o['seller_id'] ?? 0);
    if ($cur > 0) {
        $kept++;    // 人工绑定的保留
        continue;
    }
    $exact = $exactMap[normText($val)] ?? [];
    $by = 'exact';
    $cands = $exact;
    if (!$cands) {
        $cands = $prefixMap[prefixOf($val)] ?? [];
        $by = 'prefix';
    }
    if (!$cands) {
        $unmatched[] = [$oid, (int) $o['rule_tpl_id'], $val];
        continue;
    }
    $cands = array_values(array_unique($cands));
    if (count($cands) > 1) {
        $ambiguous[] = [$oid, (int) $o['rule_tpl_id'], $val, $cands];
        continue;
    }
    $plan[] = [$oid, (int) $cands[0], $val, $by, (int) $o['rule_tpl_id'], $cur];
}

printf("待绑定 %d 条｜未匹配 %d 条｜歧义（多家供应商）%d 条｜已人工绑定保留 %d 条\n",
    count($plan), count($unmatched), count($ambiguous), $kept);

if ($mode === 'dry') {
    foreach (array_slice($plan, 0, 15) as $p) {
        printf("  [%s] %s → seller#%d（值 id %d）\n", $p[3], $p[2], $p[1], $p[0]);
    }
    if (count($plan) > 15) {
        echo "  …（其余略）\n";
    }
    echo "dry 模式，未写库。\n";
    exit(0);
}

// 3) run：写回滚 + 清单 + 执行更新
if (!is_dir(BACKUP_DIR)) {
    mkdir(BACKUP_DIR, 0755, true);
}
$ts = date('Ymd_His');
$rbFile = BACKUP_DIR . '/backfill_option_seller_' . $ts . '.rollback.sql.gz';
$rb = gzopen($rbFile, 'wb');
if (!$rb) {
    fwrite(STDERR, "打不开回滚文件：{$rbFile}\n");
    exit(1);
}
gzwrite($rb, "-- 回滚：把品牌规格值的 seller_id 还原成回填前的值\n");

$done = 0;
foreach ($plan as $p) {
    [$oid, $sid, , , , $before] = $p;
    // 先记回滚（改前的值），再改库；中途崩了已改的行也有还原语句
    gzwrite($rb, "UPDATE sp_goods_rule_option SET seller_id = {$before} WHERE id = {$oid};\n");
    Db::name('goods_rule_option')->where('id', $oid)->update(['seller_id' => $sid]);
    $done++;
}
gzclose($rb);
printf("已更新 %d 行，回滚 SQL：%s\n", $done, $rbFile);

// 人工处理清单
if ($unmatched) {
    $f = BACKUP_DIR . '/backfill_option_seller_unmatched_' . $ts . '.txt';
    $fh = fopen($f, 'w');
    fwrite($fh, "未匹配到供应商的品牌规格值（请运营在后台『商品规格』页手动绑定，或改供应商名）\n");
    foreach ($unmatched as $u) {
        fwrite($fh, sprintf("option_id=%d\ttpl_id=%d\t%s\n", $u[0], $u[1], $u[2]));
    }
    fclose($fh);
    echo "未匹配清单：{$f}\n";
}
if ($ambiguous) {
    $f = BACKUP_DIR . '/backfill_option_seller_ambiguous_' . $ts . '.txt';
    $fh = fopen($f, 'w');
    fwrite($fh, "归一后命中多家供应商（脚本不猜，请人工挑一个绑定）\n");
    foreach ($ambiguous as $a) {
        fwrite($fh, sprintf("option_id=%d\ttpl_id=%d\t%s\t候选 seller_id=%s\n", $a[0], $a[1], $a[2], implode(',', $a[3])));
    }
    fclose($fh);
    echo "歧义清单：{$f}\n";
}

// 4) 分类面板缓存里带着品牌计数，改完必须 bump（以 www 跑，避免 runtime 出现 root 属主文件）
$who = trim((string) shell_exec('id -un 2>/dev/null'));
if ($who === 'root') {
    $php = PHP_BINARY;
    $script = __FILE__;
    $cmd = 'su -s /bin/bash www -c ' . escapeshellarg("{$php} -d memory_limit=512M {$script} bump");
    echo "以 www 身份 bump 分类缓存：{$cmd}\n";
    passthru($cmd);
} else {
    bumpCateCache();
    echo "已 bumpCateCache()\n";
}
echo "完成。\n";
