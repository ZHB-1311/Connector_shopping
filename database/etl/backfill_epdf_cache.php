<?php
/**
 * backfill_epdf_cache：把爬虫导入过商品的 sp_goods.epdf 从「原图路径」改成「水印缓存路径」
 *
 * 背景：applyPdfFields 原先让 epdf/ppdf 都写 /storage/product/<SKU>/datasheet.pdf，
 *       与 logoimg（存 /storage/watermark_image_cache/...）口径不一致；epdf 是普通用户出口，
 *       一漏调 mapUrl() 就会把无水印原图暴露出去。代码已改为 epdf 写缓存地址，老数据用本脚本回填。
 *
 * 范围：只动「两个爬虫导入批次 tasks.jsonl 里出现过的 SKU」，不做全库 13.8 万行（另议）。
 * 用法：
 *   php backfill_epdf_cache.php dry     只统计：命中多少行、样例、将改成什么（不写库）
 *   php backfill_epdf_cache.php run     执行：先写行级回滚 SQL 再改库，分批事务提交
 *   php backfill_epdf_cache.php verify  复查：命中数应为 0（幂等校验）
 *
 * 安全：dry 命中集的 id 先落盘；run 时逐批「先写回滚、再改库」，中途崩溃已改的行也能还原。
 */

// 只读命令行参数：dry / run / verify（默认 dry，绝不允许裸跑就改库）
$mode = $argv[1] ?? 'dry';
if (!in_array($mode, ['dry', 'run', 'verify'], true)) {
    fwrite(STDERR, "用法: php backfill_epdf_cache.php dry|run|verify\n");
    exit(2);
}

require __DIR__ . '/../../vendor/autoload.php';
$app = new \think\App();
$app->initialize();

use think\facade\Db;

const BATCHES = ['20261109_100806_801', '20261109_101829_270'];   // 本次要回填的两个导入批次
const CHUNK = 200;                                                 // 每批事务改多少行
const ROLLBACK_DIR = '/www/wwwroot/backups/new.dzyjzj.com/database/'; // 备份/回滚文件统一目录

$root = rtrim((string) app()->getRootPath(), '/\\');
$stamp = date('Ymd_His');

/**
 * collectSkus：从两个批次的 tasks.jsonl 收齐 SKU 列表（去重）
 */
function collectSkus(string $root): array
{
    $skus = [];
    foreach (BATCHES as $b) {
        $file = $root . '/runtime/crawler_import/' . $b . '/tasks.jsonl';
        if (!is_file($file)) {
            fwrite(STDERR, "跳过缺失批次: {$b}\n");
            continue;
        }
        foreach (preg_split('/\r?\n/', (string) file_get_contents($file)) as $ln) {
            $ln = trim($ln);
            if ($ln === '') {
                continue;
            }
            $t = json_decode($ln, true);
            if (is_array($t) && ($t['type'] ?? '') === 'pdf' && !empty($t['sku'])) {
                $skus[(string) $t['sku']] = true;
            }
        }
    }
    return array_keys($skus);
}

/**
 * findRows：查「SKU 在范围内 且 epdf 仍是原图路径」的商品行
 */
function findRows(array $skus, int $limit = 0): array
{
    $q = Db::name('goods')
        ->field('id,sku,epdf')
        ->whereIn('sku', $skus)
        ->whereLike('epdf', '/storage/product/%')
        ->order('id', 'asc');
    if ($limit > 0) {
        $q->limit($limit);
    }
    return $q->select()->toArray();
}

$skus = collectSkus($root);
printf("批次 SKU 合计（PDF 任务）: %d 个\n", count($skus));
if (!$skus) {
    exit(1);
}

// ---------------- dry：只统计 ----------------
if ($mode === 'dry') {
    $rows = findRows($skus);
    printf("命中（epdf 仍是原图路径）: %d 行\n", count($rows));
    $i = 0;
    foreach ($rows as $r) {
        $new = \app\common\service\WatermarkService::cacheUrlFor((string) $r['epdf']);
        if ($new === '') {
            continue;
        }
        if ($i < 5) {
            printf("  样例 id=%d sku=%s\n    旧: %s\n    新: %s\n", $r['id'], $r['sku'], $r['epdf'], $new);
            $i++;
        }
    }
    $ids = array_column($rows, 'id');
    if ($ids) {
        $plan = ROLLBACK_DIR . 'epdf_cache_dry_plan_' . $stamp . '.txt';
        @file_put_contents($plan, implode("\n", $ids) . "\n");
        printf("命中 id 清单已落盘: %s（共 %d 个）\n", $plan, count($ids));
    }
    exit(0);
}

// ---------------- verify：复查幂等 ----------------
if ($mode === 'verify') {
    $left = count(findRows($skus));
    printf("复查：仍为原图路径的行数 = %d（0 表示全部回填完成）\n", $left);
    exit($left === 0 ? 0 : 1);
}

// ---------------- run：先写回滚，再改库 ----------------
$rows = findRows($skus);
printf("待回填: %d 行\n", count($rows));
if (!$rows) {
    echo "无需回填（可能已跑过）\n";
    exit(0);
}

@mkdir(ROLLBACK_DIR, 0755, true);
$rollbackFile = ROLLBACK_DIR . 'epdf_cache_rollback_' . $stamp . '.sql';
// ⚠ 回滚文件边跑边写（先写回滚再改库），中途崩溃已改的行也能逐行还原
$rb = fopen($rollbackFile, 'w');
fwrite($rb, "-- epdf 回填回滚 SQL（逐行还原为原图路径）\n-- 生成时间: " . date('Y-m-d H:i:s') . "\n");
fwrite($rb, "-- 用法: 先在 mysql8-new 里执行本文件，再清 runtime/cache/*\n");

$done = 0;
$skipped = 0;
foreach (array_chunk($rows, CHUNK) as $chunk) {
    $pairs = [];
    foreach ($chunk as $r) {
        $new = \app\common\service\WatermarkService::cacheUrlFor((string) $r['epdf']);
        if ($new === '' || $new === $r['epdf']) {
            $skipped++;      // 不可水印（非 storage 路径等）→ 不动，保证幂等
            continue;
        }
        $pairs[$r['id']] = ['old' => (string) $r['epdf'], 'new' => $new];
    }
    if (!$pairs) {
        continue;
    }
    // ① 先写这一批的回滚语句并落盘
    foreach ($pairs as $id => $p) {
        fwrite($rb, sprintf("UPDATE sp_goods SET epdf='%s' WHERE id=%d;\n", str_replace("'", "''", $p['old']), $id));
    }
    fflush($rb);
    // ② 再开事务改库
    Db::startTrans();
    try {
        foreach ($pairs as $id => $p) {
            Db::name('goods')->where('id', $id)->update(['epdf' => $p['new']]);
        }
        Db::commit();
        $done += count($pairs);
        printf("  已提交 %d 行（累计 %d）\n", count($pairs), $done);
    } catch (\Throwable $e) {
        Db::rollback();
        fclose($rb);
        fwrite(STDERR, "改库失败已回滚: " . $e->getMessage() . "\n回滚文件: {$rollbackFile}\n");
        exit(1);
    }
}
fclose($rb);
printf("完成：回填 %d 行，跳过 %d 行\n回滚文件: %s\n", $done, $skipped, $rollbackFile);
printf("下一步：php backfill_epdf_cache.php verify 应为 0；再清 runtime/cache/* 并 kill -USR2 php-fpm 8.2\n");
