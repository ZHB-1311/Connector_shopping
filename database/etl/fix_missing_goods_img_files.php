<?php
/**
 * 修复「数据库路径正确、但磁盘文件缺失」的商品图（纯新增文件，**不改库**）
 *
 * 背景：2026-10-23 审计（audit_broken_goods_img2.php）发现 3 件真实商品主图 404，
 * 其中 2 件旧站仍有源文件，可原样补回：
 *   6123  HYC370-USBC24-864  → 旧站 storage/files/20260518/HYC370-USBC24-864 (3).JPG
 *                              及其 _watermark 副本（DB 的 logoimg 直接指向 product 目录里的 _watermark 文件）
 *   94423 PJ-306             → 旧站 storage/Product/PJ-306/ 整个目录（5 个文件，DB 路径已指向 product/PJ-306/）
 * 6983 HYC-TXT160910 两站都没有源文件，本脚本不处理（不可恢复）。
 *
 * 安全性：只做「创建新文件」，目标已存在则跳过，绝不覆盖/删除任何文件；
 *        不改数据库、不动 sp_goods；写一份「新增文件清单」作为回滚依据（逐行 rm）。
 *
 * 用法（服务器）：
 *   /www/server/php/82/bin/php fix_missing_goods_img_files.php dry
 *   /www/server/php/82/bin/php fix_missing_goods_img_files.php run [--only=6123]
 */

$NEW_ROOT = '/www/wwwroot/new.dzyjzj.com';
$OLD_ROOT = '/www/wwwroot/test.dzyjzj.com';
$BACKUP_DIR = '/www/wwwroot/backups/new.dzyjzj.com/database';

$mode = $argv[1] ?? 'dry';
if (!in_array($mode, ['dry', 'run'], true)) {
    fwrite(STDERR, "用法: php fix_missing_goods_img_files.php dry|run [--only=<id>]\n");
    exit(2);
}
$only = null;
foreach ($argv as $a) {
    if (strpos($a, '--only=') === 0) {
        $only = (int) substr($a, strlen('--only='));
    }
}

/**
 * 每件商品一份计划：DB 里期望的路径（= 目标路径）← 旧站源文件
 * src/dst 都是「站内相对路径」，root 分别为$OLD_ROOT / $NEW_ROOT
 */
$plan = [
    6123 => [
        'sku' => 'HYC370-USBC24-864',
        'files' => [
            // 原图（slider_image[0]）；DB 写的是小写 .jpg，源文件是大写 .JPG
            [
                'src' => '/public/storage/files/20260518/HYC370-USBC24-864 (3).JPG',
                'dst' => '/public/storage/product/USB TYPE C 防水母座24P 板上双贴SMT/hyc370-usbc24-864 (3).jpg',
            ],
            // logoimg 直接指向 product 目录里的旧水印副本
            [
                'src' => '/public/storage/files/20260518/HYC370-USBC24-864 (3)_watermark.JPG',
                'dst' => '/public/storage/product/USB TYPE C 防水母座24P 板上双贴SMT/hyc370-usbc24-864 (3)_watermark.jpg',
            ],
        ],
    ],
    94423 => [
        'sku' => 'PJ-306',
        'files' => [
            ['src' => '/public/storage/Product/PJ-306/img_1.jpg',     'dst' => '/public/storage/product/PJ-306/img_1.jpg'],
            ['src' => '/public/storage/Product/PJ-306/img_2.jpg',     'dst' => '/public/storage/product/PJ-306/img_2.jpg'],
            ['src' => '/public/storage/Product/PJ-306/pin.png',       'dst' => '/public/storage/product/PJ-306/pin.png'],
            ['src' => '/public/storage/Product/PJ-306/pad.png',       'dst' => '/public/storage/product/PJ-306/pad.png'],
            ['src' => '/public/storage/Product/PJ-306/datasheet.pdf', 'dst' => '/public/storage/product/PJ-306/datasheet.pdf'],
        ],
    ],
];

