<?php
// fork_root_ps_to_root：方案二通用脚本——把「源根」下指定 Product_Source 的商品迁到「目标根」（复制二级结构）
// 做法：
//   1) 在目标根下复制源根的二级分类（同名、同 sort、同图标等），生成 源子类id → 目标子类id 映射
//   2) 商品 cate_ids 里的源根换成目标根、二级 id 换成对应副本；cate_id 换成副本 id，cate_pid 换成目标根
//   3) 源根下其它 Product_Source 的商品不动
// 用法：
//   php fork_root_ps_to_root.php --src=409 --dst=2443 --ps=3 --clone   # 只复制二级结构（幂等，已有副本复用）
//   php fork_root_ps_to_root.php --src=409 --dst=2443 --ps=3          # dry-run
//   php fork_root_ps_to_root.php --src=409 --dst=2443 --ps=3 --backup # 校验备份分片+生成回滚（root）
//   php fork_root_ps_to_root.php --src=409 --dst=2443 --ps=3 --apply  # 执行（www）
//   备份分片用 dump_ps_goods.php --src=409 --ps=3 生成（id 太多会超命令行长度）
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
require '/www/wwwroot/new.dzyjzj.com/vendor/autoload.php';
use think\facade\Db;
$app = new \think\App('/www/wwwroot/new.dzyjzj.com/');
$app->initialize();

$args = getopt('', ['src:', 'dst:', 'ps:', 'clone', 'backup', 'apply', 'limit::']);
$SRC = (int)($args['src'] ?? 409);                                   // 源根
$DST = (int)($args['dst'] ?? 2221);                                  // 目标根
$PS  = (int)($args['ps'] ?? 2);                                      // 要迁移的 Product_Source
// 校验源/目标根都存在且都是一级根
foreach ([$SRC => '源根', $DST => '目标根'] as $id => $label) {
    $c = Db::name('goods_cate')->where('id', $id)->field('id,pid,name')->find();
    if (!$c || (int)$c['pid'] !== 0) { fwrite(STDERR, "$label $id 不存在或不是一级根，停止\n"); exit(1); }
}
$doClone = isset($args['clone']);
$doBackup = isset($args['backup']);
$doApply = isset($args['apply']);
$limit = isset($args['limit']) ? (int)$args['limit'] : 0;

$dir = '/www/wwwroot/backups/new.dzyjzj.com/database';
$ts = date('Ymd_His');

// ① 复制二级结构：按名称匹配已有副本，没有则新建；返回 409子类 → 2221子类 映射
function cloneSubs(int $src, int $dst, bool $dry): array {
    $srcSubs = Db::name('goods_cate')->where('pid', $src)->order('id')->select()->toArray();       // 源二级
    $map = [];                                                                                     // 源id → 目标id
    foreach ($srcSubs as $s) {
        // 副本命名为「原名」，并记录来源 id 到 desc，便于追溯；按 desc 里的 [fork:源id] 复用
        $oldDesc = (string)$s['desc'];
        $found = Db::name('goods_cate')->where('pid', $dst)->whereLike('desc', '%[fork:' . $s['id'] . ']%')->find();
        if ($found) { $map[(int)$s['id']] = (int)$found['id']; continue; }                          // 已有副本直接复用
        $row = $s;                                                                                 // 以源行为模板
        unset($row['id']);                                                                         // 去掉旧主键
        $row['pid'] = $dst;                                                                        // 挂到目标根
        $row['level'] = 2;                                                                         // 二级
        $row['path'] = '';                                                                         // 与 409 二级一致为空
        $row['desc'] = ($oldDesc !== '' ? $oldDesc . ' ' : '') . '[fork:' . $s['id'] . ']';         // 标记来源
        $row['amount'] = 0;                                                                        // 统计列先清零
        $row['bmount'] = 0;
        $row['create_time'] = date('Y-m-d H:i:s');                                                 // 复制时间
        $row['update_time'] = date('Y-m-d H:i:s');
        if ($dry) { $map[(int)$s['id']] = -1; continue; }                                          // dry 不写库
        $newId = Db::name('goods_cate')->insertGetId($row);                                        // 新建副本
        $map[(int)$s['id']] = (int)$newId;
    }
    return $map;
}

if ($doClone) {
    $map = cloneSubs($SRC, $DST, false);
    echo "已复制二级: " . count($map) . " 个\n";
    echo "示例映射: " . json_encode(array_slice($map, 0, 5, true)) . "\n";
    exit;                                                                                          // 只建档，退出
}

