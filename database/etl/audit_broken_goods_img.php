<?php
/**
 * 商品图缺失审计（只读）
 *
 * 背景：2026-10-21 的 product_source1_normalize/migrate.php 只迁移
 * 「所有被引用文件都在」的商品，缺文件的整条跳过。跳过行的路径可能仍指向
 * 已不存在的文件 → 前台图片 404（案例：HYC370-USBC24-864 / id 6123）。
 *
 * 用法（服务器）：
 *   /www/server/php/82/bin/php audit_broken_goods_img.php [--all] [--limit-sample=20]
 *   --all  连回收站（is_del=1）一起查；默认只看在售（is_del=2）
 *
 * 输出：按 Product_Source 汇总的「主图缺失 / 轮播缺图 / PDF 缺失」条数与样例，不写库。
 */

$root = '/www/wwwroot/new.dzyjzj.com';
$public = $root . '/public';

$argvOpt = $argv ?? [];
$includeDeleted = in_array('--all', $argvOpt, true);
$sampleLimit = 20;
foreach ($argvOpt as $a) {
    if (strpos($a, '--limit-sample=') === 0) {
        $sampleLimit = max(1, (int) substr($a, strlen('--limit-sample=')));
    }
}

$pdo = new PDO(
    'mysql:host=127.0.0.1;port=3307;dbname=nshop_tp8_v2;charset=utf8mb4',
    'root',
    'huayu2024',
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]
);

/** DB 里的 /storage/xxx → 磁盘绝对路径 */
function toAbs(string $public, string $url): ?string
{
    $url = trim($url);
    if ($url === '') {
        return null;
    }
    if (preg_match('#^(https?:)?//#i', $url)) {
        return null; // 外链不查
    }
    if (strpos($url, '/storage/') !== 0) {
        return null;
    }
    $rel = substr($url, strlen('/storage/'));
    if (($p = strpos($rel, '?')) !== false) {
        $rel = substr($rel, 0, $p);
    }
    if (($p = strpos($rel, '#')) !== false) {
        $rel = substr($rel, 0, $p);
    }
    $rel = rawurldecode($rel);
    if ($rel === '' || strpos($rel, '..') !== false) {
        return null;
    }
    return $public . '/storage/' . $rel;
}

/** 图片地址是否可用：水印缓存地址要能回溯到源图（缓存未生成不算坏） */
function checkImg(string $public, string $url): string
{
    $abs = toAbs($public, $url);
    if ($abs === null) {
        return 'skip';
    }
    if (is_file($abs)) {
        return 'ok';
    }
    // 水印缓存地址：缓存没生成是正常的（首次访问会现合成），只要源图在就算 ok
    $wm = '/storage/watermark_image_cache/';
    if (strpos($url, $wm) === 0) {
        $rel = substr($url, strlen($wm));
        if (($p = strpos($rel, '?')) !== false) {
            $rel = substr($rel, 0, $p);
        }
        $rel = preg_replace('/_watermark(\.[^.]+)?$/i', '$1', rawurldecode($rel));
        $src = $public . '/storage/' . $rel;
        return is_file($src) ? 'ok' : 'broken';
    }
    return 'broken';
}

function checkFile(string $public, string $url): string
{
    $abs = toAbs($public, $url);
    if ($abs === null) {
        return 'skip';
    }
    return is_file($abs) ? 'ok' : 'broken';
}

$where = $includeDeleted ? '1=1' : 'is_del = 2';
$sql = "SELECT id, sku, Product_Source, logoimg, slider_image, epdf, ppdf FROM sp_goods WHERE {$where}";
$st = $pdo->query($sql, PDO::FETCH_ASSOC);

$stat = [];   // src => ['total'=>, 'logoBlank'=>, 'logoBroken'=>, 'sliderBroken'=>, 'pdfBroken'=>]
$samples = ['logoBroken' => [], 'sliderBroken' => [], 'pdfBroken' => []];

