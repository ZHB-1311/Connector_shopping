<?php
// fix_nginx.php：在 new.dzyjzj.com.conf 的图片 location 前插入水印缓存协商缓存块
$f = '/www/server/panel/vhost/nginx/new.dzyjzj.com.conf';
$c = file_get_contents($f);
if (strpos($c, 'watermark_image_cache') !== false) { echo "already patched\n"; exit; }
$block = "    # 水印缓存：协商缓存，gs 补好文件后浏览器能及时拿到新版本（30d 强缓存会让无水印回退副本卡死一个月）\n"
    . "    location ~* ^/storage/watermark_image_cache/.+_watermark\\.(pdf|jpe?g|png|gif)\$ {\n"
    . "        add_header Cache-Control \"no-cache, must-revalidate\";\n"
    . "        error_log /dev/null;\n"
    . "        access_log /dev/null;\n"
    . "    }\n\n";
$anchor = '    location ~ .*\.(gif|jpg|jpeg|png|bmp|swf)$';
$pos = strpos($c, $anchor);
if ($pos === false) { echo "anchor not found\n"; exit(1); }
file_put_contents($f, substr($c, 0, $pos) . $block . substr($c, $pos));
echo "patched\n";
