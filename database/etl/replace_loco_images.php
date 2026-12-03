<?php
/**
 * 用本地归一化后的络盟图覆盖分类 2679 商品首图，并清掉旧图派生的水印缓存与 400 缩略图，
 * 保证「源图 / 水印图 / 缩略图」三套最终都由同一张新图生成，不出现内容不一致。
 *
 * 输入：
 *   /tmp/loco_up/images_normalized/<文件名>.jpg   归一化后的络盟图（800×800 白底正方）
 *   /tmp/loco_map.tsv                              <文件名>\t<商品目录>（由 build_map2.php 生成，461 行）
 *
 * 安全（对齐 AGENTS.md 破坏性操作规范）：
 *   - 默认 dry：只统计与打印，不写任何文件；
 *   - apply 前把现行 img_1.jpg 备份到 /www/wwwroot/backups/new.dzyjzj.com/images/loco_<日期>/；
 *   - 逐行回滚清单边跑边写（CSV），中途崩了可按清单反向恢复；
 *   - 幂等：目标图与源图 md5 相同则跳过（重跑命中 0）；
 *   - 不碰数据库：sp_goods 里的路径不变，只替换文件内容。
 *
 * 用法（服务器项目根目录，以 www 身份）：
 *   php database/etl/replace_loco_images.php dry
 *   php database/etl/replace_loco_images.php apply
 *   可选第 2 个参数：only=<目录名>，只处理一个，用于先跑单条
 *
 * 回滚：按 runtime/replace_loco_<时间戳>.csv 的目录，把
 *   /www/wwwroot/backups/new.dzyjzj.com/images/loco_<日期>/<目录>/img_1.jpg 复制回去，
 *   再删对应水印缓存与缩略图即可。
 */

error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);

// 源图目录：本地归一化结果上传解压后的位置
const SRC_DIR = '/tmp/loco_up/images_normalized';
// 映射表：文件名 → 商品目录
const MAP_FILE = '/tmp/loco_map.tsv';

// 模式：dry 只统计，apply 正式覆盖
$mode = (string) ($argv[1] ?? 'dry');
// 可选 only= 只处理单个目录
$only = '';
if (isset($argv[2]) && strpos($argv[2], 'only=') === 0) {
    // 取出目录名（可能含空格，脚本调用时需整体加引号）
    $only = substr($argv[2], 5);
}
// 模式非法直接退出，避免手滑
if (!in_array($mode, ['dry', 'apply'], true)) {
    fwrite(STDERR, "用法：php replace_loco_images.php dry|apply [only=<目录>]\n");
    exit(1);
}

// 项目根目录（本文件在 database/etl/ 下）
$root = dirname(__DIR__, 2);
// 商品图根目录
$prodAbs = $root . '/public/storage/product';
// 水印缓存根目录
$wmAbs = $root . '/public/storage/watermark_image_cache/product';
// 缩略图根目录
$thumbAbs = $root . '/public/storage/thumb/400/watermark_image_cache/product';
// 时间戳：回滚清单用
$ts = date('Ymd_His');
// 回滚清单路径
$rollbackFile = $root . '/runtime/replace_loco_' . $ts . '.csv';
// 旧图备份目录：日期固定，需 root 预建并 chown www
$backupDir = '/www/wwwroot/backups/new.dzyjzj.com/images/loco_' . date('Ymd');

// 读映射表；读不到就退出
$map = [];
$fp = fopen(MAP_FILE, 'r');
if (!$fp) {
    fwrite(STDERR, "读不到映射表：" . MAP_FILE . "\n");
    exit(2);
}
// 逐行解析：文件名、目录
while (($row = fgetcsv($fp, 0, "\t")) !== false) {
    // 至少两列才算有效行
    if (count($row) >= 2 && $row[0] !== '') {
        $map[] = [$row[0], $row[1]];
    }
}
fclose($fp);
// 只处理指定目录
if ($only !== '') {
    $map = array_values(array_filter($map, function ($r) use ($only) {
        return $r[1] === $only;
    }));
    // 指定目录不在映射里就退出
    if (!$map) {
        fwrite(STDERR, "映射表里没有目录：$only\n");
        exit(3);
    }
}

// 打开回滚清单
$rf = @fopen($rollbackFile, 'w');
if (!$rf) {
    fwrite(STDERR, "无法写回滚清单：$rollbackFile（请以 www 身份运行）\n");
    exit(4);
}
// 表头：目录、动作、旧字节、新字节
fputcsv($rf, ['dir', 'action', 'old_bytes', 'new_bytes']);

