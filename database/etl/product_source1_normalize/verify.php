<?php
$p = new PDO("mysql:host=127.0.0.1;port=3307;dbname=nshop_tp8_v2;charset=utf8mb4", "root", "huayu2024", [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
$ids = $argv[1] ?? '2818';
$rows = $p->query("SELECT id,sku,Product_Source,slider_image,logoimg,ppdf,epdf,img2d,img3d,img3dlist,sgsimg,comimg,imglist,media FROM sp_goods WHERE id IN (" . implode(',', array_map('intval', explode(',', $ids))) . ")")->fetchAll();
$ROOT = '/www/wwwroot/new.dzyjzj.com/public';
foreach ($rows as $r) {
    echo "=== {$r['id']} | {$r['sku']} | src={$r['Product_Source']}\n";
    foreach (['slider_image', 'logoimg', 'ppdf', 'epdf', 'img2d', 'img3d', 'img3dlist', 'sgsimg', 'comimg', 'imglist'] as $f) {
        $v = (string) $r[$f];
        if ($v === '' || $v === '[]') continue;
        echo "  {$f}: {$v}\n";
        $vals = ($v[0] === '[') ? (json_decode($v, true) ?: []) : [$v];
        foreach ($vals as $u) {
            if (!is_string($u) || $u === '') continue;
            $rel = preg_replace('#^/storage/#', '', $u);
            if (strpos($rel, 'watermark_image_cache/') === 0) {
                $rel = preg_replace('#^watermark_image_cache/#', '', $rel);
                $rel = preg_replace('/_watermark(\.[^.]+)$/', '$1', $rel);
            }
            $abs = $ROOT . '/storage/' . rawurldecode($rel);
            echo '      ' . (is_file($abs) ? 'OK  ' : 'MISS') . ' ' . $rel . (is_file($abs) ? ' (' . filesize($abs) . ' B)' : '') . "\n";
        }
    }
    echo "  media: " . substr((string) $r['media'], 0, 300) . "\n";
}
