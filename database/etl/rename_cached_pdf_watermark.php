<?php
/**
 * 一次性：把水印缓存里的 PDF 改成 <name>_watermark.pdf 命名。
 *
 * 背景：WatermarkService 现在给缓存 PDF 加 _watermark 后缀，与源目录里的原 PDF 区分开
 * （product/303254/datasheet.pdf 的原 PDF ↔ watermark_image_cache/product/303254/datasheet_watermark.pdf）。
 * 缓存里已有的 PDF 直接改名即可继续命中，不必重新合成（其中 volume 较大的已是 gs 补做过的水印版）。
 * 图片缓存命名不变（仍与原图同名）。
 *
 * 用法（服务器上）：
 *   php database/etl/rename_cached_pdf_watermark.php dry
 *   php database/etl/rename_cached_pdf_watermark.php run
 */

error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);

const CACHE = '/www/wwwroot/new.dzyjzj.com/public/storage/watermark_image_cache';

$mode = $argv[1] ?? 'dry';
if (!in_array($mode, ['dry', 'run'], true)) {
    fwrite(STDERR, "用法：php rename_cached_pdf_watermark.php dry|run\n");
    exit(1);
}
if (!is_dir(CACHE)) {
    fwrite(STDERR, "缓存目录不存在：" . CACHE . "\n");
    exit(1);
}

$rename = [];   // [from, to]
$exists = 0;    // 已经是新命名的
$conflict = []; // 目标已存在

$it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator(CACHE, FilesystemIterator::SKIP_DOTS));
foreach ($it as $f) {
    if (!$f->isFile()) continue;
    $path = str_replace('\\', '/', $f->getPathname());
    $ext  = strtolower(pathinfo($path, PATHINFO_EXTENSION));
    if ($ext !== 'pdf') continue;

    $base = pathinfo($path, PATHINFO_FILENAME);
    if (substr($base, -10) === '_watermark') { $exists++; continue; }

    $to = dirname($path) . '/' . $base . '_watermark.pdf';
    if (file_exists($to)) { $conflict[] = $path; continue; }
    $rename[] = [$path, $to];
}

echo "缓存 PDF：待改名 " . count($rename) . "，已是新命名 {$exists}，目标同名冲突 " . count($conflict) . "\n";
foreach (array_slice($rename, 0, 10) as $x) echo "  " . str_replace(CACHE . '/', '', $x[0]) . " -> " . basename($x[1]) . "\n";
foreach (array_slice($conflict, 0, 10) as $c) echo "  CONFLICT {$c}\n";

if ($mode === 'dry') {
    echo "\n(干跑结束，未改动任何文件)\n";
    exit(0);
}

$ok = 0; $fail = 0;
foreach ($rename as [$from, $to]) {
    if (@rename($from, $to)) $ok++;
    else { $fail++; echo "  FAIL {$from}\n"; }
}
echo "完成：改名 {$ok}，失败 {$fail}\n";