// 统计
$st = ['total' => 0, 'replaced' => 0, 'same' => 0, 'prev_missing' => 0, 'fail' => 0, 'wm_removed' => 0, 'thumb_removed' => 0, 'src_missing' => 0];
$t0 = microtime(true);
printf("模式=%s 待处理=%d 回滚清单=%s\n", $mode, count($map), $rollbackFile);
if ($mode === 'apply') {
    printf("旧图备份=%s\n", $backupDir);
}

// 逐条处理
foreach ($map as $item) {
    // 本地归一化图路径
    $src = SRC_DIR . '/' . $item[0];
    // 商品目录名
    $dir = $item[1];
    $st['total']++;
    // 源图不存在：记数并跳过
    if (!is_file($src)) {
        $st['src_missing']++;
        fputcsv($rf, [$dir, 'skip_src_missing', 0, 0]);
        continue;
    }
    // 目标路径
    $dst = $prodAbs . '/' . $dir . '/img_1.jpg';
    // 新图字节
    $newBytes = (int) filesize($src);
    // 旧图字节
    $oldBytes = is_file($dst) ? (int) filesize($dst) : 0;

    // 幂等：内容相同就跳过
    if ($oldBytes === $newBytes && hash_file('md5', $dst) === hash_file('md5', $src)) {
        $st['same']++;
        fputcsv($rf, [$dir, 'same', $oldBytes, $newBytes]);
        continue;
    }

    // dry：只打印
    if ($mode === 'dry') {
        fputcsv($rf, [$dir, 'would_replace', $oldBytes, $newBytes]);
        printf("  [dry] %-34s %7d -> %7d\n", $dir, $oldBytes, $newBytes);
        continue;
    }

    // apply：先备份旧图（存在才备份，失败则跳过这张，保证可回滚）
    if ($oldBytes > 0) {
        // 备份子目录
        $bdir = $backupDir . '/' . $dir;
        if (!is_dir($bdir) && !@mkdir($bdir, 0755, true) && !is_dir($bdir)) {
            $st['fail']++;
            fputcsv($rf, [$dir, 'fail_mkdir_backup', $oldBytes, $newBytes]);
            fwrite(STDERR, "建备份目录失败：$bdir\n");
            continue;
        }
        if (!@copy($dst, $bdir . '/img_1.jpg')) {
            $st['fail']++;
            fputcsv($rf, [$dir, 'fail_backup_copy', $oldBytes, $newBytes]);
            fwrite(STDERR, "备份旧图失败，跳过：$dir\n");
            continue;
        }
    } else {
        $st['prev_missing']++;
    }

    // 先写回滚清单再改文件
    fputcsv($rf, [$dir, $oldBytes === 0 ? 'created' : 'replaced', $oldBytes, $newBytes]);
    fflush($rf);

    // 确保目标目录存在
    if (!is_dir(dirname($dst)) && !@mkdir(dirname($dst), 0755, true) && !is_dir(dirname($dst))) {
        $st['fail']++;
        fwrite(STDERR, "建目标目录失败：$dir\n");
        continue;
    }
    // 复制新图（覆盖）
    if (!@copy($src, $dst)) {
        $st['fail']++;
        fwrite(STDERR, "覆盖失败：$dir\n");
        continue;
    }
    $st['replaced']++;

    // 关键：清掉旧图派生的水印缓存与缩略图，否则页面仍显示基于旧图生成的缓存
    $wm = $wmAbs . '/' . $dir . '/img_1_watermark.jpg';
    if (is_file($wm) && @unlink($wm)) {
        $st['wm_removed']++;
    }
    $thumb = $thumbAbs . '/' . $dir . '/img_1_watermark.jpg.webp';
    if (is_file($thumb) && @unlink($thumb)) {
        $st['thumb_removed']++;
    }
}

// 关清单并写完成标记
fclose($rf);
file_put_contents($rollbackFile . '.done', date('c'));
// 汇总
printf("DONE mode=%s total=%d replaced=%d same=%d prev_missing=%d src_missing=%d fail=%d wm_removed=%d thumb_removed=%d elapsed=%.1fs\nrollback=%s\n",
    $mode, $st['total'], $st['replaced'], $st['same'], $st['prev_missing'], $st['src_missing'],
    $st['fail'], $st['wm_removed'], $st['thumb_removed'], microtime(true) - $t0, $rollbackFile);
