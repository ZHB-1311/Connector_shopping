<?php
require '/www/wwwroot/new.dzyjzj.com/vendor/autoload.php';
$app = new think\App('/www/wwwroot/new.dzyjzj.com/');
$app->initialize();
bumpCateCache();
echo cache('wcate_ver'), PHP_EOL;
