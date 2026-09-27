<?php
namespace think;
require __DIR__ . '/vendor/autoload.php';
define('DS', '/');
$app = new App();
$app->initialize();

use addons\chat\model\ChatLog;

$cid = '2299';

// 1) 直接 where
$n1 = ChatLog::where('from_id', $cid)->count();
$n2 = ChatLog::where('to_id', $cid)->count();
echo "n1(from_id)=$n1 n2(to_id)=$n2\n";

// 2) 闭包 where + whereOr（当前服务写法）
$q = ChatLog::where(function ($query) use ($cid) {
    $query->where([['from_id', '=', $cid]])->whereOr([['to_id', '=', $cid]]);
});
echo "SQL1: " . $q->fetchSql(true)->select() . "\n";

// 3) 推荐的 whereOr 数组写法
$q2 = ChatLog::where(function ($query) use ($cid) {
    $query->whereOr([
        ['from_id', '=', $cid],
        ['to_id', '=', $cid],
    ]);
});
echo "SQL2: " . $q2->fetchSql(true)->select() . "\n";

// 4) 模型表名
$m = new ChatLog();
echo "table=" . $m->getTable() . "\n";
