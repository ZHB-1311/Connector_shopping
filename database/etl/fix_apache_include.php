<?php
// fix_apache_include.php：给 443 VirtualHost 也引入 extension 配置（原来只有 80 有）
$f = '/www/server/panel/vhost/apache/new.dzyjzj.com.conf';
$c = file_get_contents($f);
$inc = '    IncludeOptional /www/server/panel/vhost/apache/extension/new.dzyjzj.com/*.conf';
if (substr_count($c, $inc) > 1) { echo "already\n"; exit; }
// 在文件里最后一个 </VirtualHost> 前插入
$pos = strrpos($c, '</VirtualHost>');
if ($pos === false) { echo "no vhost\n"; exit(1); }
$c = substr($c, 0, $pos) . $inc . "\r\n" . substr($c, $pos);
file_put_contents($f, $c);
echo "patched\n";
