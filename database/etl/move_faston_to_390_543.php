<?php
// move_faston_to_390_543：把连接器根下错放的「插片插簧端子 / 快拆式端子」迁到 390(端子)/543(插片插簧端子)
// 第一轮（88 条）：2665/2738 关键词 FASTON/快速断开/全绝缘/250系列(79) + 2221 显式 9 条
// 第二轮（48 条，2026-12-01 用户确认）：关键词补「快拆式/快速插接/插片式/接线端子, 母」
//   ① 2665/2738 全部 40 条（PS=4）
//   ② 3109 的 8 条：319051 319067 319288 319403 319540 319552 319623 322041
//   排除：插片式触点/外壳（连接器配件）、快拆式电缆 317790
// 做法：cate_id=543, cate_pid=390, cate_ids='[390,543]'
// 用法：php move_faston_to_390_543.php [--backup|--apply] [--limit=1]   （backup 用 root，apply 用 www）
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
require '/www/wwwroot/new.dzyjzj.com/vendor/autoload.php';
use think\facade\Db;
$app = new \think\App('/www/wwwroot/new.dzyjzj.com/');
$app->initialize();

$TO_CATE = 543;                                                                   // 插片插簧端子
$TO_ROOT = 390;                                                                   // 端子
$KW = "(name LIKE '%快拆式%' OR name LIKE '%快速插接%' OR name LIKE '%插片式%' OR name LIKE '%接线端子, 母%' OR name LIKE '%接线端子，母%')";   // 第二轮关键词
$EXPLICIT_3109 = [319051, 319067, 319288, 319403, 319540, 319552, 319623, 322041];  // 3109 下确认的 8 条

$args = getopt('', ['backup', 'apply', 'limit::']);
$doBackup = isset($args['backup']);
$doApply = isset($args['apply']);
$limit = isset($args['limit']) ? (int)$args['limit'] : 0;
$dir = '/www/wwwroot/backups/new.dzyjzj.com/database';
$ts = date('Ymd_His');

// ① 2665/2738 关键词命中（PS=4 的整批）
$rows = Db::query("SELECT id,name,cate_id,cate_pid,cate_ids FROM sp_goods
    WHERE is_del=2 AND cate_pid=2665 AND cate_id=2738 AND $KW ORDER BY id");
// ② 3109 显式 8 条（校验确实还在 3109 下）
$explicit = Db::query("SELECT id,name,cate_id,cate_pid,cate_ids FROM sp_goods
    WHERE is_del=2 AND cate_pid=3109 AND id IN (" . implode(',', $EXPLICIT_3109) . ") ORDER BY id");
if (count($explicit) !== count($EXPLICIT_3109)) {
    fwrite(STDERR, "3109 显式 id 有缺失（期望 " . count($EXPLICIT_3109) . "，实际 " . count($explicit) . "），停止\n");
    exit(1);
}

// ③ 合并且排除「外壳/电缆/触点」类（避免误迁连接器配件）
$byId = [];
foreach (array_merge($rows, $explicit) as $r) $byId[(int)$r['id']] = $r;
$plan = [];
foreach ($byId as $r) {
    if (preg_match('/外壳|电缆|触点/u', $r['name'])) continue;                                      // 守卫：配件类不迁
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
echo "待迁移: " . count($plan) . "（2665/2738 关键词 " . count($rows) . " + 3109 显式 " . count($explicit) . "）\n";
foreach (array_slice($plan, 0, 6) as $p) echo "  id={$p['id']} {$p['old_cate_ids']} → [390,543] | " . mb_substr($p['name'], 0, 42) . "\n";

// ④ 备份 + 回滚
if ($doBackup && $plan) {
    $pw = trim(shell_exec('docker exec mysql8-new printenv MYSQL_ROOT_PASSWORD'));
    $bk = "$dir/move_faston2_goods_{$ts}.sql.gz";
    shell_exec("docker exec mysql8-new mysqldump -uroot -p" . escapeshellarg($pw) . " --no-create-info --complete-insert --skip-extended-insert nshop_tp8_v2 sp_goods --where=\"id IN (" . implode(',', array_column($plan, 'id')) . ")\" | gzip > $bk");
    $cnt = (int)trim(shell_exec("zcat $bk | grep -c '^INSERT INTO'"));
    echo "备份 $bk 行数=$cnt（期望 " . count($plan) . "）\n";
    if ($cnt !== count($plan)) { fwrite(STDERR, "备份行数不符，停止\n"); exit(2); }
    $rb = "$dir/move_faston2_rollback_{$ts}.sql";
    $fh = fopen($rb, 'w');
    fwrite($fh, "-- 回滚 " . date('Y-m-d H:i:s') . "\n");
    foreach ($plan as $p) {
        fwrite($fh, "UPDATE sp_goods SET cate_id={$p['old_cate_id']}, cate_pid={$p['old_cate_pid']}, cate_ids='" . addslashes($p['old_cate_ids']) . "' WHERE id={$p['id']}; -- " . addslashes($p['name']) . "\n");
    }
    fclose($fh);
    echo "回滚 $rb\n";
}

// ⑤ 执行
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
