<?php
/**
 * 重建连接器一级结构：新建 连接器2~7（对应 立创/华秋/络盟/贸泽/得捷/云汉），
 * 每个新一级下复制现有「连接器」(409) 的完整二级树，商品按 Product_Source 迁移。
 *
 * 来源映射（用户 2026-12-01 指定）：
 *   PS=2 立创 → 连接器2
 *   PS=3 华秋 → 连接器3
 *   PS=4 络盟 → 连接器4
 *   PS=5 贸泽 → 连接器5
 *   PS=6 得捷 → 连接器6
 *   PS=7 云汉 → 连接器7
 * 原「连接器」(409) 保留（不动其下商品），只做新结构的挂载来源。
 * 立创/华秋重复料号不合并（用户指定全保留）。
 *
 * 用法：
 *   php rebuild_connector_roots.php dry     # 只统计 + 打印映射，不写库
 *   php rebuild_connector_roots.php run     # 执行（先备份由外部完成）
 *   php rebuild_connector_roots.php verify  # 跑完核对
 */
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
use think\facade\Db;

require __DIR__ . '/../../vendor/autoload.php';
$app = new \think\App();
$app->initialize();

const OLD_ROOT = 409;
const SOURCE_MAP = [
    2 => '连接器2',   // 立创
    3 => '连接器3',   // 华秋
    4 => '连接器4',   // 络盟
    5 => '连接器5',   // 贸泽
    6 => '连接器6',   // 得捷
    7 => '连接器7',   // 云汉
];
const BACKUP_DIR = '/www/wwwroot/backups/new.dzyjzj.com/database';

$mode = $argv[1] ?? 'dry';

// ============ ① 现有二级树（整行复制，除 id/pid/计数字段外全带上）============
$subs = Db::name('goods_cate')->where('pid', OLD_ROOT)->order('id')->select()->toArray();
// 复制时这些字段要重置/改写：id 自增、pid 换成新一级、amount/bmount 是商品计数、create/update 用当前时间
const COPY_RESET = ['id', 'pid', 'amount', 'bmount', 'create_time', 'update_time'];
fwrite(STDOUT, "现有二级: " . count($subs) . " 个\n");

// ============ ② 各来源商品数 ============
$psCount = [];
foreach (Db::query("SELECT Product_Source ps, COUNT(*) c FROM sp_goods WHERE cate_pid=" . OLD_ROOT . " GROUP BY Product_Source") as $r) {
    $psCount[(int) $r['ps']] = (int) $r['c'];
}
fwrite(STDOUT, "来源分布: " . json_encode($psCount, JSON_UNESCAPED_UNICODE) . "\n");

// ============ ③ 映射统计 ============
fwrite(STDOUT, "\n=== 计划 ===\n");
$plan = [];
foreach (SOURCE_MAP as $ps => $rootName) {
    $cnt = ($psCount[$ps] ?? 0);
    $plan[$ps] = ['root' => $rootName, 'subs' => count($subs), 'goods' => $cnt];
    fwrite(STDOUT, sprintf("  PS=%d → %-8s 二级 %d 个，迁移商品 %d\n", $ps, $rootName, count($subs), $cnt));
}
$migrate = array_sum(array_column($plan, 'goods'));
$left = ($psCount[1] ?? 0);
fwrite(STDOUT, "  合计迁移 {$migrate} 个商品；留在原「连接器」: {$left} 个（PS=1/其他）\n");
fwrite(STDOUT, "  将新建一级 " . count(SOURCE_MAP) . " 个，二级 " . (count(SOURCE_MAP) * count($subs)) . " 个\n");

if ($mode === 'dry') {
    fwrite(STDOUT, "\n[DRY] 未写库。确认后执行: php rebuild_connector_roots.php run\n");
    exit(0);
}

if ($mode === 'verify') {
    foreach (SOURCE_MAP as $ps => $rootName) {
        $root = Db::name('goods_cate')->where('pid', 0)->where('name', $rootName)->find();
        if (!$root) {
            fwrite(STDOUT, "  {$rootName}: 不存在\n");
            continue;
        }
        $n2 = Db::name('goods_cate')->where('pid', $root['id'])->count();
        $g = Db::name('goods')->where('cate_pid', $root['id'])->count();
        fwrite(STDOUT, sprintf("  %s id=%d 二级=%d 商品=%d\n", $rootName, $root['id'], $n2, $g));
    }
    $old = Db::name('goods')->where('cate_pid', OLD_ROOT)->count();
    fwrite(STDOUT, "  原「连接器」(409) 剩余商品: {$old}\n");
    exit(0);
}

// ============ run ============
$rollback = [];
$rollbackFile = BACKUP_DIR . '/rebuild_connector_rollback_' . date('Ymd_His') . '.sql';
$rb = fopen($rollbackFile, 'w');
fwrite($rb, "-- 连接器一级重构回滚（逐行）\nSET FOREIGN_KEY_CHECKS=0;\n");

