<?php
// +----------------------------------------------------------------------
// | ThinkPHP [ WE CAN DO IT JUST THINK ]
// +----------------------------------------------------------------------
// | Copyright (c) 2006-2019 http://thinkphp.cn All rights reserved.
// +----------------------------------------------------------------------
// | Licensed ( http://www.apache.org/licenses/LICENSE-2.0 )
// +----------------------------------------------------------------------
// | Author: liu21st <liu21st@gmail.com>
// +----------------------------------------------------------------------

// [ 应用入口文件 ]

namespace think;
//ini_set('open_basedir', '/www/wwwroot/test.dzyjzj.com/:/tmp/:/minio/');
// PHP8.1+ 下 yansongda/pay 等旧库存在 ArrayAccess 返回类型 deprecation，此处忽略避免被升级为异常
error_reporting(E_ALL & ~E_DEPRECATED);
require __DIR__ . '/../vendor/autoload.php';


//define('DS', DIRECTORY_SEPARATOR);
define('DS', '/');

if (!file_exists(__DIR__ . '/../extend/install/install.lock') && !strpos($_SERVER['REQUEST_URI'], 'install')) {
    header('Location:/install/index/index?s=install');
    exit();
}




// 执行HTTP应用并响应
$http = (new App())->http;

$response = $http->run();
 
$response->send();
$http->end($response);




