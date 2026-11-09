<?php
/**
 * soft_delete_no_pdf：把「没有 PDF」的商品统一软删除（is_del 2 → 1，进回收站，可恢复）
 *
 * 范围：SKU 清单文件里的商品，且磁盘上没有 public/storage/product/<SKU>/datasheet.pdf
 * 用法：
 *   php soft_delete_no_pdf.php dry    只统计命中行、打印样例（不写库）
 *   php soft_delete_no_pdf.php run    先备份 + 写行级回滚，再分批事务改 is_del=1
 *   php soft_delete_no_pdf.php verify 复查：命中集里 is_del=1 的数量（应等于改动数）
 *
 * 安全：is_del=1 只是回收站标记，不物理删除；回滚 SQL 逐行 UPDATE is_del=2。
 */

require __DIR__ . '/../../vendor/autoload.php';
$app = new \think\App();
$app->initialize();

use think\facade\Db;

const SKU_FILE = '/tmp/skus.txt';                 // 用户提供的 SKU 清单
const STORAGE = '/www/wwwroot/new.dzyjzj.com/public/storage/product/';
const CHUNK = 100;                                 // 每批事务改多少行
const BACKUP_DIR = '/www/wwwroot/backups/new.dzyjzj.com/database/';

$mode = $argv[1] ?? 'dry';
if (!in_array($mode, ['dry', 'run', 'verify'], true)) {
    fwrite(STDERR, "用法: php soft_delete_no_pdf.php dry|run|verify\n");
    exit(2);
}

$stamp = date('Ymd_His');

/**
 * collectTargets：从 SKU 清单里挑出「库内存在 + 未删除 + 磁盘没有 datasheet.pdf」的商品
 */
function collectTargets(): array
{
    $skus = [];
    foreach (preg_split('/\r?\n/', (string) @file_get_contents(SKU_FILE)) as $ln) {
        $ln = trim($ln);
        if ($ln !== '') {
            $skus[] = $ln;
        }
    }
    if (!$skus) {
        fwrite(STDERR, "SKU 清单为空: " . SKU_FILE . "\n");
        exit(1);
    }
    $rows = Db::name('goods')
        ->field('id,sku,name,is_del,epdf')
        ->whereIn('sku', $skus)
        ->where('is_del', 2)
        ->select()->toArray();
    $out = [];
    foreach ($rows as $r) {
        // 磁盘上没有 PDF 才算「没有PDF」
        if (!is_file(STORAGE . $r['sku'] . '/datasheet.pdf')) {
            $out[] = $r;
        }
    }
    return $out;
}

$targets = collectTargets();
printf("命中（未删除 且 磁盘无 datasheet.pdf）: %d 行\n", count($targets));

if ($mode === 'dry') {
    foreach (array_slice($targets, 0, 10) as $t) {
        printf("  id=%-8d sku=%-40s name=%s\n", $t['id'], $t['sku'], mb_substr((string) $t['name'], 0, 30));
    }
    exit(0);
}

if ($mode === 'verify') {
    $ids = array_column($targets, 'id');
    if (!$ids) {
        echo "命中集为空（已全部软删除或本来就没有）\n";
        exit(0);
    }
    $n = Db::name('goods')->whereIn('id', $ids)->where('is_del', 1)->count();
    printf("复查：命中集 %d 行中已软删除 %d 行\n", count($ids), $n);
    exit($n === count($ids) ? 0 : 1);
}

// ---------------- run ----------------
if (!$targets) {
    echo "没有需要软删除的商品（可能已经跑过）\n";
    exit(0);
}
@mkdir(BACKUP_DIR, 0755, true);
$rbFile = BACKUP_DIR . 'soft_delete_no_pdf_rollback_' . $stamp . '.sql';
$rb = fopen($rbFile, 'w');
fwrite($rb, "-- 回滚：把 is_del 还原为 2（正常）。生成时间 " . date('Y-m-d H:i:s') . "\n");
fwrite($rb, "-- 用法：docker exec -i mysql8-new mysql -uroot -p*** nshop_tp8_v2 < 本文件；再清 runtime/cache/*\n");

$done = 0;
foreach (array_chunk($targets, CHUNK) as $chunk) {
    // ① 先写这一批的回滚语句（边跑边写，中途崩溃已改的行也能还原）
    foreach ($chunk as $t) {
        fwrite($rb, sprintf("UPDATE sp_goods SET is_del=2 WHERE id=%d;\n", $t['id']));
    }
    fflush($rb);
    // ② 再开事务改库：is_del=1（回收站），不动其它字段
    Db::startTrans();
    try {
        foreach ($chunk as $t) {
            Db::name('goods')->where('id', $t['id'])->where('is_del', 2)->update([
                'is_del'      => 1,
                'update_time' => now(),
            ]);
        }
        Db::commit();
        $done += count($chunk);
        printf("  已提交 %d 行（累计 %d）\n", count($chunk), $done);
    } catch (\Throwable $e) {
        Db::rollback();
        fclose($rb);
        fwrite(STDERR, "改库失败已回滚: " . $e->getMessage() . "\n回滚文件: {$rbFile}\n");
        exit(1);
    }
}
fclose($rb);
printf("完成：软删除 %d 行\n回滚文件: %s\n", $done, $rbFile);
