<?php
/**
 * 一次性修复：把商品资料 PDF（ppdf/epdf）从 /storage/files/<日期>/ 归位到
 * /storage/product/<子目录>/，与同商品的轮播图放在同一目录。
 *
 * 背景：后台商品编辑器上传走 /admin/attachment/upload，落盘在 files/<日期>/，
 * 而商品图片保存时会归档到 product/<子目录>/。PDF 原先未纳入归档，导致同一商品的
 * 图片与资料分散两处（例：商品 303254 的轮播图在 product/303254/，epdf 却在 files/20261012/）。
 * 代码侧已在 app/admin/service/GoodsService.php::archiveGoodsImages 纳入 ppdf/epdf；
 * 本脚本处理存量已落库、不会再被保存的行。
 *
 * 子目录取值与代码一致：优先沿用该商品图片已有的 product/<子目录>（与轮播图同目录），
 * 没有时用 SKU（存盘安全化），再退到商品 ID。
 *
 * 另外补齐 ppdf：ppdf 为空而 epdf 非空的行，把 ppdf 设为同一原始文件（与代码补齐规则一致，
 * ppdf 供管理员下载原图、epdf 供普通用户下载水印版）。
 *
 * 用法（务必在服务器上、用 PHP8.2 执行）：
 *   php -d memory_limit=512M database/etl/fix_goods_pdf_archive.php dry   # 干跑，只打印计划
 *   php -d memory_limit=512M database/etl/fix_goods_pdf_archive.php run   # 备份(行级回滚 SQL) → 复制文件 → 更新 DB
 *
 * 回滚：run 会在 BACKUP_DIR 写 fix_goods_pdf_archive_<ts>.rollback.sql，
 * 执行它即可把 epdf/ppdf 还原为原值（原文件按「只复制不搬移」保留，无需还原文件）。
 */

error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);

const DB_HOST    = '127.0.0.1';
const DB_PORT    = 3307;
const DB_NAME    = 'nshop_tp8_v2';
const DB_USER    = 'root';
const DB_PASS    = 'huayu2024';
const WEB_ROOT   = '/www/wwwroot/new.dzyjzj.com/public';
const BACKUP_DIR = '/www/wwwroot/backups/new.dzyjzj.com/database';

/** PDF 字段 + 用于推断已有 product/<子目录> 的图片字段 */
const PDF_FIELDS   = ['ppdf', 'epdf'];
const IMAGE_FIELDS = ['logoimg', 'slider_image', 'img3dlist', 'img2d', 'img3d', 'sgsimg', 'comimg'];

$mode = $argv[1] ?? 'dry';
if (!in_array($mode, ['dry', 'run'], true)) {
    fwrite(STDERR, "用法：php fix_goods_pdf_archive.php dry|run\n");
    exit(1);
}

$pdo = new PDO('mysql:host=' . DB_HOST . ';port=' . DB_PORT . ';dbname=' . DB_NAME . ';charset=utf8mb4', DB_USER, DB_PASS, [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
]);

/** 去掉域名前缀，统一成 /storage/... 相对路径 */
function norm_path(string $p): string
{
    $p = trim($p);
    $p = preg_replace('#^(?:https?:)?//[^/]+#i', '', $p);
    return $p;
}

/** storage 下的相对路径（去 /storage/、去查询串、rawurldecode） */
function storage_rel(string $p): string
{
    $p = norm_path($p);
    $pos = strpos($p, '/storage/');
    $rel = $pos !== false ? substr($p, $pos + strlen('/storage/')) : ltrim($p, '/');
    foreach (['?', '#'] as $m) {
        if (($i = strpos($rel, $m)) !== false) $rel = substr($rel, 0, $i);
    }
    return rawurldecode($rel);
}

/** 字段值（JSON 数组字符串 / 数组 / 单值）里是否已有 /storage/product/<子目录>/ */
function product_sub_from_value($value): string
{
    if (is_array($value)) {
        foreach ($value as $v) {
            $s = product_sub_from_value($v);
            if ($s !== '') return $s;
        }
        return '';
    }
    if (!is_string($value) || $value === '') return '';
    if ($value[0] === '[') {
        $arr = json_decode($value, true);
        if (is_array($arr)) return product_sub_from_value($arr);
    }
    if (preg_match('#/storage/product/([^/]+)/#i', $value, $m)) {
        $sub = rawurldecode($m[1]);
        if ($sub !== '' && strpos($sub, '..') === false) return $sub;
    }
    return '';
}

