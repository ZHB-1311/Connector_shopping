<?php
$p = new PDO("mysql:host=127.0.0.1;port=3307;dbname=nshop_tp8_v2;charset=utf8mb4", "root", "huayu2024", [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
$q = function ($sql) use ($p) { return $p->query($sql)->fetchAll(); };

function norm($v) { $v = trim($v); $v = preg_replace('#^(?:https?:)?//[^/]+#i', '', $v); return preg_replace('/[?#].*$/', '', $v); }
function rel($v) { $v = norm($v); if (strpos($v, '/storage/') === 0) $v = substr($v, 9); if (strpos($v, 'storage/') === 0) $v = substr($v, 8); if (strpos($v, 'watermark_image_cache/') === 0) $v = substr($v, strlen('watermark_image_cache/')); return preg_replace('/_watermark(\.[^.]+)$/', '$1', $v); }
function listOf($v) { $v = trim($v); if ($v === '' || $v === 'null') return []; if ($v[0] === '[') { $a = json_decode($v, true); return is_array($a) ? $a : []; } return [$v]; }

$rows = $q("select id,sku,logoimg,slider_image,ppdf,epdf from sp_goods where Product_Source=1");
$ROOT = '/www/wwwroot/new.dzyjzj.com/public/storage/';

$st = [
  'logo_missing_file' => 0,
  'logo_not_in_slider' => 0,
  'logo_in_slider_not_first' => 0,
  'logo_copy_variant' => 0,
  'epdf_empty' => 0,
  'epdf_watermark_of_ppdf' => 0,
  'epdf_watermark_other' => 0,
  'epdf_image' => 0,
  'epdf_pdf_same_name' => 0,
  'epdf_other' => 0,
];
$samples = ['epdf_image' => [], 'epdf_other' => [], 'logo_not_in_slider' => []];

foreach ($rows as $r) {
    $logoRel = rel($r['logoimg']);
    $sl = array_map('rel', listOf($r['slider_image']));
    if ($logoRel !== '' && !is_file($ROOT . $logoRel)) $st['logo_missing_file']++;
    if ($logoRel !== '' && !in_array($logoRel, $sl, true)) {
        $st['logo_not_in_slider']++;
        if (count($samples['logo_not_in_slider']) < 5) $samples['logo_not_in_slider'][] = [$r['id'], $r['sku'], $logoRel, $sl];
    } elseif ($logoRel !== '' && isset($sl[0]) && $logoRel !== $sl[0]) {
        $st['logo_in_slider_not_first']++;
    }

    $ppdf = rel($r['ppdf']);
    $epdf = rel($r['epdf']);
    $epdfNoWm = preg_replace('/_watermark(\.[^.]+)$/', '$1', $epdf);
    $ext = strtolower(pathinfo($epdf, PATHINFO_EXTENSION));
    if ($epdf === '') { $st['epdf_empty']++; continue; }
    if (strpos($epdf, '_watermark') !== false) {
        if ($epdfNoWm === $ppdf) $st['epdf_watermark_of_ppdf']++;
        else { $st['epdf_watermark_other']++; if (count($samples['epdf_other']) < 5) $samples['epdf_other'][] = [$r['id'], $r['sku'], $ppdf, $epdf]; }
        continue;
    }
    if (in_array($ext, ['jpg', 'jpeg', 'png', 'gif', 'webp'], true)) {
        $st['epdf_image']++;
        if (count($samples['epdf_image']) < 5) $samples['epdf_image'][] = [$r['id'], $r['sku'], $ppdf, $epdf];
        continue;
    }
    if (strtolower(pathinfo($ppdf, PATHINFO_EXTENSION)) === 'pdf' && pathinfo($epdf, PATHINFO_FILENAME) === pathinfo($ppdf, PATHINFO_FILENAME)) {
        $st['epdf_pdf_same_name']++;
        continue;
    }
    $st['epdf_other']++;
    if (count($samples['epdf_other']) < 5) $samples['epdf_other'][] = [$r['id'], $r['sku'], $ppdf, $epdf];
}

print_r($st);
echo "\n-- epdf 为图片的样本 --\n";
foreach ($samples['epdf_image'] as $s) echo implode(' | ', $s) . "\n";
echo "\n-- epdf 其它不一致样本 --\n";
foreach ($samples['epdf_other'] as $s) echo implode(' | ', $s) . "\n";
echo "\n-- logoimg 不在 slider 中的样本 --\n";
foreach ($samples['logo_not_in_slider'] as $s) {
    echo $s[0] . ' | ' . $s[1] . ' | logo=' . $s[2] . ' | slider=' . json_encode($s[3], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . "\n";
}
