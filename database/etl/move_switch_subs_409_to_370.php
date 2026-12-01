<?php
// move_switch_subs_409_to_370：把「连接器(409)」误挂的开关/继电器二级整体改挂到「按键开关(370)」
// 改动三处，保证分类树与商品归属一致：
//   1) sp_goods_cate: 这些二级的 pid 409 → 370
//   2) sp_goods:       这些二级下商品的 cate_pid 409 → 370
//   3) sp_goods:       cate_ids 里的 409 → 370（仅对这些商品）
// 涉及二级：721 指轮/滚轮开关, 722 翘板开关, 723 钥匙锁开关, 724 磁簧开关, 725 限位开关,
//          726 开关配件, 727 其他开关, 728 接触器, 729 固态继电器, 730 延迟继电器,
//          731 信号继电器, 732 继电器配件, 733 光MOS继电器, 734 其他继电器, 735 总线开关, 736 以太网开关
// 用法：php move_switch_subs_409_to_370.php [--backup|--apply] [--limit=1]   （backup 用 root，apply 用 www）
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
require '/www/wwwroot/new.dzyjzj.com/vendor/autoload.php';
use think\facade\Db;
$app = new \think\App('/www/wwwroot/new.dzyjzj.com/');
$app->initialize();

$SUBS = [721, 722, 723, 724, 725, 726, 727, 728, 729, 730, 731, 732, 733, 734, 735, 736];  // 要改挂的二级
$TO_ROOT = 370;                                                                          // 新父根
$args = getopt('', ['backup', 'apply', 'limit::']);
$doBackup = isset($args['backup']);
$doApply = isset($args['apply']);
$limit = isset($args['limit']) ? (int)$args['limit'] : 0;

// 校验：这些二级当前确实挂在 409 下，避免误改
$subInfo = Db::name('goods_cate')->whereIn('id', $SUBS)->field('id,pid,name,path')->select()->toArray();
// 只允许 pid 为 409（待改）或 370（已改过，支持中断后重跑），其它值一律报错
$badSubs = array_filter($subInfo, fn($s) => !in_array((int)$s['pid'], [409, 370], true));
if ($badSubs) {
    fwrite(STDERR, "以下二级不在 409 下，停止: " . json_encode(array_column($badSubs, 'id')) . "\n");
    exit(1);
}

