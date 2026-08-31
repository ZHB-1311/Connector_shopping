<?php
// +----------------------------------------------------------------------
// | ThinkPHP [ WE CAN DO IT JUST THINK ]
// +----------------------------------------------------------------------
// | Copyright (c) 2006~2019 http://thinkphp.cn All rights reserved.
// +----------------------------------------------------------------------
// | Licensed ( http://www.apache.org/licenses/LICENSE-2.0 )
// +----------------------------------------------------------------------
// | Author: liu21st <liu21st@gmail.com>
// +----------------------------------------------------------------------
// $Id$

$__path = $_SERVER["SCRIPT_NAME"] ?? '';

// 前端 SPA 回退：/portal (history) 与 /admin (hash) 根路径服务各自入口
// 后端 API 形如 /admin/login/index，含 action，不会被拦截，正常走 ThinkPHP
if (strpos($__path, '/portal') === 0 || $__path === '/admin' || $__path === '/admin/') {
    $__target = ($__path === '/admin' || $__path === '/admin/')
        ? __DIR__ . '/admin/admin.html'
        : __DIR__ . '/portal/index.html';
    if (!is_file($__target)) {
        $__target = __DIR__ . '/admin/index.html';
    }
    if (is_file($__target)) {
        require $__target;
        return;
    }
}

if (is_file($_SERVER["DOCUMENT_ROOT"] . $_SERVER["SCRIPT_NAME"])) {
    return false;
} else {
    $_SERVER["SCRIPT_FILENAME"] = __DIR__ . "/index.php";

    require __DIR__ . "/index.php";
}
