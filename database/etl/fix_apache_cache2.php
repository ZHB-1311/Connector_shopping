<?php
// fix_apache_cache2.php：FilesMatch 正则加 (?i) 不区分大小写（扩展名有大写 .JPG/.PNG）
$f = '/www/server/panel/vhost/apache/extension/new.dzyjzj.com/static_cache.conf';
$c = file_get_contents($f);
$old = '_watermark\.(pdf|jpe?g|png|gif|webp)$';
$new = '(?i)_watermark\.(pdf|jpe?g|png|gif|webp)$';
if (strpos($c, $new) !== false) { echo "already\n"; exit; }
if (strpos($c, $old) === false) { echo "pattern not found\n"; exit(1); }
file_put_contents($f, str_replace($old, $new, $c));
echo "fixed\n";
