<?php
/**
 * 一次性回填：把各子分类的规格项/值复制到它的一级分类模板（只增不减、幂等）。
 *
 * 口径（2026-11-05 业务确认）：
 *   · 一级分类模板 = 自己的规格项 + 所有直接子分类模板的规格项/值（物化复制）
 *   · 之后二级新增项会在保存时自动补到一级（app\admin\service\RuleSyncService::syncUp）
 *   · 一级的编辑只作用于一级自己，不下发到二级
 *
 * 用法（服务器 root，项目根目录）：
 *   su -s /bin/bash www -c 'cd /www/wwwroot/new.dzyjzj.com && /www/server/php/82/bin/php -d memory_limit=512M database/etl/sync_rule_parent.php dry'
 *   su -s /bin/bash www -c 'cd /www/wwwroot/new.dzyjzj.com && /www/server/php/82/bin/php -d memory_limit=512M database/etl/sync_rule_parent.php run'
 *
 * 回滚：run 会写 /www/wwwroot/backups/new.dzyjzj.com/database/sync_rule_parent_<ts>.rollback.sql，
 *      内容是本次新增行的 DELETE，执行即可还原（只删本次新增，不动历史行）。
 */

error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);

use app\admin\service\RuleSyncService;

require __DIR__ . '/../../vendor/autoload.php';

$app = new \think\App();
$app->initialize();

const BACKUP_DIR = '/www/wwwroot/backups/new.dzyjzj.com/database';

$mode = $argv[1] ?? 'dry';
if (!in_array($mode, ['dry', 'run'], true)) {
    fwrite(STDERR, "用法：php sync_rule_parent.php dry|run\n");
    exit(1);
}
$dry = $mode === 'dry';

$added = ['items' => [], 'values' => []];
$res = (new RuleSyncService())->syncAll($dry, $added);

printf("[%s] 处理子模板 %d 个\n", $dry ? 'DRY' : 'RUN', count($res['detail']));
$sumItems = 0;
$sumValues = 0;
foreach ($res['detail'] as $k => $v) {
    $sumItems += $v['items'];
    $sumValues += $v['values'];
    if ($v['items'] || $v['values']) {
        printf("  %-46s 新增项 %d / 值 %d\n", $k, $v['items'], $v['values']);
    }
}
printf("合计：新增规格项 %d 个、规格值 %d 个\n", $sumItems, $sumValues);
if ($res['orphan']) {
    printf("⚠ 父分类没有模板，已跳过 %d 个：%s\n", count($res['orphan']), implode('、', $res['orphan']));
}

if (!$dry && ($added['items'] || $added['values'])) {
    // 回滚文件要写到 backups 目录；该目录是 root 755，用 www 跑脚本时写不进去 → 退回 /tmp
    $dir = BACKUP_DIR;
    if (!is_dir($dir) || !is_writable($dir)) {
        $dir = sys_get_temp_dir();
        fwrite(STDERR, "⚠ {$dir} 不可写，回滚文件改写到 " . $dir . "\n");
    }
    $file = $dir . '/sync_rule_parent_' . date('Ymd_His') . '.rollback.sql';
    $fp = fopen($file, 'w');
    if (!$fp) {
        fwrite(STDERR, "回滚文件写不进去（目录不可写？）：{$file}\n");
        exit(1);
    }
    fwrite($fp, "-- 回滚：删除本次复制到一级模板的行\n");
    if ($added['items']) {
        fwrite($fp, 'DELETE FROM sp_goods_rule_option WHERE rule_item_id IN (' . implode(',', $added['items']) . ");\n");
        fwrite($fp, 'DELETE FROM sp_goods_rule_item WHERE id IN (' . implode(',', $added['items']) . ");\n");
    }
    if ($added['values']) {
        fwrite($fp, 'DELETE FROM sp_goods_rule_option WHERE id IN (' . implode(',', $added['values']) . ");\n");
    }
    fclose($fp);
    echo "回滚 SQL：{$file}\n";
}