// 取这些二级下的商品
$rows = Db::query("SELECT id,name,cate_id,cate_pid,cate_ids FROM sp_goods
    WHERE is_del=2 AND cate_id IN (" . implode(',', $SUBS) . ") ORDER BY id");
$plan = [];
foreach ($rows as $r) {
    $ids = json_decode($r['cate_ids'], true) ?: [];          // 解析 cate_ids
    $newIds = [];
    foreach ($ids as $cid) {
        $cid = (int)$cid;
        $newIds[] = ($cid === 409) ? $TO_ROOT : $cid;         // 把 409 换成 370
    }
    if (!in_array($TO_ROOT, $newIds, true)) array_unshift($newIds, $TO_ROOT);
    // 已处于目标状态的行不再计入（幂等：复跑 dry-run 应为 0）
    if ((int)$r['cate_pid'] === $TO_ROOT && !in_array(409, array_map('intval', $ids), true)) {
        continue;
    }
    $plan[] = [
        'id' => (int)$r['id'],
        'name' => $r['name'],
        'old_cate_pid' => (int)$r['cate_pid'],
        'old_cate_ids' => $r['cate_ids'],
        'new_cate_pid' => $TO_ROOT,
        'new_cate_ids' => json_encode(array_values(array_unique($newIds))),
    ];
}
if ($limit > 0) $plan = array_slice($plan, 0, $limit);

echo ($doApply ? "== APPLY ==\n" : "== DRY-RUN ==\n");
echo "二级改挂: " . count($subInfo) . " 个；涉及商品: " . count($plan) . " 条\n";
foreach ($subInfo as $s) echo "  {$s['id']} {$s['name']}  pid 409 → 370\n";
foreach (array_slice($plan, 0, 5) as $p) echo "  商品 id={$p['id']} cate_pid {$p['old_cate_pid']}→370 cate_ids {$p['old_cate_ids']} → {$p['new_cate_ids']}\n";

$dir = '/www/wwwroot/backups/new.dzyjzj.com/database';
$ts = date('Ymd_His');

if ($doBackup && $plan) {
    $pw = trim(shell_exec('docker exec mysql8-new printenv MYSQL_ROOT_PASSWORD'));
    $ids = implode(',', array_column($plan, 'id'));
    // 备份商品行
    $bk = "$dir/move_switch_subs_goods_{$ts}.sql.gz";
    shell_exec("docker exec mysql8-new mysqldump -uroot -p" . escapeshellarg($pw) . " --no-create-info --complete-insert --skip-extended-insert nshop_tp8_v2 sp_goods --where=\"id IN ($ids)\" | gzip > $bk");
    $cnt = (int)trim(shell_exec("zcat $bk | grep -c '^INSERT INTO'"));
    // 备份这些二级分类行（pid 要改）
    $bk2 = "$dir/move_switch_subs_cate_{$ts}.sql.gz";
    shell_exec("docker exec mysql8-new mysqldump -uroot -p" . escapeshellarg($pw) . " --no-create-info --complete-insert --skip-extended-insert nshop_tp8_v2 sp_goods_cate --where=\"id IN (" . implode(',', $SUBS) . ")\" | gzip > $bk2");
    $cnt2 = (int)trim(shell_exec("zcat $bk2 | grep -c '^INSERT INTO'"));
    echo "商品备份 $bk 行数=$cnt（期望 " . count($plan) . "）\n分类备份 $bk2 行数=$cnt2（期望 " . count($SUBS) . "）\n";
    if ($cnt !== count($plan) || $cnt2 !== count($SUBS)) { fwrite(STDERR, "备份行数不符，停止\n"); exit(2); }
    // 回滚：先还原二级 pid，再逐条还原商品
    $rb = "$dir/move_switch_subs_rollback_{$ts}.sql";
    $fh = fopen($rb, 'w');
    fwrite($fh, "-- 回滚 " . date('Y-m-d H:i:s') . "\n");
    foreach ($subInfo as $s) fwrite($fh, "UPDATE sp_goods_cate SET pid=409, path='" . addslashes($s['path']) . "' WHERE id={$s['id']};\n");
    foreach ($plan as $p) {
        fwrite($fh, "UPDATE sp_goods SET cate_pid={$p['old_cate_pid']}, cate_ids='" . addslashes($p['old_cate_ids']) . "' WHERE id={$p['id']}; -- " . addslashes($p['name']) . "\n");
    }
    fclose($fh);
    echo "回滚 $rb\n";
}

if ($doApply) {
    // 先改二级分类的 pid（分类树），再改商品
    Db::startTrans();
    try {
        $n1 = Db::name('goods_cate')->whereIn('id', $SUBS)->where('pid', 409)->update(['pid' => $TO_ROOT]);
        // path 是「父名/子名」格式，需逐条按新父名重写（否则面包屑仍显示 连接器/xxx）
        $rootName = Db::name('goods_cate')->where('id', $TO_ROOT)->value('name');
        foreach ($subInfo as $s) {
            Db::name('goods_cate')->where('id', (int)$s['id'])->update(['path' => $rootName . '/' . $s['name']]);
        }
        Db::commit();
        echo "分类表已更新 pid: $n1 条，path 已改为「{$rootName}/子名」\n";
    } catch (\Throwable $e) {
        Db::rollback();
        fwrite(STDERR, "分类表更新失败: " . $e->getMessage() . "\n");
        exit(3);
    }
    // 商品分批事务
    $n = 0;
    foreach (array_chunk($plan, 200) as $chunk) {
        Db::startTrans();
        try {
            foreach ($chunk as $p) {
                Db::execute("UPDATE sp_goods SET cate_pid=?, cate_ids=? WHERE id=?", [$p['new_cate_pid'], $p['new_cate_ids'], $p['id']]);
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
