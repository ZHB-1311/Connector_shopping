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
$__path = ltrim($__path, '/');

// ---- 前端 SPA 显式服务 ----
// portal 纯 SPA，/portal 下全部由 router 服务。
// admin 与后端 API 共用 /admin 前缀：仅 /admin、/admin/、/admin/assets/* 归 SPA，
// 其余 /admin/*（如 /admin/login/index）放行给 ThinkPHP 后端。
if ($__path === 'portal' || strpos($__path, 'portal/') === 0) {
    $__root = __DIR__ . '/portal';
    $__index = $__root . '/index.html';
    $__isSpa = true;
} elseif ($__path === 'admin' || $__path === 'admin/' || strpos($__path, 'admin/assets/') === 0) {
    $__root = __DIR__ . '/admin';
    $__index = $__root . '/admin.html';
    if (!is_file($__index)) {
        $__index = $__root . '/index.html';
    }
    $__isSpa = true;
} else {
    $__isSpa = false;
}

if ($__isSpa) {
    // 真实文件 → 直接输出；否则回退到 SPA 入口
    $__rel = $__path === 'portal' || $__path === 'admin' || $__path === 'admin/'
        ? ''
        : substr($__path, strpos($__path, '/') + 1);
    $__file = $__rel ? $__root . '/' . $__rel : '';
    if ($__file && is_file($__file)) {
        $__ext = strtolower(pathinfo($__file, PATHINFO_EXTENSION));
        $__mime = [
            'js' => 'application/javascript', 'mjs' => 'application/javascript',
            'css' => 'text/css', 'html' => 'text/html',
            'png' => 'image/png', 'jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg',
            'gif' => 'image/gif', 'svg' => 'image/svg+xml', 'webp' => 'image/webp',
            'ico' => 'image/x-icon', 'woff' => 'font/woff', 'woff2' => 'font/woff2',
            'ttf' => 'font/ttf', 'json' => 'application/json', 'map' => 'application/json',
        ][$__ext] ?? 'application/octet-stream';
        header('Content-Type: ' . $__mime);
        readfile($__file);
        return;
    }
    if (is_file($__index)) {
        header('Content-Type: text/html; charset=utf-8');
        header('Cache-Control: no-cache, must-revalidate');
        readfile($__index);
        return;
    }
}

// ---- 后端 ThinkPHP ----
if (is_file($_SERVER["DOCUMENT_ROOT"] . $_SERVER["SCRIPT_NAME"])) {
    // 静态 .html 禁止启发式缓存，确保前端入口每次重新验证
    if (preg_match('/\.html?$/i', $_SERVER["SCRIPT_NAME"])) {
        header('Cache-Control: no-cache, must-revalidate');
    }
    return false;
} else {
    // API 响应禁止浏览器缓存（避免启发式缓存命中旧 HTML/JSON）
    header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
    header('Pragma: no-cache');
    $_SERVER["SCRIPT_FILENAME"] = __DIR__ . "/index.php";

    require __DIR__ . "/index.php";
}
