<?php
require_once __DIR__ . '/vendor/autoload.php';
$app = new \think\App();
$app->initialize();

echo "COLUMNS:\n";
$cols = \think\facade\Db::query("SHOW COLUMNS FROM sp_sys_setting");
foreach ($cols as $c) { echo "  {$c['Field']} ({$c['Type']})\n"; }
echo "\nTYPES:\n";
$rows = \think\facade\Db::table('sp_sys_setting')->field('type, `key`, value')->order('type, id')->select();
$out = [];
foreach ($rows as $r) { $out[$r['type']][] = $r['key']; }
foreach ($out as $type => $keys) {
    echo "### $type: " . implode(', ', $keys) . "\n";
}