$n = 0;
while ($row = $st->fetch(PDO::FETCH_ASSOC)) {
    $n++;
    $src = (string) $row['Product_Source'];
    if (!isset($stat[$src])) {
        $stat[$src] = ['total' => 0, 'logoBlank' => 0, 'logoBroken' => 0, 'sliderBroken' => 0, 'pdfBroken' => 0];
    }
    $stat[$src]['total']++;

    // 主图：logoimg 为空时前台会回退 slider_image[0]
    $logo = (string) $row['logoimg'];
    $slider = $row['slider_image'];
    $sliderArr = [];
    if (is_string($slider) && $slider !== '') {
        $tmp = json_decode($slider, true);
        if (is_array($tmp)) {
            $sliderArr = $tmp;
        }
    }
    $first = $sliderArr[0] ?? '';

    if ($logo === '') {
        $stat[$src]['logoBlank']++;
        if ($first === '' || checkImg($public, (string) $first) === 'broken') {
            $stat[$src]['logoBroken']++;
            if (count($samples['logoBroken']) < $sampleLimit) {
                $samples['logoBroken'][] = [$row['id'], $row['sku'], $src, 'logoimg空且首图缺', (string) $first];
            }
        }
    } else {
        if (checkImg($public, $logo) === 'broken') {
            $stat[$src]['logoBroken']++;
            if (count($samples['logoBroken']) < $sampleLimit) {
                $samples['logoBroken'][] = [$row['id'], $row['sku'], $src, 'logoimg缺文件', $logo];
            }
        }
    }

    // 轮播图逐个校验
    foreach ($sliderArr as $u) {
        if (!is_string($u) || $u === '') {
            continue;
        }
        if (checkImg($public, $u) === 'broken') {
            $stat[$src]['sliderBroken']++;
            if (count($samples['sliderBroken']) < $sampleLimit) {
                $samples['sliderBroken'][] = [$row['id'], $row['sku'], $src, '轮播缺', $u];
            }
            break;
        }
    }

    // 数据手册
    $pdf = (string) $row['epdf'] !== '' ? (string) $row['epdf'] : (string) $row['ppdf'];
    if ($pdf !== '' && checkFile($public, $pdf) === 'broken') {
        $stat[$src]['pdfBroken']++;
        if (count($samples['pdfBroken']) < $sampleLimit) {
            $samples['pdfBroken'][] = [$row['id'], $row['sku'], $src, 'PDF缺', $pdf];
        }
    }
}

echo "范围: ", $includeDeleted ? '全部' : '在售(is_del=2)', "  商品数: {$n}\n";
$names = ['1' => '自营/敏连达', '2' => '立创', '3' => '华秋', '4' => '其它'];
$tot = ['total' => 0, 'logoBlank' => 0, 'logoBroken' => 0, 'sliderBroken' => 0, 'pdfBroken' => 0];
ksort($stat);
foreach ($stat as $src => $s) {
    foreach ($s as $k => $v) {
        $tot[$k] += $v;
    }
    printf(
        "src=%-2s %-10s total=%6d  主图缺失=%5d (其中logoimg空=%5d)  轮播缺图商品=%5d  PDF缺=%5d\n",
        $src, $names[$src] ?? '?', $s['total'], $s['logoBroken'], $s['logoBlank'], $s['sliderBroken'], $s['pdfBroken']
    );
}
printf(
    "%-16s total=%6d  主图缺失=%5d (其中logoimg空=%5d)  轮播缺图商品=%5d  PDF缺=%5d\n",
    '合计', $tot['total'], $tot['logoBroken'], $tot['logoBlank'], $tot['sliderBroken'], $tot['pdfBroken']
);

foreach ($samples as $type => $rows) {
    if (!$rows) {
        continue;
    }
    echo "\n--- 样例：{$type}（最多 {$sampleLimit} 条）---\n";
    foreach ($rows as $r) {
        echo implode(' | ', $r), "\n";
    }
}
