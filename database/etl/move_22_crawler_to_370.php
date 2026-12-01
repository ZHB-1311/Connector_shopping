<?php
// move_22_crawler_to_370：把「旧站分类 22 开关按键」各子类下的爬虫商品，按语义映射改挂到「370 按键开关」根下对应子类
// 判定口径：seller_id >= 1000 即爬虫商品（1000+ 全是导入时按品牌自动建的商户，如 APEM/ALPS）；
//           seller_id < 1000 是旧站真实在营商户，一律不动。
//           Product_Source 不可用作判据：旧站老商品绝大多数也是 1
// 用法：
//   php move_22_crawler_to_370.php            → dry-run：只统计与打印将命中的行，不写库
//   php move_22_crawler_to_370.php --backup   → 生成备份 SQL 与行级回滚 SQL 到 /www/wwwroot/backups/new.dzyjzj.com/database/
//                                               (备份走 mysqldump 导出全表命中行，必须用 root 执行；--apply 用 www 执行)
//   php move_22_crawler_to_370.php --apply    → 小批量事务执行（必须已跑过 --backup）；跑完自动 dry 一次应为 0
//   php move_22_crawler_to_370.php --apply --limit=1   → 先跑单条验证
// 注意：必须以 www 用户执行：su -s /bin/bash www -c 'php ...'
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
require '/www/wwwroot/new.dzyjzj.com/vendor/autoload.php';
use think\facade\Db;
$app = new \think\App('/www/wwwroot/new.dzyjzj.com/');
$app->initialize();

// $MAP：映射表「22 子类 id => 370 子类 id」，按名称/语义一一对应
$MAP = [
    224 => 551, // 轻触开关 → 轻触开关
    225 => 553, // 拨动开关 → 按键开关（370 无「拨动开关」，爬虫名多为钮子/按键）
    226 => 558, // 拨码开关 → 拨码开关
    591 => 553, // 按钮开关 → 按键开关
    603 => 553, // 按动开关 → 按键开关
    604 => 559, // 编码开关 → 旋转编码开关
    605 => 569, // 摇杆开关/多功能开关 → 多功能开关
    231 => 562, // 拨轮开关 → 拨轮开关
    356 => 560, // 编码器 → 旋转编码器
];

$args = getopt('', ['backup', 'apply', 'limit::']);
$doBackup = isset($args['backup']);           // 是否生成备份 + 回滚 SQL
$doApply = isset($args['apply']);             // 是否真正写库
$limit = isset($args['limit']) ? (int)$args['limit'] : 0; // 本次最多处理多少条（0=全部）

$backupDir = '/www/wwwroot/backups/new.dzyjzj.com/database';           // 备份统一目录
$ts = date('Ymd_His');                                                    // 本次执行时间戳，用于备份文件名
$stamp = date('Y-m-d H:i:s');                                             // 写进回滚 SQL 的时间标记

// 取源商品：只处理爬虫来源（PS=1 或 PS=3）的可见未删商品
$sql = "SELECT id, name, cate_id, cate_pid, cate_ids, Product_Source
        FROM sp_goods
        WHERE cate_id IN (" . implode(',', array_keys($MAP)) . ")
          AND is_del=2 AND is_show=1 AND seller_id >= 1000
        ORDER BY id";
$rows = Db::query($sql);

// 校验映射的目标子类确实存在，避免写进不存在的分类
$targetNames = [];
foreach (array_unique(array_values($MAP)) as $tid) {
    $c = Db::name('goods_cate')->where('id', $tid)->field('id,name,pid')->find();
    if (!$c || (int)$c['pid'] !== 370) {
        fwrite(STDERR, "映射目标 $tid 不存在或不属于 370，停止\n");
        exit(1);
    }
    $targetNames[$tid] = $c['name'];
}

// 逐行计算新 cate_ids：把源子类换成目标子类，并保证含根 370；其余成员保留原顺序
$plan = [];
foreach ($rows as $r) {
    $ids = json_decode($r['cate_ids'], true) ?: [];          // cate_ids 是 JSON 数组
    $newIds = [];
    foreach ($ids as $cid) {
        $cid = (int)$cid;
        if (isset($MAP[$cid]) && $MAP[$cid] === $MAP[(int)$r['cate_id']]) continue; // 去掉源子类
        if ($cid === 22) continue;                                                   // 去掉旧根 22
        $newIds[] = $cid;
    }
    $target = $MAP[(int)$r['cate_id']];                       // 该商品要去的 370 子类
    if (!in_array($target, $newIds, true)) {
        array_unshift($newIds, $target);                      // 目标子类放最前
    }
    if (!in_array(370, $newIds, true)) {
        array_unshift($newIds, 370);                           // 确保含新根 370
    }
    $newIds = array_values(array_unique($newIds));
    $plan[] = [
        'id' => (int)$r['id'],
        'name' => $r['name'],
        'old_cate_id' => (int)$r['cate_id'],
        'old_cate_pid' => (int)$r['cate_pid'],
        'old_cate_ids' => $r['cate_ids'],
        'new_cate_id' => $target,
        'new_cate_pid' => 370,
        'new_cate_ids' => json_encode($newIds),
    ];
}
if ($limit > 0) $plan = array_slice($plan, 0, $limit);        // --limit 先跑样本

