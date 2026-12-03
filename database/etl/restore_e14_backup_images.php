<?php
/**
 * 把 /tmp/e14_backup/product/<目录>/img_1.jpg 还原回 public/storage/product/<目录>/img_1.jpg，
 * 并清掉由新图派生的水印缓存与 400 缩略图，让页面重新从还原后的图生成。
 *
 * 背景（2026-12-02 16:14）：一次 e14（e络盟/洛盟）资源回填把 447 个商品的 img_1.jpg
 * 整体改写成了 e14 图，旧图被存到 /tmp/e14_backup/product/。本脚本用于整批还原。
 *
 * 安全约束（对齐 AGENTS.md「数据库修改/破坏性操作」）：
 *   - 默认 dry：只统计、只打印命中行与大小，不写任何文件；
 *   - apply 前先把「现行图」再备份一份到 /www/wwwroot/backups/new.dzyjzj.com/images/，
 *     这样即使 e14_backup 丢失也能还原到还原前状态；
 *   - 逐行回滚清单边跑边写（CSV：目录/动作/时间），中途崩了也能按清单反向恢复；
 *   - 幂等：还原后备份图与现行图字节相同则跳过（重跑命中 0）；
 *   - 不碰数据库：只动文件。sp_goods 里的路径不变，因此无需改数据。
 *
 * 用法（服务器上，项目根目录；以 www 身份跑）：
 *   php database/etl/restore_e14_backup_images.php dry      # 只统计
 *   php database/etl/restore_e14_backup_images.php apply    # 正式还原
 *   可选第 2 个参数：每批条数，默认 100
 *   可选第 3 个参数：only=<目录名>，只还原一个目录（先跑单条验证）
 *
 * 前置（apply 时）：二次备份目录 /www/wwwroot/backups/new.dzyjzj.com/images/restore_e14_<日期>
 *   需由 root 事先建好并 chown www:www。
 *
 * 跑完必须：清 runtime/cache/*，并在页面上强刷验证。
 * 回滚：用 runtime/restore_e14_<时间戳>.csv 里的目录清单，
 *       把 /www/wwwroot/backups/new.dzyjzj.com/images/<时间戳>/ 下对应 img_1.jpg 复制回去，
 *       再删一次对应的水印缓存与缩略图即可。
 */

error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);

// 备份源目录：12-02 覆盖前保存的旧图，只读，不修改
const SRC_DIR = '/tmp/e14_backup/product';

// 模式：dry 只统计；apply 正式还原；其它值直接退出，避免手滑
$mode = (string) ($argv[1] ?? 'dry');
// 每批处理条数，控制日志输出与内存
$batch = max(10, (int) ($argv[2] ?? 100));
// 可选第 3 个参数：only=<目录名>，只还原这一个目录，用于先跑单条验证
$only = '';
if (isset($argv[3]) && strpos($argv[3], 'only=') === 0) {
    $only = substr($argv[3], 5);
}

// 模式非法就打印用法并退出
if (!in_array($mode, ['dry', 'apply'], true)) {
    fwrite(STDERR, "用法：php restore_e14_backup_images.php dry|apply [每批条数]\n");
    exit(1);
}

// 项目根目录（本文件在 database/etl/ 下，往上两级）
$root = dirname(__DIR__, 2);
// 源图与派生缓存的绝对路径前缀
$storageAbs = $root . '/public/storage';
// 时间戳：回滚清单、二次备份目录都用它，保证同一批可追溯
$ts = date('Ymd_His');
// 回滚清单：逐行写，先写再改，中途崩了也能反向恢复
$rollbackFile = $root . '/runtime/restore_e14_' . $ts . '.csv';
// 二次备份目录：保存「还原前」的现行图，防止 e14_backup 以后被清掉
// 固定用日期目录：/www/wwwroot/backups/** 是 root 755，www 无法新建顶层目录，
// 需事先由 root 建好并 chown www:www（本次为 restore_e14_<日期>），脚本只在其下建子目录
$prevBackupDir = '/www/wwwroot/backups/new.dzyjzj.com/images/restore_e14_' . date('Ymd');

// 打开回滚清单句柄，失败直接停（没有回滚清单就不许动文件）
$fp = @fopen($rollbackFile, 'w');
if (!$fp) {
    fwrite(STDERR, "无法写回滚清单：$rollbackFile（请确认以 www 身份运行）\n");
    exit(2);
}
// CSV 表头：目录、动作、还原前大小、还原后大小
fputcsv($fp, ['dir', 'action', 'prev_bytes', 'restored_bytes']);

// 统计计数
$stats = [
    'dirs' => 0,        // 扫到的备份目录数
    'same' => 0,        // 已与备份相同（幂等跳过）
    'restored' => 0,    // 本次还原成功
    'prev_missing' => 0, // 现行图不存在（只能新增）
    'fail' => 0,        // 失败
    'wm_removed' => 0,  // 清掉的水印缓存数
    'thumb_removed' => 0, // 清掉的缩略图数
    'skip_nobak' => 0,  // 备份里没有 img_1.jpg
];

