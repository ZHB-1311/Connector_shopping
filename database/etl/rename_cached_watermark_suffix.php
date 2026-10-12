<?php
/**
 * 一次性：把水印缓存里的文件改成 <name>_watermark.<ext> 命名。
 *
 * 背景：WatermarkService 现在给缓存文件（图片与 PDF）都加 _watermark 后缀，与源目录里的
 * 原文件区分开 —— 原图 /storage/product/303254/img_1.jpg
 *            ↔ 水印缓存 /storage/watermark_image_cache/product/303254/img_1_watermark.jpg。
 * 缓存里已有的文件直接改名即可继续命中，不必重新合成（其中不少已是 gs 补做过的 PDF 水印版）。
 *
 * 用法（服务器上）：
 *   php database/etl/rename_cached_watermark_suffix.php dry
 *   php database/etl/rename_cached_watermark_suffix.php run
 */

error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);

const CACHE = '/www/wwwroot/new.dzyjzj.com/public/storage/watermark_image_cache';

/** 与水印服务允许的类型一致 */
const EXTS = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'pdf'];

const SUFFIX = '_watermark';

$mode = $argv[1] ?? 'dry';
if (!in_array($mode, ['dry', 'run'], true)) {
    fwrite(STDERR, "用法：php rename_cached_watermark_suffix.php dry|run\n");
    exit(1);
}
if (!is_dir(CACHE)) {
    fwrite(STDERR, "缓存目录不存在：" . CACHE . "\n");
    exit(1);
}

$rename = [];   // [from, to]
$exists = 0;    // 已经是新命名的
$skipped = 0;   // 非目标类型（临时文件等）
$conflict = []; // 目标已存在

$it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator(CACHE, FilesystemIterator::SKIP_DOTS));
foreach ($it as $f) {
    if (!$f->isFile()) continue;
    $path   = str_replace('\\', '/', $f->getPathname());
    $extRaw = pathinfo($path, PATHINFO_EXTENSION);   // 保留原大小写（Linux 区分大小写，改大小写会与 mapUrl 生成的地址不符）
    if (!in_array(strtolower($extRaw), EXTS, true)) { $skipped++; continue; }

    $base = pathinfo($path, PATHINFO_FILENAME);
    if (substr($base, -strlen(SUFFIX)) === SUFFIX) { $exists++; continue; }

    $to = dirname($path) . '/' . $base . SUFFIX . '.' . $extRaw;
    if (file_exists($to)) { $conflict[] = $path; continue; }
    $rename[] = [$path, $to];
}

echo "缓存文件：待改名 " . count($rename) . "，已是新命名 {$exists}，非目标类型 {$skipped}，目标同名冲突 " . count($conflict) . "\n";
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
