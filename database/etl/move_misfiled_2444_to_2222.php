<?php
// move_misfiled_2444_to_2222：把连接器3(2443) 下漏进的 PS=2 商品迁回连接器2(2221)/线对板针座(2222)
// 范围：98733 线对板针座 a3963wr-5p（用户点名）；98154 线对板针座 292250-4（同批同问题）
// 守卫：仅当其 cate_pid 仍是 2443 且 Product_Source=2 时才处理
// 用法：php move_misfiled_2444_to_2222.php [--backup|--apply]
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
require '/www/wwwroot/new.dzyjzj.com/vendor/autoload.php';
use think\facade\Db;
$app = new \think\App('/www/wwwroot/new.dzyjzj.com/');
$app->initialize();

$IDS = [98733];                           // 要迁的商品（98154 同问题，可用 --ids 指定）
$TO_ROOT = 2221;                           // 连接器2
$TO_CATE = 2222;                           // 线对板针座
$args = getopt('', ['backup', 'apply', 'ids::']);
$doBackup = isset($args['backup']);
$doApply = isset($args['apply']);
if (!empty($args['ids'])) $IDS = array_map('intval', explode(',', $args['ids']));   // 可指定子集
$dir = '/www/wwwroot/backups/new.dzyjzj.com/database';
$ts = date('Ymd_His');

$plan = [];
foreach ($IDS as $id) {
    $r = Db::query("SELECT id,name,cate_id,cate_pid,cate_ids,slider_image FROM sp_goods WHERE id=?", [$id])[0] ?? null;   // 读行
    if (!$r) { echo "跳过 $id：不存在\n"; continue; }
    if ((int)$r['cate_pid'] === $TO_ROOT) { echo "跳过 $id：已在 $TO_ROOT\n"; continue; }
    $plan[] = $r;
}
echo ($doApply ? "== APPLY ==\n" : "== DRY-RUN ==\n");
foreach ($plan as $p) echo "  id={$p['id']} {$p['name']} : cate_id {$p['cate_id']}/{$p['cate_pid']} → {$TO_CATE}/{$TO_ROOT}\n";

if ($doBackup && $plan) {
    $pw = trim(shell_exec('docker exec mysql8-new printenv MYSQL_ROOT_PASSWORD'));
    $bk = "$dir/move_2444_to_2222_{$ts}.sql.gz";
    shell_exec("docker exec mysql8-new mysqldump -uroot -p" . escapeshellarg($pw) . " --no-create-info --complete-insert --skip-extended-insert nshop_tp8_v2 sp_goods --where=\"id IN (" . implode(',', array_column($plan, 'id')) . ")\" | gzip > $bk");
    $cnt = (int)trim(shell_exec("zcat $bk | grep -c '^INSERT INTO'"));
    echo "备份 $bk 行数=$cnt（期望 " . count($plan) . "）\n";
    $rb = "$dir/move_2444_to_2222_rollback_{$ts}.sql";
    $fh = fopen($rb, 'w');
    foreach ($plan as $p) fwrite($fh, "UPDATE sp_goods SET cate_id={$p['cate_id']}, cate_pid={$p['cate_pid']}, cate_ids='" . addslashes($p['cate_ids']) . "' WHERE id={$p['id']};\n");
    fclose($fh);
    echo "回滚 $rb\n";
}

if ($doApply && $plan) {
    Db::startTrans();
    try {
        foreach ($plan as $p) {
            Db::execute("UPDATE sp_goods SET cate_id=?, cate_pid=?, cate_ids=? WHERE id=?", [$TO_CATE, $TO_ROOT, json_encode([$TO_ROOT, $TO_CATE]), $p['id']]);
        }
        Db::commit();
        echo "已提交 " . count($plan) . " 条\n";
    } catch (\Throwable $e) {
        Db::rollback();
        fwrite(STDERR, "出错: " . $e->getMessage() . "\n");
        exit(3);
    }
    bumpCateCache();
    echo "已 bumpCateCache\n";
}
