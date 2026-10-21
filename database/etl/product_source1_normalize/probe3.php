<?php
$p = new PDO("mysql:host=127.0.0.1;port=3307;dbname=nshop_tp8_v2;charset=utf8mb4", "root", "huayu2024", [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
function norm($v) { $v = trim($v); $v = preg_replace('#^(?:https?:)?//[^/]+#i', '', $v); return preg_replace('/[?#].*$/', '', $v); }
function rel($v, $decode = true) {
    $v = norm($v);
    if ($decode) $v = rawurldecode($v);
    if (strpos($v, '/storage/') === 0) $v = substr($v, 9);
    if (strpos($v, 'storage/') === 0) $v = substr($v, 8);
    if (strpos($v, 'watermark_image_cache/') === 0) $v = substr($v, strlen('watermark_image_cache/'));
    return preg_replace('/_watermark(\.[^.]+)$/', '$1', $v);
}
function listOf($v) { $v = trim($v); if ($v === '' || $v === 'null') return []; if ($v[0] === '[') { $a = json_decode($v, true); return is_array($a) ? $a : []; } return [$v]; }
$ROOT = '/www/wwwroot/new.dzyjzj.com/public/storage/';
$rows = $p->query("select id,sku,logoimg,slider_image from sp_goods where Product_Source=1")->fetchAll();
$c = ['logo_ok' => 0, 'logo_missing' => 0, 'logo_not_in_slider' => 0, 'logo_is_copy_of_slider' => 0, 'slider_all_ok' => 0, 'slider_missing_files' => 0];
$miss = [];
foreach ($rows as $r) {
    $logo = rel($r['logoimg']);
    $sl = array_map(fn($x) => rel($x), listOf($r['slider_image']));
    if ($logo !== '' && is_file($ROOT . $logo)) $c['logo_ok']++; else { $c['logo_missing']++; if (count($miss) < 8) $miss[] = [$r['id'], $r['sku'], $logo]; }
    if ($logo !== '' && !in_array($logo, $sl, true)) {
        $c['logo_not_in_slider']++;
        $lb = pathinfo($logo, PATHINFO_FILENAME);
        foreach ($sl as $s) {
            if (strpos($lb, pathinfo($s, PATHINFO_FILENAME)) === 0 || strpos(pathinfo($s, PATHINFO_FILENAME), $lb) === 0) { $c['logo_is_copy_of_slider']++; break; }
        }
    }
    $allOk = true;
    foreach ($sl as $s) if (!is_file($ROOT . $s)) { $allOk = false; $c['slider_missing_files']++; }
    if ($allOk) $c['slider_all_ok']++;
}
print_r($c);
echo "\n-- logo 源文件缺失样本 --\n";
foreach ($miss as $m) echo implode(' | ', $m) . "\n";