// ② 读取映射（要求副本已建好）
$map = cloneSubs($SRC, $DST, true);                                                                // 只查不建
$missing = array_filter($map, fn($v) => $v <= 0);
if ($missing) { fwrite(STDERR, "有 " . count($missing) . " 个二级尚无副本，请先跑 --clone\n"); exit(1); }

// ③ 取指定 PS 且含源根的商品
$rows = Db::query("SELECT id,name,cate_id,cate_pid,cate_ids FROM sp_goods
    WHERE is_del=2 AND Product_Source=? AND JSON_CONTAINS(cate_ids, ?) ORDER BY id", [$PS, (string)$SRC]);
$plan = [];
foreach ($rows as $r) {
    $ids = array_map('intval', json_decode($r['cate_ids'], true) ?: []);                           // 原分类路径
    $newIds = [];
    foreach ($ids as $cid) {
        if ($cid === $SRC) { $newIds[] = $DST; continue; }                                          // 根 409 → 2221
        if (isset($map[$cid])) { $newIds[] = $map[$cid]; continue; }                                // 二级 → 副本
        $newIds[] = $cid;                                                                           // 其它不动
    }
    if ((int)$r['cate_pid'] === $DST) continue;                                                      // 已迁移则跳过（幂等）
    if (!in_array($DST, $newIds, true)) array_unshift($newIds, $DST);                                // 确保含 2221
    $newCate = isset($map[(int)$r['cate_id']]) ? $map[(int)$r['cate_id']] : $DST;                    // 主分类：副本，兜底 2221

    $plan[] = [
        'id' => (int)$r['id'],
        'name' => $r['name'],
        'old_cate_id' => (int)$r['cate_id'],
        'old_cate_pid' => (int)$r['cate_pid'],
        'old_cate_ids' => $r['cate_ids'],
        'new_cate_id' => $newCate,
        'new_cate_pid' => $DST,
        'new_cate_ids' => json_encode(array_values(array_unique($newIds))),
    ];
}
if ($limit > 0) $plan = array_slice($plan, 0, $limit);

echo ($doApply ? "== APPLY ==\n" : "== DRY-RUN ==\n");
echo "待迁移 PS=$PS 商品: " . count($plan) . "\n";
$byCate = [];
foreach ($plan as $p) $byCate[$p['old_cate_id']] = ($byCate[$p['old_cate_id']] ?? 0) + 1;
arsort($byCate);
echo "按原二级前 10: " . json_encode(array_slice($byCate, 0, 10, true)) . "\n";
foreach (array_slice($plan, 0, 5) as $p) echo "  id={$p['id']}  {$p['old_cate_ids']} → {$p['new_cate_ids']} | " . mb_substr($p['name'], 0, 30) . "\n";

if ($doBackup && $plan) {
    // 数据量大(10 万+)，id 列表会超命令行长度：备份由 dump_ps2.php 按 2000 个 id 一片导成多个 .sql.gz。
    // 这里只校验分片行数并生成回滚 SQL。
    $parts = glob("$dir/fork_{$SRC}_{$PS}_goods_*_p*.sql.gz");
    if (!$parts) { fwrite(STDERR, "未找到备份分片（先跑 dump_ps_goods.php --src={$SRC} --ps={$PS}），停止\n"); exit(2); }
    $cnt = 0;
    foreach ($parts as $p) $cnt += (int)trim(shell_exec("zcat " . escapeshellarg($p) . " | grep -c '^INSERT INTO'"));
    echo "备份分片 " . count($parts) . " 个，合计行数=$cnt（期望 " . count($plan) . "）\n";
    if ($cnt !== count($plan)) { fwrite(STDERR, "备份行数不符，停止\n"); exit(2); }
    $rb = "$dir/fork_{$SRC}_{$PS}_rollback_{$ts}.sql";
    $fh = fopen($rb, 'w');
    fwrite($fh, "-- 回滚 " . date('Y-m-d H:i:s') . "（只回滚商品；2221 下新建的二级副本如需删除见文件末尾注释）\n");
    foreach ($plan as $p) {
        fwrite($fh, "UPDATE sp_goods SET cate_id={$p['old_cate_id']}, cate_pid={$p['old_cate_pid']}, cate_ids='" . addslashes($p['old_cate_ids']) . "' WHERE id={$p['id']}; -- " . addslashes($p['name']) . "\n");
    }
    fwrite($fh, "-- 删除 $DST 下的副本（确认前面回滚完成后执行）：\n");
    fwrite($fh, "-- DELETE FROM sp_goods_cate WHERE pid=$DST;\n");
    fclose($fh);
    echo "回滚 $rb\n";
}

if ($doApply) {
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
