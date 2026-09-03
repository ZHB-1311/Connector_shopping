<?php
require_once __DIR__ . '/vendor/autoload.php';
$app = new \think\App();
$app->initialize();

$token = "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpYXQiOjE3ODgyNDgwODgsIm5iZiI6MTc4ODI0ODA4OCwiZXhwIjoxNzg4ODUyODg4LCJkYXRhIjp7ImlkIjoxLCJyb2xlX2lkIjoxLCJuaWNrbmFtZSI6ImFkbWluIiwiY29kZSI6ImFkbWluIn19.OxC0u2sSPmJuRLnmiiSfkj0jtkIE7n86gU4VJ0xUyvA";
$_SERVER['HTTP_AUTHORIZATION'] = 'Bearer ' . $token;

function tryCall($label, $cb) {
    try {
        $r = $cb();
        echo "=== $label OK ===\n";
        echo json_encode($r, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . "\n";
    } catch (\Throwable $e) {
        echo "=== $label ERR ===\n";
        echo get_class($e) . ': ' . $e->getMessage() . "\n";
        echo $e->getFile() . ':' . $e->getLine() . "\n";
        echo $e->getTraceAsString() . "\n";
    }
}

tryCall('PluginService::getAppList', function () {
    return (new \app\admin\service\PluginService())->getAppList([]);
});

tryCall('ChatService::getCustomerList', function () {
    return (new \app\admin\service\ChatService())->getCustomerList('first');
});

tryCall('ChatService::getChatLog', function () {
    return (new \app\admin\service\ChatService())->getChatLog(['customer_id' => '1', 'limit' => 10]);
});

tryCall('ChatService::getCustomerInfo', function () {
    return (new \app\admin\service\ChatService())->getCustomerInfo('1');
});