/** SKU 存盘安全化；为空用商品 ID */
function goods_sub_dir(string $sku, int $id): string
{
    $sku = trim($sku);
    if ($sku !== '') {
        $safe = preg_replace('#[\\\\/:*?"<>|\x00-\x1f]#u', '_', $sku);
        $safe = trim(str_replace('..', '_', $safe), " .\t");
        if ($safe !== '') return $safe;
    }
    return (string) $id;
}

/** 同内容判定 */
function is_same_file(string $a, string $b): bool
{
    return is_file($b) && filesize($a) === filesize($b) && md5_file($a) === md5_file($b);
}

/** 目标已存在且内容不同时，追加 _1/_2… 避免覆盖 */
function unique_name(string $name, string $dir): string
{
    $ext  = pathinfo($name, PATHINFO_EXTENSION);
    $base = pathinfo($name, PATHINFO_FILENAME);
    for ($i = 1; $i < 100; $i++) {
        $c = $base . '_' . $i . ($ext !== '' ? '.' . $ext : '');
        if (!is_file(rtrim($dir, '/\\') . DIRECTORY_SEPARATOR . $c)) return $c;
    }
    return uniqid() . ($ext !== '' ? '.' . $ext : '');
}

/** 孤儿判定：非空、且不在 /storage/product/|/storage/Product/ 下 */
$rows = $pdo->query("SELECT id, sku, logoimg, slider_image, img3dlist, img2d, img3d, sgsimg, comimg, ppdf, epdf
    FROM sp_goods
    WHERE (ppdf <> '' AND ppdf IS NOT NULL AND ppdf NOT LIKE '%/storage/product/%' AND ppdf NOT LIKE '%/storage/Product/%')
       OR (epdf <> '' AND epdf IS NOT NULL AND epdf NOT LIKE '%/storage/product/%' AND epdf NOT LIKE '%/storage/Product/%')")
    ->fetchAll();

$plan = [];
$missing = [];

foreach ($rows as $r) {
    $id = (int) $r['id'];
    $sub = '';
    foreach (IMAGE_FIELDS as $f) {
        $sub = product_sub_from_value($r[$f] ?? '');
        if ($sub !== '') break;
    }
    if ($sub === '') $sub = goods_sub_dir((string) $r['sku'], $id);

    foreach (PDF_FIELDS as $f) {
        $old = norm_path((string) $r[$f]);
        if ($old === '') continue;
        if (preg_match('#/storage/[Pp]roduct/#', $old)) continue; // 已就位
        $rel = storage_rel($old);
        if ($rel === '' || strpos($rel, '..') !== false) continue;

        $src   = WEB_ROOT . '/storage/' . $rel;
        $dir   = WEB_ROOT . '/storage/product/' . $sub;
        $name  = basename($rel);
        $dst   = rtrim($dir, '/\\') . DIRECTORY_SEPARATOR . $name;
        $new   = '/storage/product/' . $sub . '/' . $name;

        if (!is_file($src)) {
            $missing[] = "$id/$f $old";
        } elseif (is_file($dst) && !is_same_file($src, $dst)) {
            $name = unique_name($name, $dir);
            $dst  = rtrim($dir, '/\\') . DIRECTORY_SEPARATOR . $name;
            $new  = '/storage/product/' . $sub . '/' . $name;
        }

        $plan[] = ['id' => $id, 'field' => $f, 'old' => $old, 'new' => $new, 'src' => $src, 'dst' => $dst];
    }
}

// ---------- 步骤 2：ppdf 为空、epdf 非空 → ppdf 用同一原始文件补齐 ----------
// 与 app/admin/service/GoodsService.php::dealBase 的补齐规则一致：后台资料 PDF 只需上传一次，
// ppdf（管理员/运维下载的原图，不做水印映射）与 epdf（普通用户下载，经实时水印）指向同一原始文件。
$fillRows = $pdo->query("SELECT id, epdf FROM sp_goods
    WHERE (ppdf = '' OR ppdf IS NULL) AND epdf <> '' AND epdf IS NOT NULL")->fetchAll();

echo "待归位 PDF：商品 " . count($rows) . " 个，字段 " . count($plan) . " 处，缺失源文件 " . count($missing) . "\n";
foreach (array_slice($missing, 0, 20) as $m) echo "  MISSING $m\n";
foreach ($plan as $x) echo "  id={$x['id']} {$x['field']}: {$x['old']} -> {$x['new']}\n";
echo "待补 ppdf（空→取 epdf）：" . count($fillRows) . " 行\n";
foreach (array_slice($fillRows, 0, 20) as $r) echo "  id={$r['id']} ppdf <- {$r['epdf']}\n";

if (!$plan && !$missing && !$fillRows) {
    echo "没有需要处理的行。\n";
    exit(0);
}

if ($mode === 'dry') {
    echo "\n(干跑结束，未改动任何数据)\n";
    exit(0);
}

// ---------- run ----------
if (!is_dir(BACKUP_DIR) && !@mkdir(BACKUP_DIR, 0755, true) && !is_dir(BACKUP_DIR)) {
    fwrite(STDERR, "无法创建备份目录 " . BACKUP_DIR . "\n");
    exit(1);
}
$ts   = date('Ymd_His');
$bak  = BACKUP_DIR . "/fix_goods_pdf_archive_{$ts}.rollback.sql";
$sql  = "-- 回滚：fix_goods_pdf_archive 于 {$ts} 把 PDF 归位到 product/<子目录> 并补齐 ppdf\n"
      . "-- 执行本文件可把 epdf/ppdf 还原为原值（原文件未删除）\n";
$ids = array_unique(array_merge(array_column($rows, 'id'), array_column($fillRows, 'id')));
$origByRow = [];
if ($ids) {
    $in = implode(',', array_map('intval', $ids));
    foreach ($pdo->query("SELECT id, ppdf, epdf FROM sp_goods WHERE id IN ($in)")->fetchAll() as $o) {
        $origByRow[(int) $o['id']] = ['ppdf' => (string) $o['ppdf'], 'epdf' => (string) $o['epdf']];
    }
}
foreach ($origByRow as $id => $o) {
    $sql .= sprintf("UPDATE sp_goods SET ppdf='%s', epdf='%s' WHERE id=%d;\n",
        addslashes($o['ppdf']), addslashes($o['epdf']), $id);
}
file_put_contents($bak, $sql);
echo "回滚 SQL：{$bak}\n";

$done = 0; $failed = 0; $updates = [];   // id => [field => new]
foreach ($plan as $x) {
    $src = $x['src']; $dst = $x['dst'];
    $ok = false;
    if (is_file($dst) && is_same_file($src, $dst)) {
        $ok = true;                                   // 已就位
    } else {
        $dir = dirname($dst);
        if (!is_dir($dir) && !@mkdir($dir, 0755, true) && !is_dir($dir)) {
            echo "  MKFAIL {$dir}\n";
        } else {
            $ok = @copy($src, $dst);
        }
    }
    if ($ok) {
        $updates[$x['id']][$x['field']] = $x['new'];
        $done++;
    } else {
        echo "  FAIL id={$x['id']} {$x['field']} {$x['old']}\n";
        $failed++;
    }
}

// 步骤 2：ppdf 补齐（若该行 epdf 刚被归位，用归位后的新地址）
$filled = 0;
foreach ($fillRows as $r) {
    $id  = (int) $r['id'];
    $epd = $updates[$id]['epdf'] ?? (string) $r['epdf'];
    if ($epd === '' || isset($updates[$id]['ppdf'])) continue;
    $updates[$id]['ppdf'] = $epd;
    $filled++;
}

$pdo->beginTransaction();
try {
    foreach ($updates as $id => $cols) {
        $set = [];
        foreach ($cols as $f => $v) $set[] = "`$f`=" . $pdo->quote($v);
        $pdo->exec("UPDATE sp_goods SET " . implode(',', $set) . " WHERE id=" . (int) $id);
    }
    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    fwrite(STDERR, "DB 更新失败，已回滚：{$e->getMessage()}\n");
    exit(1);
}

echo "完成：文件归位 {$done} 处，失败 {$failed} 处，补齐 ppdf {$filled} 行，DB 更新 " . count($updates) . " 行。\n";
