<?php
// fix_ps2_cross_roots：把错放在连接器3~7 下的 PS=2 商品全部迁回连接器2(2221)的同名二级
// 规则：按商品当前二级名称，找 2221 下同名二级；「FFC/FPC」并入 2221 的「FFC/FPC连接器」(2231)
// 不新建二级、不挂根：找不到同名的一律报错停下（本次已确认全部可映射）
// 用法：php fix_ps2_cross_roots.php [--backup|--apply|--limit=1]   （backup 用 root，apply 用 www）
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
require '/www/wwwroot/new.dzyjzj.com/vendor/autoload.php';
use think\facade\Db;
$app = new \think\App('/www/wwwroot/new.dzyjzj.com/');
$app->initialize();

$TO_ROOT = 2221;                                                                    // 连接器2
$ALIAS = ['FFC/FPC' => 'FFC/FPC连接器'];                                              // 名称别名
$args = getopt('', ['backup', 'apply', 'limit::']);
$doBackup = isset($args['backup']);
$doApply = isset($args['apply']);
$limit = isset($args['limit']) ? (int)$args['limit'] : 0;
$dir = '/www/wwwroot/backups/new.dzyjzj.com/database';
$ts = date('Ymd_His');

// 2221 下二级：名称 → id
$map2221 = [];
foreach (Db::name('goods_cate')->where('pid', $TO_ROOT)->field('id,name')->select()->toArray() as $r) $map2221[$r['name']] = (int)$r['id'];

// 取违规：PS=2 且所在根不是 2221
$bad = Db::query("SELECT g.id,g.name,g.cate_id,g.cate_pid,g.cate_ids,c.name cname
    FROM sp_goods g JOIN sp_goods_cate c ON c.id=g.cate_id
    WHERE g.is_del=2 AND g.Product_Source=2 AND g.cate_pid IN (409,2443,2665,2666,3109,3110) ORDER BY g.cate_pid, g.cate_id, g.id");
$plan = [];
$unmapped = [];
foreach ($bad as $b) {
    $nm = $ALIAS[$b['cname']] ?? $b['cname'];                                       // 别名归一
    if (!isset($map2221[$nm])) { $unmapped[$b['cname']] = ($unmapped[$b['cname']] ?? 0) + 1; continue; }
    $plan[] = [
        'id' => (int)$b['id'],
        'name' => $b['name'],
        'cname' => $b['cname'],
        'old_cate_id' => (int)$b['cate_id'],
        'old_cate_pid' => (int)$b['cate_pid'],
        'old_cate_ids' => $b['cate_ids'],
        'new_cate_id' => $map2221[$nm],
    ];
}
if ($unmapped) { fwrite(STDERR, "有无法映射的二级，停止: " . json_encode($unmapped, JSON_UNESCAPED_UNICODE) . "\n"); exit(1); }
if ($limit > 0) $plan = array_slice($plan, 0, $limit);

$byTarget = [];
foreach ($plan as $p) $byTarget[$p['cname'] . '→' . $p['new_cate_id']] = ($byTarget[$p['cname'] . '→' . $p['new_cate_id']] ?? 0) + 1;
echo ($doApply ? "== APPLY ==\n" : "== DRY-RUN ==\n");
echo "待迁移: " . count($plan) . "\n";
foreach ($byTarget as $k => $n) echo "  $k : $n\n";
foreach (array_slice($plan, 0, 5) as $p) echo "  id={$p['id']} {$p['old_cate_ids']} → [2221,{$p['new_cate_id']}] | " . mb_substr($p['name'], 0, 36) . "\n";

if ($doBackup && $plan) {
    $pw = trim(shell_exec('docker exec mysql8-new printenv MYSQL_ROOT_PASSWORD'));
    $bk = "$dir/fix_ps2_cross_{$ts}.sql.gz";
    shell_exec("docker exec mysql8-new mysqldump -uroot -p" . escapeshellarg($pw) . " --no-create-info --complete-insert --skip-extended-insert nshop_tp8_v2 sp_goods --where=\"id IN (" . implode(',', array_column($plan, 'id')) . ")\" | gzip > $bk");
    $cnt = (int)trim(shell_exec("zcat $bk | grep -c '^INSERT INTO'"));
    echo "备份 $bk 行数=$cnt（期望 " . count($plan) . "）\n";
    if ($cnt !== count($plan)) { fwrite(STDERR, "备份行数不符，停止\n"); exit(2); }
    $rb = "$dir/fix_ps2_cross_rollback_{$ts}.sql";
    $fh = fopen($rb, 'w');
    foreach ($plan as $p) fwrite($fh, "UPDATE sp_goods SET cate_id={$p['old_cate_id']}, cate_pid={$p['old_cate_pid']}, cate_ids='" . addslashes($p['old_cate_ids']) . "' WHERE id={$p['id']}; -- " . addslashes($p['name']) . "\n");
    fclose($fh);
    echo "回滚 $rb\n";
}

if ($doApply && $plan) {
    $n = 0;
    foreach (array_chunk($plan, 200) as $chunk) {
        Db::startTrans();
        try {
            foreach ($chunk as $p) {
                Db::execute("UPDATE sp_goods SET cate_id=?, cate_pid=?, cate_ids=? WHERE id=?", [$p['new_cate_id'], $TO_ROOT, json_encode([$TO_ROOT, $p['new_cate_id']]), $p['id']]);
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