if ($only !== null) {
    if (!isset($plan[$only])) {
        fwrite(STDERR, "没有 id={$only} 的修复计划\n");
        exit(2);
    }
    $plan = [$only => $plan[$only]];
}

echo "模式: {$mode}\n\n";

$created = [];
$createdDirs = [];
$errors = 0;
foreach ($plan as $id => $item) {
    echo "== id={$id} sku={$item['sku']} ==\n";
    foreach ($item['files'] as $f) {
        $src = $OLD_ROOT . $f['src'];
        $dst = $NEW_ROOT . $f['dst'];

        if (!is_file($src)) {
            printf("  [ERROR] 源文件不存在: %s\n", $f['src']);
            $errors++;
            continue;
        }
        if (is_file($dst)) {
            printf("  [SKIP ] 目标已存在，不覆盖: %s\n", $f['dst']);
            continue;
        }
        // 目标所在目录是否可写（父目录可能不存在）
        $dir = dirname($dst);
        $dirIsNew = !is_dir($dir);
        if ($dirIsNew) {
            printf("  [MKDIR] %s\n", str_replace($NEW_ROOT, '', $dir));
        }

        printf(
            "  [COPY ] %8d B  %s\n          → %s\n",
            filesize($src),
            $f['src'],
            $f['dst']
        );

        if ($mode !== 'run') {
            continue;
        }

        if (!is_dir($dir) && !@mkdir($dir, 0755, true)) {
            printf("  [ERROR] 建目录失败: %s\n", $dir);
            $errors++;
            continue;
        }
        if ($dirIsNew) {
            $createdDirs[] = str_replace($NEW_ROOT, '', $dir);
        }
        if (!@copy($src, $dst)) {
            printf("  [ERROR] 复制失败: %s\n", $dst);
            $errors++;
            continue;
        }
        // 复制后校验大小 + md5，确认无损
        clearstatcache(true, $dst);
        $srcMd5 = md5_file($src);
        $dstMd5 = md5_file($dst);
        if (filesize($dst) !== filesize($src) || $srcMd5 !== $dstMd5) {
            printf("  [ERROR] 校验不一致，删除本次副本: %s\n", $dst);
            @unlink($dst);
            $errors++;
            continue;
        }
        @chown($dst, 'www');
        @chgrp($dst, 'www');
        @chmod($dst, 0644);
        printf("  [OK   ] md5=%s\n", $dstMd5);
        $created[] = $f['dst'];
    }
    echo "\n";
}

if ($mode === 'run') {
    if ($created) {
        if (!is_dir($BACKUP_DIR)) {
            fwrite(STDERR, "备份目录不存在: {$BACKUP_DIR}\n");
            exit(2);
        }
        $rollback = $BACKUP_DIR . '/fix_missing_goods_img_files_' . date('Ymd_His') . '.rollback.sh';
        $lines = ["#!/bin/bash", "# 回滚：删除本次新增的图片副本（不涉及数据库）", "set -e", "R='{$NEW_ROOT}'"];
        foreach ($created as $rel) {
            $lines[] = 'rm -f "$R' . str_replace("'", "'\\''", $rel) . '"';
        }
        // 本次新建的目录（倒序）一并清理；只在空目录时删除，失败忽略
        foreach (array_reverse($createdDirs) as $rel) {
            $lines[] = 'rmdir "$R' . str_replace("'", "'\\''", $rel) . '" 2>/dev/null || true';
        }
        if (@file_put_contents($rollback, implode("\n", $lines) . "\n") === false) {
            fwrite(STDERR, "回滚脚本写入失败（需以 root 运行）: {$rollback}\n");
            exit(2);
        }
        @chmod($rollback, 0644);
        echo "新增文件 ", count($created), " 个；回滚脚本: {$rollback}\n";
    } else {
        echo "没有新增文件。\n";
    }
} else {
    echo "dry-run 结束（未改动任何文件）。执行: php fix_missing_goods_img_files.php run\n";
}

if ($errors > 0) {
    echo "存在 {$errors} 个错误，请先处理后重试。\n";
    exit(1);
}
