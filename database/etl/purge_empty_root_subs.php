<?php
// purge_empty_root_subs：删除指定根下前台可见商品数为 0 的二级分类
//   用法：php purge_empty_root_subs.php [--root=2443] [--backup|--apply]   （backup 用 root，apply 用 www）
// 判定：cateLiveCounts 同口径（cate_ids 展开 + is_show=1 + is_del=2）为 0
// 强制拦截：任何商品行（含隐藏/下架）仍引用该分类、或有三级子类、或被其它业务表引用 → 跳过不删
// 用法：php purge_empty_2221_subs.php [--backup|--apply]   （backup 用 root，apply 用 www）
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
require '/www/wwwroot/new.dzyjzj.com/vendor/autoload.php';
use think\facade\Db;
$app = new \think\App('/www/wwwroot/new.dzyjzj.com/');
$app->initialize();

$args = getopt('', ['root:', 'backup', 'apply']);
$ROOT = (int)($args['root'] ?? 2221);                              // 目标根（默认 连接器2）
$rootRow = Db::name('goods_cate')->where('id', $ROOT)->field('id,pid,name')->find();
if (!$rootRow || (int)$rootRow['pid'] !== 0) { fwrite(STDERR, "根 $ROOT 不存在或不是一级根，停止\n"); exit(1); }
$doBackup = isset($args['backup']);
$doApply = isset($args['apply']);
$dir = '/www/wwwroot/backups/new.dzyjzj.com/database';
$ts = date('Ymd_His');

// ① 前台实时计数
$live = [];
foreach (Db::query("SELECT jt.cid cid, COUNT(DISTINCT g.id) c FROM sp_goods g, JSON_TABLE(g.cate_ids,'\$[*]' COLUMNS(cid INT PATH '\$')) jt WHERE g.is_show=1 AND g.is_del=2 GROUP BY jt.cid") as $r) $live[(int)$r['cid']] = (int)$r['c'];

// ② 挑出零分类，并逐条做引用校验
$all = Db::name('goods_cate')->where('pid', $ROOT)->select()->toArray();   // 2221 全部二级
$zero = [];                                                              // 待删
$skip = [];                                                              // 跳过原因
$refTables = ['sp_article' => 'cate_id', 'sp_cate_source_map' => 'cate_id', 'sp_chat_word' => 'cate_id',
    'sp_com_images' => 'cate_id', 'sp_goods_rule_selected' => 'category_id', 'sp_goods_rule_tpl' => 'cid',
    'sp_integral_activity' => 'cate_id', 'sp_journal' => 'cate_id', 'sp_purchase' => 'cate_id',
    'sp_rule_hq_stage' => 'cate_id', 'sp_seller' => 'cate_id', 'sp_seller_goods_cate_relation' => 'cate_id',
    'sp_seller_join_apply' => 'cate_id', 'sp_supply' => 'cate_id', 'sp_website_block' => 'cate_id'];   // 其它引用表
foreach ($all as $c) {
    $id = (int)$c['id'];
    if (($live[$id] ?? 0) > 0) continue;                                  // 有可见商品，保留
    $raw = Db::query("SELECT COUNT(*) c FROM sp_goods WHERE JSON_CONTAINS(cate_ids, ?)", [(string)$id])[0]['c'];
    if ($raw > 0) { $skip[$id] = "仍被 $raw 条商品(含隐藏)引用"; continue; }  // 任意状态商品引用 → 不删
    $kids = Db::name('goods_cate')->where('pid', $id)->count();
    if ($kids > 0) { $skip[$id] = "有 $kids 个三级子类"; continue; }
    $hit = '';                                                            // 其它表引用
    foreach ($refTables as $t => $col) {
        try { $n = Db::query("SELECT COUNT(*) c FROM `$t` WHERE `$col`=?", [$id])[0]['c']; } catch (\Throwable $e) { continue; }
        if ($n > 0) { $hit .= "$t.$col=$n "; }
    }
    if ($hit !== '') { $skip[$id] = $hit; continue; }
    $zero[] = $c;                                                        // 安全可删
}
echo ($doApply ? "== APPLY ==\n" : "== DRY-RUN ==\n");
echo "根 $ROOT 二级总数: " . count($all) . "；零分类可删: " . count($zero) . "；跳过: " . count($skip) . "\n";
foreach ($skip as $id => $why) echo "  跳过 $id: $why\n";

if (!$zero) exit;

if ($doBackup) {
    $pw = trim(shell_exec('docker exec mysql8-new printenv MYSQL_ROOT_PASSWORD'));
    $ids = implode(',', array_column($zero, 'id'));
    $bk = "$dir/purge_{$ROOT}_subs_{$ts}.sql.gz";
    shell_exec("docker exec mysql8-new mysqldump -uroot -p" . escapeshellarg($pw) . " --no-create-info --complete-insert --skip-extended-insert nshop_tp8_v2 sp_goods_cate --where=\"id IN ($ids)\" | gzip > $bk");
    $cnt = (int)trim(shell_exec("zcat $bk | grep -c '^INSERT INTO'"));
    echo "备份 $bk 行数=$cnt（期望 " . count($zero) . "）\n";
    if ($cnt !== count($zero)) { fwrite(STDERR, "备份行数不符，停止\n"); exit(2); }
    $rb = "$dir/purge_{$ROOT}_subs_rollback_{$ts}.sql";
    file_put_contents($rb, "-- 回滚用：备份文件 $bk\n-- 恢复命令（root）：zcat $bk | docker exec -i mysql8-new mysql -uroot -p\"\$PW\" nshop_tp8_v2\n");
    echo "回滚说明 $rb\n";
}

if ($doApply) {
    $ids = array_column($zero, 'id');
    Db::startTrans();
    try {
        $n = Db::name('goods_cate')->whereIn('id', $ids)->where('pid', $ROOT)->delete();   // 只删该根下的，二次保护
        Db::commit();
        echo "已删除 $n 个二级\n";
    } catch (\Throwable $e) {
        Db::rollback();
        fwrite(STDERR, "删除失败: " . $e->getMessage() . "\n");
        exit(3);
    }
    bumpCateCache();
    echo "已 bumpCateCache\n";
}