$now = date('Y-m-d H:i:s');
$rootIds = [];
$createdCates = [];
$createdRoots = [];

// ① 建 / 取一级
foreach (SOURCE_MAP as $ps => $rootName) {
    $exist = Db::name('goods_cate')->where('pid', 0)->where('name', $rootName)->find();
    if ($exist) {
        $rootIds[$ps] = (int) $exist['id'];
        fwrite(STDOUT, "一级已存在 {$rootName} id={$exist['id']}\n");
        continue;
    }
    $rid = (int) Db::name('goods_cate')->insertGetId([
        'pid' => 0, 'name' => $rootName, 'sort' => 90 + $ps, 'level' => 1, 'path' => '',
        'status' => 1, 'is_recommend' => 2, 'market_enabled' => 1, 'market_pic_required' => 0,
        'language' => 'cn', 'amount' => 0, 'bmount' => 0,
        'create_time' => $now, 'update_time' => $now,
    ]);
    $rootIds[$ps] = $rid;
    $createdRoots[] = $rid;
    fwrite($rb, "DELETE FROM sp_goods_cate WHERE id={$rid};\n");
    fwrite(STDOUT, "新建一级 {$rootName} id={$rid}\n");
}

// ② 每个一级下复制二级树（记录 旧二级id → 新二级id）
$subMap = [];   // ps => [oldSubId => newSubId]
foreach ($rootIds as $ps => $rid) {
    $subMap[$ps] = [];
    foreach ($subs as $s) {
        // 幂等：同名同父已存在则复用
        $hit = Db::name('goods_cate')->where('pid', $rid)->where('name', $s['name'])->find();
        if ($hit) {
            $subMap[$ps][(int) $s['id']] = (int) $hit['id'];
            continue;
        }
        $row = $s;
        foreach (COPY_RESET as $k) {
            unset($row[$k]);
        }
        $row['pid'] = $rid;
        $row['amount'] = 0;      // 商品计数交给站点自己重算，不继承源分类的旧值
        $row['bmount'] = 0;
        $row['create_time'] = $now;
        $row['update_time'] = $now;
        $nid = (int) Db::name('goods_cate')->insertGetId($row);
        $subMap[$ps][(int) $s['id']] = $nid;
        $createdCates[] = $nid;
        fwrite($rb, "DELETE FROM sp_goods_cate WHERE id={$nid};\n");
    }
    fwrite(STDOUT, "  {$SOURCE_MAP[$ps]}: 复制二级 " . count($subMap[$ps]) . " 个\n");
}
fclose($rb);
fwrite(STDOUT, "备份/回滚文件: {$rollbackFile}\n");

// ③ 迁移商品（按 id 游标分批事务，每批改完 cate_pid 就推出范围，不会死循环）
$moved = 0;
$skippedNoSub = 0;
foreach ($rootIds as $ps => $rid) {
    $lastId = 0;
    $psMoved = 0;
    while (true) {
        $rows = Db::name('goods')
            ->where('cate_pid', OLD_ROOT)
            ->where('Product_Source', $ps)
            ->where('id', '>', $lastId)
            ->field('id,cate_id,cate_ids')
            ->order('id asc')
            ->limit(500)
            ->select()->toArray();
        if (!$rows) {
            break;
        }
        $lastId = (int) end($rows)['id'];
        Db::startTrans();
        try {
            foreach ($rows as $g) {
                $oldSub = (int) $g['cate_id'];
                $newSub = $subMap[$ps][$oldSub] ?? 0;
                if ($newSub <= 0) {
                    $skippedNoSub++;   // 该二级在新一级下没复制到（极少见），保持原状
                    continue;
                }
                // cate_ids 实测是数组 [旧一级, 旧二级]；统一写成 [新一级, 新二级]
                $ids = json_decode((string) $g['cate_ids'], true);
                if (is_array($ids) && array_key_exists('pid', $ids)) {
                    $newIds = json_encode(['pid' => $rid, 'id' => $newSub], JSON_UNESCAPED_UNICODE);
                } else {
                    $newIds = json_encode([$rid, $newSub], JSON_UNESCAPED_UNICODE);
                }
                Db::name('goods')->where('id', $g['id'])->update([
                    'cate_id' => $newSub, 'cate_pid' => $rid, 'cate_ids' => $newIds,
                    'update_time' => date('Y-m-d H:i:s'),
                ]);
                $psMoved++;
            }
            Db::commit();
        } catch (\Throwable $e) {
            Db::rollback();
            fwrite(STDERR, "迁移失败 PS={$ps}：" . $e->getMessage() . "\n");
            exit(1);
        }
        $moved += $psMoved;
        fwrite(STDOUT, "  {$SOURCE_MAP[$ps]} 已迁移 {$psMoved}（id 到 {$lastId}）\n");
        if (count($rows) < 500) {
            break;
        }
        usleep(50000);
    }
}

if (function_exists('bumpCateCache')) {
    bumpCateCache();
}
fwrite(STDOUT, "\n完成：迁移 {$moved} 个商品\n");
