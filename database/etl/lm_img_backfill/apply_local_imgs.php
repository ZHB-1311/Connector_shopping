<?php
/**
 * apply_local_imgs：把本地下载成功的图片放到 <安全SKU>/img_1.jpg，并回填 slider_image / logoimg / media
 * 只处理仍缺图的行；已存在的图片文件与已填写的字段一律不动
 */
$pdo = new PDO('mysql:host=127.0.0.1;port=3307;dbname=nshop_tp8_v2;charset=utf8mb4', 'root', 'huayu2024',
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
require '/www/wwwroot/new.dzyjzj.com/vendor/autoload.php';
$app = new \think\App();
$app->initialize();

$map = json_decode(file_get_contents($argv[1]), true) ?: [];
$root = '/www/wwwroot/new.dzyjzj.com';
$roll = '/tmp/apply_local_imgs_rollback_' . date('Ymd_His') . '.sql';
$fh = fopen($roll, 'w');
$ok = 0;

foreach ($map as $sku => $idx) {
    $st = $pdo->prepare("SELECT id, sku, media, logoimg, slider_image FROM sp_goods WHERE sku=? AND Product_Source=6 AND (logoimg IS NULL OR logoimg='') LIMIT 1");
    $st->execute([$sku]);
    $row = $st->fetch();
    if (!$row) { continue; }
    $dirName = goods_safe_name($sku);
    $dir = $root . '/public/storage/product/' . $dirName;
    if (!is_dir($dir)) { @mkdir($dir, 0755, true); }
    $src = $argv[2] . '/' . $idx . '.jpg';
    if (!is_file($src)) { continue; }
    $file = $dir . '/img_1.jpg';
    if (!is_file($file)) { copy($src, $file); @chmod($file, 0644); }
    $rel = '/storage/product/' . $dirName . '/img_1.jpg';
    $newLogo = \app\common\service\WatermarkService::cacheUrlFor($rel) ?: $rel;
    $newSlider = json_encode([$rel], JSON_UNESCAPED_SLASHES);
    $media = json_decode((string) $row['media'], true) ?: [];
    $hasImg = false;
    foreach ($media as $m) { if (($m['type'] ?? '') === 'image') { $hasImg = true; } }
    if (!$hasImg) {
        array_unshift($media, ['main' => 1, 'name' => 'img_1.jpg', 'path' => ltrim($rel, '/'), 'sort' => 0, 'type' => 'image']);
    }
    fwrite($fh, sprintf("UPDATE sp_goods SET logoimg=%s, slider_image=%s, media=%s WHERE id=%d;\n",
        $pdo->quote((string) $row['logoimg']), $pdo->quote((string) $row['slider_image']), $pdo->quote((string) $row['media']), $row['id']));
    fflush($fh);
    $up = $pdo->prepare("UPDATE sp_goods SET logoimg=?, slider_image=?, media=?, update_time=NOW() WHERE id=? AND (logoimg IS NULL OR logoimg='')");
    $up->execute([$newLogo, $newSlider, json_encode($media, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), $row['id']]);
    $ok += $up->rowCount();
    if ($ok % 20 === 0) { echo "progress {$ok}\n"; }
}
fclose($fh);
echo '已更新 ', $ok, ' 行；回滚脚本 ', $roll, PHP_EOL;
