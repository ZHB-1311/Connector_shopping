<?php
// move_ps27_to_roots：把 Product_Source 2~7 但不在 409/390/370/410 四根之下的商品，按规则改挂到四根下
// 规则（用户 2026-12-01 确认 A 方案）：
//   77 接线端子(429)        → 409 连接器 / 496 插拔式接线端子
//   34 板对板连接器(86)     → 409 连接器 / 660 板对板与夹层连接器
//   347 欧式插座(12)        → 409 连接器 / 489 DIN41612连接器
//   369 商品信息默认分类(3) → 409 连接器 / 624 存储卡和 SIM 卡连接器
//   22 开关按键(cate_id=227) → 370 按键开关 / 556 船型开关
//   22 开关按键(cate_id=22, 名称含轻触) → 370 按键开关 / 551 轻触开关
// 老根 77/34/347 不清空，只移出 PS2~7 的商品，剩余老商品保持不动。
// 用法：
//   php move_ps27_to_roots.php                  → dry-run
//   php move_ps27_to_roots.php --backup         → 生成备份+回滚（需 root，备份走 mysqldump）
//   php move_ps27_to_roots.php --apply [--limit=1] → 分批事务执行（需 www）
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
require '/www/wwwroot/new.dzyjzj.com/vendor/autoload.php';
use think\facade\Db;
$app = new \think\App('/www/wwwroot/new.dzyjzj.com/');
$app->initialize();

$ALLOWED = [409, 390, 370, 410];                 // 允许的四个根
$args = getopt('', ['backup', 'apply', 'limit::']);
$doBackup = isset($args['backup']);
$doApply = isset($args['apply']);
$limit = isset($args['limit']) ? (int)$args['limit'] : 0;

// 规则表：按 (老根, 原 cate_id) 决定目标根 + 目标二级
$RULES = [
    [77, 77, 409, 496],
    [34, 34, 409, 660],
    [347, 347, 409, 489],
    [369, 369, 409, 624],
    [22, 227, 370, 556],
    [22, 22, 370, 551],
];

$plan = [];
foreach ($RULES as [$oldRoot, $oldCate, $newRoot, $newCate]) {
    $rows = Db::query("SELECT id,name,cate_id,cate_pid,cate_ids FROM sp_goods
        WHERE is_del=2 AND Product_Source BETWEEN 2 AND 7 AND cate_id=?
          AND NOT JSON_CONTAINS(cate_ids, '409') AND NOT JSON_CONTAINS(cate_ids, '390')
          AND NOT JSON_CONTAINS(cate_ids, '370') AND NOT JSON_CONTAINS(cate_ids, '410')",
        [$oldCate]);
    foreach ($rows as $r) {
        $plan[] = [
            'id' => (int)$r['id'],
            'name' => $r['name'],
            'old_cate_id' => (int)$r['cate_id'],
            'old_cate_pid' => (int)$r['cate_pid'],
            'old_cate_ids' => $r['cate_ids'],
            'new_cate_id' => $newCate,
            'new_cate_pid' => $newRoot,
            'new_cate_ids' => json_encode([$newRoot, $newCate]),
        ];
    }
}
// 去重（防两条规则重复命中）
$seen = [];
$plan = array_values(array_filter($plan, function ($p) use (&$seen) {
    if (isset($seen[$p['id']])) return false;
    $seen[$p['id']] = 1;
    return true;
}));
if ($limit > 0) $plan = array_slice($plan, 0, $limit);

// 汇总
$byRule = [];
foreach ($plan as $p) {
    $k = $p['old_cate_id'] . '→' . $p['new_cate_pid'] . '/' . $p['new_cate_id'];   // 规则键，便于核对
    $byRule[$k] = ($byRule[$k] ?? 0) + 1;                                           // 计数
}
echo ($doApply ? "== APPLY ==\n" : "== DRY-RUN ==\n");
echo "命中: " . count($plan) . "\n";
foreach ($byRule as $k => $n) echo "  $k : $n\n";
foreach (array_slice($plan, 0, 6) as $p) echo "  id={$p['id']} {$p['old_cate_ids']} → {$p['new_cate_ids']} | " . mb_substr($p['name'], 0, 30) . "\n";

// 每个老根的「保留」数：PS2~7 中仍留在老根的（应为 0）＋ 老商品（PS=1 等）
foreach ([77, 34, 347, 369] as $r) {
    $stay = Db::query("SELECT COUNT(*) c FROM sp_goods WHERE is_del=2 AND cate_id=? AND Product_Source BETWEEN 2 AND 7", [$r])[0]['c'];
    $keep = Db::query("SELECT COUNT(*) c FROM sp_goods WHERE is_del=2 AND cate_id=? AND Product_Source NOT BETWEEN 2 AND 7", [$r])[0]['c'];
    echo "  老根 $r: PS2~7 仍在该根=$stay（移完后应为 0）；非 PS2~7 保留=$keep\n";
}

if ($doBackup && $plan) {
    $dir = '/www/wwwroot/backups/new.dzyjzj.com/database';
    $ts = date('Ymd_His');
    $pw = trim(shell_exec('docker exec mysql8-new printenv MYSQL_ROOT_PASSWORD'));
    $ids = implode(',', array_column($plan, 'id'));
    $bk = "$dir/move_ps27_roots_goods_{$ts}.sql.gz";
    shell_exec("docker exec mysql8-new mysqldump -uroot -p" . escapeshellarg($pw) . " --no-create-info --complete-insert --skip-extended-insert nshop_tp8_v2 sp_goods --where=\"id IN ($ids)\" | gzip > $bk");
    $cnt = (int)trim(shell_exec("zcat $bk | grep -c '^INSERT INTO'"));
    echo "备份 $bk 行数=$cnt（期望 " . count($plan) . "）\n";
    if ($cnt !== count($plan)) { fwrite(STDERR, "备份行数不符，停止\n"); exit(2); }
    $rb = "$dir/move_ps27_roots_rollback_{$ts}.sql";
    $fh = fopen($rb, 'w');
    fwrite($fh, "-- 回滚 " . date('Y-m-d H:i:s') . "\n");
    foreach ($plan as $p) {
        fwrite($fh, "UPDATE sp_goods SET cate_id={$p['old_cate_id']}, cate_pid={$p['old_cate_pid']}, cate_ids='" . addslashes($p['old_cate_ids']) . "' WHERE id={$p['id']}; -- " . addslashes($p['name']) . "\n");
    }
    fclose($fh);
    echo "回滚 $rb\n";
}

if ($doApply && $plan) {
    $n = 0;
    foreach (array_chunk($plan, 200) as $chunk) {
        Db::startTrans();
        try {
            foreach ($chunk as $p) {
                Db::execute("UPDATE sp_goods SET cate_id=?, cate_pid=?, cate_ids=? WHERE id=?", [$p['new_cate_id'], $p['new_cate_pid'], $p['new_cate_ids'], $p['id']]);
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
