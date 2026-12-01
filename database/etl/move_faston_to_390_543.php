<?php
// move_faston_to_390_543：把连接器根下错放的「插片插簧端子」类商品迁到 390(端子)/543(插片插簧端子)
// 范围（用户 2026-12-01 确认 88 条）：
//   ① 根 2665 下 2738「压接端子/焊接端子和接片」中名称含 FASTON/快速断开/全绝缘/250系列 的全部（79 条）
//   ② 根 2221 下明确是 FASTON/全绝缘端子本体的 9 条（人工过目，排除外壳/护套/圆柱连接器/Wago 250系列）
// 做法：cate_id=543, cate_pid=390, cate_ids='[390,543]'
// 用法：php move_faston_to_390_543.php [--backup|--apply] [--limit=1]   （backup 用 root，apply 用 www）
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
require '/www/wwwroot/new.dzyjzj.com/vendor/autoload.php';
use think\facade\Db;
$app = new \think\App('/www/wwwroot/new.dzyjzj.com/');
$app->initialize();

$TO_CATE = 543;                                                                   // 插片插簧端子
$TO_ROOT = 390;                                                                   // 端子
$EXPLICIT = [87498, 88189, 88263, 90146, 90976, 90988, 91543, 91878, 303076];      // 人工确认的 9 条

$args = getopt('', ['backup', 'apply', 'limit::']);
$doBackup = isset($args['backup']);
$doApply = isset($args['apply']);
$limit = isset($args['limit']) ? (int)$args['limit'] : 0;
$dir = '/www/wwwroot/backups/new.dzyjzj.com/database';
$ts = date('Ymd_His');

// ① 圈定：2738 下关键词命中 + 显式 9 条
$kwCond = "(name LIKE '%FASTON%' OR name LIKE '%快速断开%' OR name LIKE '%全绝缘%' OR name LIKE '%250系列%')";   // 关键词
$rows = Db::query("SELECT id,name,cate_id,cate_pid,cate_ids FROM sp_goods
    WHERE is_del=2 AND cate_id=2738 AND cate_pid=2665 AND $kwCond ORDER BY id");
$explicit = Db::query("SELECT id,name,cate_id,cate_pid,cate_ids FROM sp_goods
    WHERE is_del=2 AND id IN (" . implode(',', $EXPLICIT) . ") ORDER BY id");

// ② 去重合并，并校验每条都属于连接器体系（cate_pid 在 409/2221/2443/2665/2666/3109/3110）
$byId = [];
foreach (array_merge($rows, $explicit) as $r) $byId[(int)$r['id']] = $r;
$plan = [];
foreach ($byId as $r) {
    if (!in_array((int)$r['cate_pid'], [409, 2221, 2443, 2665, 2666, 3109, 3110], true)) continue;   // 守卫
    $plan[] = [
        'id' => (int)$r['id'],
        'name' => $r['name'],
        'old_cate_id' => (int)$r['cate_id'],
        'old_cate_pid' => (int)$r['cate_pid'],
        'old_cate_ids' => $r['cate_ids'],
    ];
}
if ($limit > 0) $plan = array_slice($plan, 0, $limit);

echo ($doApply ? "== APPLY ==\n" : "== DRY-RUN ==\n");
echo "待迁移: " . count($plan) . "（2738 关键词 " . count($rows) . " + 显式 " . count($explicit) . "）\n";
foreach (array_slice($plan, 0, 6) as $p) echo "  id={$p['id']} {$p['old_cate_ids']} → [390,543] | " . mb_substr($p['name'], 0, 42) . "\n";

// ③ 备份 + 回滚
if ($doBackup && $plan) {
    $pw = trim(shell_exec('docker exec mysql8-new printenv MYSQL_ROOT_PASSWORD'));
    $bk = "$dir/move_faston_goods_{$ts}.sql.gz";
    shell_exec("docker exec mysql8-new mysqldump -uroot -p" . escapeshellarg($pw) . " --no-create-info --complete-insert --skip-extended-insert nshop_tp8_v2 sp_goods --where=\"id IN (" . implode(',', array_column($plan, 'id')) . ")\" | gzip > $bk");
    $cnt = (int)trim(shell_exec("zcat $bk | grep -c '^INSERT INTO'"));
    echo "备份 $bk 行数=$cnt（期望 " . count($plan) . "）\n";
    if ($cnt !== count($plan)) { fwrite(STDERR, "备份行数不符，停止\n"); exit(2); }
    $rb = "$dir/move_faston_rollback_{$ts}.sql";
    $fh = fopen($rb, 'w');
    fwrite($fh, "-- 回滚 " . date('Y-m-d H:i:s') . "\n");
    foreach ($plan as $p) {
        fwrite($fh, "UPDATE sp_goods SET cate_id={$p['old_cate_id']}, cate_pid={$p['old_cate_pid']}, cate_ids='" . addslashes($p['old_cate_ids']) . "' WHERE id={$p['id']}; -- " . addslashes($p['name']) . "\n");
    }
    fclose($fh);
    echo "回滚 $rb\n";
}

// ④ 执行
if ($doApply && $plan) {
    $n = 0;
    foreach (array_chunk($plan, 200) as $chunk) {
        Db::startTrans();
        try {
            foreach ($chunk as $p) {
                Db::execute("UPDATE sp_goods SET cate_id=?, cate_pid=?, cate_ids=? WHERE id=?", [$TO_CATE, $TO_ROOT, json_encode([$TO_ROOT, $TO_CATE]), $p['id']]);
                $n++;
            }
            Db::commit();
            echo "已提交 $n\n";
        } catch (\Throwable $e) {
            Db::rollback();
            fwrite(STDERR, "出错: " . $e->getMessage() . "\n");
            exit(3);
        }
    }
    bumpCateCache();
    echo "完成 $n，已 bumpCateCache\n";
}
