<?php
/**
 * 贸泽新导入商品（id>=377321）的 PDF 回填：ppdf / epdf / media
 * PDF 文件已在 public/storage/product/<goods_safe_name(sku)>/datasheet.pdf
 * 用法：php backfill_mouser_pdf.php dry|run
 */
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
use think\facade\Db;
require __DIR__ . '/../../vendor/autoload.php';
$app = new \think\App();
$app->initialize();

$mode = $argv[1] ?? 'dry';
$root = dirname(__DIR__, 2);
$base = $root . '/public/storage/product';

$list = Db::name('goods')->where('Product_Source', 5)->where('id', '>=', 377321)
    ->field('id,sku,ppdf,media')->select()->toArray();
echo "待处理: " . count($list) . "（mode={$mode}）\n";

$stat = ['ok' => 0, 'miss' => 0, 'has' => 0];
$batch = [];
foreach ($list as $g) {
    if ((string) $g['ppdf'] !== '') {
        $stat['has']++;
        continue;
    }
    $dir = goods_safe_name((string) $g['sku']);
    $file = $base . '/' . $dir . '/datasheet.pdf';
    if (!is_file($file)) {
        $stat['miss']++;
        continue;
    }
    $pdfPath = '/storage/product/' . $dir . '/datasheet.pdf';
    $epdf = \app\common\service\WatermarkService::cacheUrlFor($pdfPath) ?: $pdfPath;
    // media：保留已有 image 条目，追加 pdf 条目
    $media = json_decode((string) $g['media'], true);
    if (!is_array($media)) {
        $media = [];
    }
    $media = array_values(array_filter($media, fn ($m) => ($m['type'] ?? '') !== 'pdf'));
    $media[] = ['type' => 'pdf', 'name' => 'datasheet.pdf', 'path' => ltrim($pdfPath, '/'), 'main' => 1, 'sort' => 1];
    $batch[] = ['id' => (int) $g['id'], 'epdf' => $epdf, 'ppdf' => $pdfPath,
        'media' => json_encode($media, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE)];
    $stat['ok']++;
}
echo "可回填 " . $stat['ok'] . "，已有 " . $stat['has'] . "，缺文件 " . $stat['miss'] . "\n";

if ($mode === 'run') {
    foreach (array_chunk($batch, 200) as $chunk) {
        Db::startTrans();
        try {
            foreach ($chunk as $r) {
                Db::name('goods')->where('id', $r['id'])->update([
                    'ppdf' => $r['ppdf'], 'epdf' => $r['epdf'], 'media' => $r['media'],
                    'update_time' => date('Y-m-d H:i:s'),
                ]);
            }
            Db::commit();
        } catch (\Throwable $e) {
            Db::rollback();
            fwrite(STDERR, "批次失败：" . $e->getMessage() . "\n");
            exit(1);
        }
    }
    echo "回填完成\n";
    if (function_exists('bumpCateCache')) {
        bumpCateCache();
    }
}