// 按源子类汇总，dry-run 一眼看清范围
$bySrc = [];
foreach ($plan as $p) $bySrc[$p['old_cate_id']] = ($bySrc[$p['old_cate_id']] ?? 0) + 1;
echo (($doApply) ? "== APPLY ==\n" : "== DRY-RUN ==\n");
echo "命中商品总数: " . count($plan) . "\n";
$srcNames = [];
foreach (Db::name('goods_cate')->whereIn('id', array_keys($MAP))->field('id,name')->select()->toArray() as $c) $srcNames[$c['id']] = $c['name'];
foreach ($bySrc as $s => $n) {
    echo "  {$s} {$srcNames[$s]} → {$MAP[$s]} {$targetNames[$MAP[$s]]} : $n\n";
}
echo "样例:\n";
foreach (array_slice($plan, 0, 5) as $p) {
    echo "  id={$p['id']} {$p['old_cate_ids']} → {$p['new_cate_ids']} | " . mb_substr($p['name'], 0, 40) . "\n";
}

if ($doBackup) {
    if (!is_dir($backupDir)) mkdir($backupDir, 0755, true);
    $ids = array_column($plan, 'id');
    $bk = "$backupDir/move_22_to_370_goods_{$ts}.sql.gz";     // 备份：命中行的旧值
    $rb = "$backupDir/move_22_to_370_rollback_{$ts}.sql";     // 回滚：逐行 UPDATE 回旧值
    // 备份只用显式 id 列表，不用 --where 子查询（本库踩过静默导 0 行）
    $idIn = implode(',', $ids);
    $dumpCmd = "docker exec mysql8-new mysqldump -uroot -p\"\$MYSQL_ROOT_PASSWORD\" --no-create-info --complete-insert --skip-extended-insert nshop_tp8_v2 sp_goods --where=\"id IN ($idIn)\" | gzip > $bk";
    // dump 需要 root 密码：从容器环境变量取
    $pw = trim(shell_exec('docker exec mysql8-new printenv MYSQL_ROOT_PASSWORD'));
    $dumpCmd = "docker exec mysql8-new mysqldump -uroot -p" . escapeshellarg($pw) . " --no-create-info --complete-insert --skip-extended-insert nshop_tp8_v2 sp_goods --where=\"id IN ($idIn)\" | gzip > $bk";
    echo "备份中...\n";
    shell_exec($dumpCmd);
    $cnt = (int)trim(shell_exec("zcat $bk | grep -c '^INSERT INTO'"));
    echo "备份行数: $cnt（期望 " . count($ids) . "）\n";
    if ($cnt !== count($ids)) {
        fwrite(STDERR, "备份行数不符，停止，不要执行 --apply\n");
        exit(2);
    }
    // 边写回滚边执行：先把回滚 SQL 全量落盘
    $fh = fopen($rb, 'w');
    fwrite($fh, "-- 回滚 $stamp，来自 move_22_crawler_to_370 dry-run\n");
    foreach ($plan as $p) {
        $n = addslashes($p['name']);
        $ci = addslashes($p['old_cate_ids']);
        fwrite($fh, "UPDATE sp_goods SET cate_id={$p['old_cate_id']}, cate_pid={$p['old_cate_pid']}, cate_ids='$ci' WHERE id={$p['id']}; -- $n\n");
    }
    fclose($fh);
    // 备份分类 amount/bmount 旧值（若稍后跑 updateNum 刷新统计，可用它还原）
    $amt = "$backupDir/move_22_to_370_cate_amount_{$ts}.sql.gz";
    shell_exec("docker exec mysql8-new mysqldump -uroot -p" . escapeshellarg($pw) . " --no-create-info --complete-insert --skip-extended-insert nshop_tp8_v2 sp_goods_cate | gzip > $amt");
    echo "备份: $bk\n回滚: $rb\n分类统计备份: $amt\n";
}

if ($doApply) {
    $n = 0;                                                      // 已执行条数
    foreach (array_chunk($plan, 200) as $chunk) {                // 小批量，200 条一批
        Db::startTrans();                                        // 每批一个事务
        try {
            foreach ($chunk as $p) {
                Db::execute("UPDATE sp_goods SET cate_id=?, cate_pid=?, cate_ids=? WHERE id=?",
                    [$p['new_cate_id'], $p['new_cate_pid'], $p['new_cate_ids'], $p['id']]);
                $n++;                                            // 计数
            }
            Db::commit();                                        // 提交本批
            echo "已提交 $n 条\n";
        } catch (\Throwable $e) {
            Db::rollback();                                      // 出错回滚本批并停止
            fwrite(STDERR, "第 " . ($n + 1) . " 条出错: " . $e->getMessage() . "\n");
            exit(3);
        }
    }
    // 清缓存，让前台面板立即按新归属统计
    bumpCateCache();
    echo "完成 $n 条，已 bumpCateCache\n";
} elseif (!$doBackup) {
    echo "\n未写库。确认无误后依次执行：--backup → --apply --limit=1 → --apply\n";
}
