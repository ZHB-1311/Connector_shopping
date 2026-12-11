<?php
/**
 * backfill_lm_imgs：按 element14.cn 商品详情页抓到的 fullImage，补齐 850 条无图商品
 *  1) 下载图片到 public/storage/product/<安全SKU>/img_1.jpg（已存在则跳过下载）
 *  2) 回填 slider_image / logoimg(水印缓存地址) / media 里的 image 条目（media 没有就插到首位）
 * 用法：--dry 只列计划；--run 执行（边跑边写回滚 SQL）
 */
$opts = $argv ?? [];
$dry = in_array('--dry', $opts, true);
$run = in_array('--run', $opts, true);
if (!$dry && !$run) { exit("用法：php backfill_lm_imgs.php --dry|--run\n"); }

$pdo = new PDO('mysql:host=127.0.0.1;port=3307;dbname=nshop_tp8_v2;charset=utf8mb4', 'root', 'huayu2024',
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
require '/www/wwwroot/new.dzyjzj.com/vendor/autoload.php';
$app = new \think\App();
$app->initialize();

$imgs = json_decode(file_get_contents('/tmp/lm_imgs_merged.json'), true) ?: [];
$root = '/www/wwwroot/new.dzyjzj.com';

// 数据库里 850 条无图的商品，按 sku 建索引
$rows = $pdo->query("SELECT id, sku, media, logoimg, slider_image FROM sp_goods
    WHERE Product_Source=6 AND (logoimg IS NULL OR logoimg='') ORDER BY id")->fetchAll();
$bySku = [];
foreach ($rows as $r) {
    $bySku[$r['sku']] = $r;
}

$plan = [];
$noImg = [];
foreach ($imgs as $model => $v) {
    $url = $v['img'] ?? '';
    // 库内没有该型号就跳过；Excel 有图、库里已正常的型号不参与统计
    if (!isset($bySku[$model])) { if ($url === '') { $noImg[] = $model; } continue; }
    // 确实没有图片链接的，计入「仍无图」
    if ($url === '') { $noImg[] = $model; continue; }
    $row = $bySku[$model];
    $dirName = goods_safe_name($model);
    $rel = '/storage/product/' . $dirName . '/img_1.jpg';
    $plan[] = ['id' => (int) $row['id'], 'sku' => $model, 'url' => $url, 'rel' => $rel,
        'dir' => $root . '/public/storage/product/' . $dirName,
        'old_logo' => (string) $row['logoimg'], 'old_slider' => (string) $row['slider_image'],
        'old_media' => (string) $row['media']];
}
echo '可补：', count($plan), '  无图链接：', count($noImg), '  库内无图总数：', count($rows), PHP_EOL;
foreach (array_slice($noImg, 0, 10) as $m) echo 'NOIMG ', $m, PHP_EOL;
foreach (array_slice($plan, 0, 3) as $p) echo 'SAMPLE ', $p['id'], ' ', $p['sku'], ' <- ', $p['url'], PHP_EOL;
if ($dry) { exit; }

$ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
$rollFile = '/www/wwwroot/backups/new.dzyjzj.com/database/backfill_lm_imgs_rollback_' . date('Ymd_His') . '.sql';
// 回滚脚本先落本作业临时目录，跑完再复制到备份目录（备份目录是 root 755，www 写不进去）
$tmpRoll = '/tmp/backfill_lm_imgs_rollback_' . date('Ymd_His') . '.sql';
$fh = fopen($tmpRoll, 'w');
if (!$fh) { exit('回滚脚本无法写入：' . $tmpRoll . PHP_EOL); }
$ok = 0;
$failDl = 0;

foreach ($plan as $p) {
    if (!is_dir($p['dir'])) { @mkdir($p['dir'], 0755, true); }
    $file = $p['dir'] . '/img_1.jpg';
    if (!is_file($file) || filesize($file) < 1000) {
        // element14.cn 的 EdgeOne 会拦部分文件(567)，服务器与本地互补：先走 .cn，不通就去 uk.farnell.com 取同一路径
        $urls = [$p['url'], str_replace('https://www.element14.cn/', 'https://uk.farnell.com/', $p['url'])];
        $code = 0;
        $size = 0;
        // 依次尝试各主域，拿到 200 且体积正常的就算成功
        foreach ($urls as $tryUrl) {
            $ch = curl_init($tryUrl);
            $fp = fopen($file, 'wb');
            curl_setopt_array($ch, [
                CURLOPT_FILE => $fp, CURLOPT_FOLLOWLOCATION => true, CURLOPT_USERAGENT => $ua,
                CURLOPT_HTTPHEADER => ['Referer: https://www.element14.cn/'], CURLOPT_TIMEOUT => 40,
                CURLOPT_CONNECTTIMEOUT => 15, CURLOPT_SSL_VERIFYPEER => false,
            ]);
            curl_exec($ch);
            $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
            curl_close($ch);
            fclose($fp);
            $size = filesize($file);
            if ($code === 200 && $size > 1000) { break; }
        }
        if ($code !== 200 || $size < 1000) {
            @unlink($file);
            $failDl++;
            echo "DLFAIL {$p['id']} {$p['sku']} http{$code} size{$size}\n";
            continue;
        }
    }

    // 先写回滚（逐行），再改库
    $newLogo = \app\common\service\WatermarkService::cacheUrlFor($p['rel']) ?: $p['rel'];
    $newSlider = json_encode([$p['rel']], JSON_UNESCAPED_SLASHES);
    $media = json_decode($p['old_media'], true) ?: [];
    $hasImg = false;
    foreach ($media as $m) { if (($m['type'] ?? '') === 'image') { $hasImg = true; } }
    if (!$hasImg) {
        array_unshift($media, ['main' => 1, 'name' => 'img_1.jpg', 'path' => ltrim($p['rel'], '/'), 'sort' => 0, 'type' => 'image']);
    }
    $newMedia = json_encode($media, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

    fwrite($fh, sprintf("UPDATE sp_goods SET logoimg=%s, slider_image=%s, media=%s WHERE id=%d;\n",
        $pdo->quote($p['old_logo']), $pdo->quote($p['old_slider']), $pdo->quote($p['old_media']), $p['id']));
    fflush($fh);

    $st = $pdo->prepare("UPDATE sp_goods SET logoimg=?, slider_image=?, media=?, update_time=NOW() WHERE id=? AND (logoimg IS NULL OR logoimg='')");
    $st->execute([$newLogo, $newSlider, $newMedia, $p['id']]);
    $ok += $st->rowCount();
    if ($ok % 50 === 0) { echo "progress {$ok}\n"; }
}
fclose($fh);
echo '已更新 ', $ok, ' 行；下载失败 ', $failDl, '；回滚脚本 ', $tmpRoll, PHP_EOL;
// 把本次因下载失败而跳过的型号写到文件，便于逐条复核（不写库）
$failList = [];
foreach ($plan as $p) {
    if (!is_file($p['dir'] . '/img_1.jpg')) { $failList[] = $p['sku'] . "\t" . $p['url']; }
}
file_put_contents('/tmp/lm_dl_failed.tsv', implode("\n", $failList) . "\n");
echo '下载失败清单 /tmp/lm_dl_failed.tsv，共 ', count($failList), ' 条', PHP_EOL;
echo '提示：以 root 复制到 ', $rollFile, PHP_EOL;