// 取备份目录下的所有目录名（跳过非目录）
$dirs = array_values(array_filter(scandir(SRC_DIR) ?: [], static function ($d) {
    return $d !== '.' && $d !== '..' && is_dir(SRC_DIR . '/' . $d);
}));
// 只还原指定目录时收窄范围（单条验证用）
if ($only !== '') {
    $dirs = array_values(array_intersect($dirs, [$only]));
    // 指定的目录在备份里不存在就直接退出，避免误以为跑过了
    if (!$dirs) {
        fwrite(STDERR, "备份里没有目录：$only\n");
        exit(3);
    }
}
// 目录总数（只还原一个时同样计 1，便于对照）
$stats['dirs'] = count($dirs);
printf("模式=%s 备份目录=%d 回滚清单=%s\n", $mode, $stats['dirs'], $rollbackFile);
if ($mode === 'apply') {
    printf("二次备份目录=%s\n", $prevBackupDir);
}

$t0 = microtime(true);
// 分批处理，便于看进度和中途中断
foreach (array_chunk($dirs, $batch) as $chunk) {
    foreach ($chunk as $dir) {
        // 备份源文件
        $bak = SRC_DIR . '/' . $dir . '/img_1.jpg';
        // 备份里没有图就跳过（不删除现行图，避免把商品变成无图）
        if (!is_file($bak)) {
            $stats['skip_nobak']++;
            fputcsv($fp, [$dir, 'skip_no_backup', 0, 0]);
            continue;
        }
        // 现行图路径
        $cur = $storageAbs . '/product/' . $dir . '/img_1.jpg';
        // 备份图字节数
        $bakBytes = (int) filesize($bak);
        // 现行图字节数（不存在记 0）
        $curBytes = is_file($cur) ? (int) filesize($cur) : 0;

        // 幂等判断：大小相同且内容相同 → 已经是还原状态，跳过
        if ($curBytes === $bakBytes && hash_file('md5', $cur) === hash_file('md5', $bak)) {
            $stats['same']++;
            continue;
        }

        // dry：只打印，不写文件
        if ($mode === 'dry') {
            $action = $curBytes === 0 ? 'would_create' : 'would_replace';
            fputcsv($fp, [$dir, $action, $curBytes, $bakBytes]);
            printf("  [dry] %-28s %-14s %d -> %d\n", $dir, $action, $curBytes, $bakBytes);
            continue;
        }

        // apply：先把现行图复制到二次备份（存在才复制）
        if ($curBytes > 0) {
            // 按目录建二次备份子目录
            $prevDir = $prevBackupDir . '/' . $dir;
            // 递归建目录
            if (!is_dir($prevDir) && !@mkdir($prevDir, 0755, true) && !is_dir($prevDir)) {
                $stats['fail']++;
                fputcsv($fp, [$dir, 'fail_mkdir_backup', $curBytes, $bakBytes]);
                fwrite(STDERR, "建二次备份目录失败：$prevDir\n");
                continue;
            }
            // 复制现行图（失败就不还原这张，避免不可回滚）
            if (!@copy($cur, $prevDir . '/img_1.jpg')) {
                $stats['fail']++;
                fputcsv($fp, [$dir, 'fail_backup_copy', $curBytes, $bakBytes]);
                fwrite(STDERR, "二次备份失败，跳过：$dir\n");
                continue;
            }
        } else {
            // 现行图不存在，计一个数便于核对
            $stats['prev_missing']++;
        }

        // 先写回滚清单，再改文件（顺序不能反）
        fputcsv($fp, [$dir, $curBytes === 0 ? 'created' : 'replaced', $curBytes, $bakBytes]);
        fflush($fp);

        // 确保目标目录存在（一般不缺，兜底）
        if (!is_dir(dirname($cur)) && !@mkdir(dirname($cur), 0755, true) && !is_dir(dirname($cur))) {
            $stats['fail']++;
            fwrite(STDERR, "建目标目录失败：$dir\n");
            continue;
        }
        // 复制备份图覆盖现行图：copy 保留内容但更新 mtime（版本令牌靠 mtime 刷新，正需要）
        if (!@copy($bak, $cur)) {
            $stats['fail']++;
            fwrite(STDERR, "还原失败：$dir\n");
            continue;
        }
        $stats['restored']++;

        // 清派生缓存：水印缓存图（重新由还原后的原图合成）
        $wm = $storageAbs . '/watermark_image_cache/product/' . $dir . '/img_1_watermark.jpg';
        if (is_file($wm) && @unlink($wm)) {
            $stats['wm_removed']++;
        }
        // 清派生缓存：400 缩略图（重新由还原后的水印图生成）
        $thumb = $storageAbs . '/thumb/400/watermark_image_cache/product/' . $dir . '/img_1_watermark.jpg.webp';
        if (is_file($thumb) && @unlink($thumb)) {
            $stats['thumb_removed']++;
        }
    }
    // 每批刷盘，中途崩了清单也完整
    fflush($fp);
    printf("进度 %d/%d  restored=%d same=%d fail=%d elapsed=%.1fs\n",
        min($stats['same'] + $stats['restored'] + $stats['fail'] + $stats['prev_missing'] + count($chunk), $stats['dirs']),
        $stats['dirs'], $stats['restored'], $stats['same'], $stats['fail'], microtime(true) - $t0);
}

// 关清单
fclose($fp);
// 完成标记，避免把跑一半的清单当最终结果
file_put_contents($rollbackFile . '.done', date('c'));
// 最终汇总
printf("DONE mode=%s dirs=%d restored=%d same=%d skip_no_backup=%d fail=%d wm_removed=%d thumb_removed=%d elapsed=%.1fs\nrollback=%s\n",
    $mode, $stats['dirs'], $stats['restored'], $stats['same'], $stats['skip_nobak'],
    $stats['fail'], $stats['wm_removed'], $stats['thumb_removed'], microtime(true) - $t0, $rollbackFile);
