<?php
// fix_apache_cache.php：水印缓存文件改为协商缓存（30d 强缓存会把 FPDI 失败时的
// 无水印回退副本在浏览器里卡一个月，gs 补好也拿不到新版）
$f = '/www/server/panel/vhost/apache/extension/new.dzyjzj.com/static_cache.conf';
$c = file_get_contents($f);
if (strpos($c, '_watermark') !== false) { echo "already patched\n"; exit; }
$c .= "\n# 水印缓存文件：协商缓存（文件更新后浏览器重新拉取，未变则 304）\n"
    . "<IfModule mod_headers.c>\n"
    . "  <FilesMatch \"_watermark\\.(pdf|jpe?g|png|gif|webp)\$\">\n"
    . "    Header unset Expires\n"
    . "    Header set Cache-Control \"no-cache, must-revalidate\"\n"
    . "  </FilesMatch>\n"
    . "</IfModule>\n";
file_put_contents($f, $c);
echo "patched\n";
