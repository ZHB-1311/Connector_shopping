<?php
// find_old_img.php：从旧站详情页 HTML 中提取 3340 的商品图 URL
$html = file_get_contents('/tmp/oldpage.html');
preg_match_all('/(?:src|data-src|data-original)\s*=\s*["\']([^"\']+)["\']/i', $html, $m);
foreach (array_unique($m[1]) as $u) {
    if (preg_match('/\.(jpe?g|png|gif|webp)(\?|$)/i', $u) || stripos($u, 'Product') !== false) {
        echo $u, "\n";
    }
}
