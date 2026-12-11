<?php
/**
 * e络盟资源回填：把已落到 public/storage/product/<安全SKU>/ 的 img_1.jpg + datasheet.pdf
 * 回填到对应 sp_goods（Product_Source=4）的 slider_image / logoimg / ppdf / epdf / media。
 *
 * 字段口径与 CrawlerImportService::applyImageFields / applyPdfFields 完全一致：
 *   slider_image = ["/storage/product/<dir>/img_1.jpg"]
 *   logoimg      = 水印缓存地址（cacheUrlFor）或原路径
 *   ppdf         = "/storage/product/<dir>/datasheet.pdf"
 *   epdf         = 水印缓存地址（cacheUrlFor）或原路径
 *   media        = 合并 image + pdf 条目
 *
 * 只处理同时存在 img_1.jpg 与 datasheet.pdf 的目录；已有 slider_image 且有文件的商品不动（防覆盖）。
 *
 * 用法（服务器，项目根目录，以 www 用户跑）：
 *   su -s /bin/bash www -c '/www/server/php/82/bin/php database/etl/backfill_e14_resources.php dry'
 *   su -s /bin/bash www -c '/www/server/php/82/bin/php database/etl/backfill_e14_resources.php run'
 */
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);

use think\facade\Db;

require __DIR__ . '/../../vendor/autoload.php';

$app = new \think\App();
$app->initialize();

$root = dirname(__DIR__, 2);

$mode = $argv[1] ?? 'dry';
$idsFile = '/tmp/fill_ids.txt';
if (!is_file($idsFile)) {
    fwrite(STDERR, "缺少 $idsFile\n");
    exit(1);
}

$ids = array_values(array_filter(array_map('intval', file($idsFile, FILE_IGNORE_NEW_LINES))));
fwrite(STDOUT, "待回填商品：" . count($ids) . " 个（mode=$mode）\n");

$base = $root . '/public/storage/product';

$stat = ['ok' => 0, 'miss_file' => 0, 'already' => 0, 'no_goods' => 0, 'error' => 0];
$samples = [];

foreach (array_chunk($ids, 200) as $chunk) {
    $goods = Db::name('goods')->whereIn('id', $chunk)->field('id,sku,slider_image,ppdf,media')->select()->toArray();
    $byId = [];
    foreach ($goods as $g) {
        $byId[(int) $g['id']] = $g;
    }
    foreach ($chunk as $id) {
        $g = $byId[$id] ?? null;
        if (!$g) {
            $stat['no_goods']++;
            continue;
        }
        $dir = goods_safe_name((string) $g['sku']);
        $img = $base . '/' . $dir . '/img_1.jpg';
        $pdf = $base . '/' . $dir . '/datasheet.pdf';
        if (!is_file($img) || !is_file($pdf)) {
            $stat['miss_file']++;
            continue;
        }
        // 已有图片且文件在 → 不动
        $cur = (string) $g['slider_image'];
        if ($cur !== '' && $cur !== '[]' && $cur !== 'null') {
            $stat['already']++;
            continue;
        }
        $imgPath = '/storage/product/' . $dir . '/img_1.jpg';
        $pdfPath = '/storage/product/' . $dir . '/datasheet.pdf';
        $logo = \app\common\service\WatermarkService::cacheUrlFor($imgPath) ?: $imgPath;
        $epdf = \app\common\service\WatermarkService::cacheUrlFor($pdfPath) ?: $pdfPath;
        $media = json_encode([
            ['type' => 'image', 'name' => 'img_1.jpg', 'path' => ltrim($imgPath, '/'), 'main' => 1, 'sort' => 0],
            ['type' => 'pdf',   'name' => 'datasheet.pdf', 'path' => ltrim($pdfPath, '/'), 'main' => 1, 'sort' => 1],
        ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        $row = [
            'slider_image' => json_encode([$imgPath], JSON_UNESCAPED_SLASHES),
            'logoimg'      => $logo,
            'ppdf'         => $pdfPath,
            'epdf'         => $epdf,
            'media'        => $media,
            'update_time'  => date('Y-m-d H:i:s'),
        ];
        if (count($samples) < 2) {
            $samples[] = "id=$id sku={$g['sku']} dir=$dir logo=$logo";
        }
        if ($mode === 'run') {
            try {
                Db::name('goods')->where('id', $id)->update($row);
                $stat['ok']++;
            } catch (\Throwable $e) {
                $stat['error']++;
                fwrite(STDERR, "id=$id 失败：" . $e->getMessage() . "\n");
            }
        } else {
            $stat['ok']++;
        }
    }
    fwrite(STDOUT, "进度 ok={$stat['ok']} miss_file={$stat['miss_file']} already={$stat['already']} error={$stat['error']}\n");
}

fwrite(STDOUT, "\n汇总：" . json_encode($stat, JSON_UNESCAPED_UNICODE) . "\n");
foreach ($samples as $s) {
    fwrite(STDOUT, "样例 $s\n");
}
if ($mode === 'run' && function_exists('bumpCateCache')) {
    bumpCateCache();
    fwrite(STDOUT, "分类缓存已刷新\n");
}
