<?php
// 一次性迁移脚本：备份 sp_admin_node(pid=66) → 建 sp_announcement → 插入后台菜单
require '/www/wwwroot/new.dzyjzj.com/vendor/autoload.php';
$app = new think\App('/www/wwwroot/new.dzyjzj.com/');
$app->initialize();

use think\facade\Db;

$ts = date('Ymd_His');
$tmpSql = "/tmp/sp_admin_node_pid66_before_announcement_{$ts}.sql";
$tmpJson = "/tmp/sp_admin_node_pid66_before_announcement_{$ts}.json";

if (Db::query("SHOW TABLES LIKE 'sp_announcement'")) {
    echo "ABORT: sp_announcement already exists\n";
    exit(1);
}

$rows = Db::name('admin_node')->where('pid', 66)->select()->toArray();
$lines = ["-- backup sp_admin_node pid=66 before announcement menu ({$ts})", "SET NAMES utf8mb4;"];
foreach ($rows as $r) {
    $cols = array_keys($r);
    $vals = array_map(function ($v) {
        if ($v === null) return 'NULL';
        return "'" . str_replace(["\\", "'"], ["\\\\", "\\'"], (string) $v) . "'";
    }, array_values($r));
    $lines[] = "INSERT INTO `sp_admin_node` (`" . implode('`,`', $cols) . "`) VALUES (" . implode(',', $vals) . ");";
}
file_put_contents($tmpSql, implode("\n", $lines) . "\n");
file_put_contents($tmpJson, json_encode($rows, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT) . "\n");
echo "BACKUP_ROWS=" . count($rows) . "\n";
echo "BACKUP_SQL={$tmpSql}\n";
echo "BACKUP_JSON={$tmpJson}\n";

$sqlText = file_get_contents('/www/wwwroot/new.dzyjzj.com/database/announcement_20261026_create.sql');
$sqlText = preg_replace('/^\s*--.*$/m', '', $sqlText);
$parts = preg_split('/;\s*(?:\r?\n|$)/', $sqlText);
foreach ($parts as $p) {
    $p = trim($p);
    if ($p === '') continue;
    Db::execute($p);
    echo 'EXEC_OK: ' . mb_substr(preg_replace('/\s+/', ' ', $p), 0, 60) . "\n";
}

echo "TABLE=" . (Db::query("SHOW TABLES LIKE 'sp_announcement'") ? 'yes' : 'no') . "\n";
$node = Db::name('admin_node')->where('component', 'announcement/index')->find();
if ($node) {
    echo "NODE_ID={$node['id']} PID={$node['pid']} NAME={$node['name']} PATH={$node['path']}\n";
} else {
    echo "NODE=missing\n";
}
$cols = Db::query("SHOW COLUMNS FROM sp_announcement");
echo "COLUMNS=" . implode(',', array_column($cols, 'Field')) . "\n";
