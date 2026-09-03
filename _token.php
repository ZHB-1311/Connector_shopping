<?php
require_once __DIR__ . '/vendor/autoload.php';
$app = new \think\App();
$app->initialize();
$token = setJWT([
    'id' => 1,
    'role_id' => 1,
    'nickname' => 'admin',
    'code' => 'admin',
]);
echo $token . "\n";
