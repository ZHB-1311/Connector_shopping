<?php
/**
 * 一次性修复：商品资料 PDF（ppdf/epdf）的落盘与命名，让它和商品图片一样只走
 * 「源文件 + 实时水印缓存」两处目录。
 *
 * 三个步骤（按序执行）：
 *   1) 归位：ppdf/epdf 不在 /storage/product/<子目录>/ 的（后台编辑器上传落到 /storage/files/<日期>/），
 *      复制到 product/<子目录>/ 并改写为相对路径。子目录优先沿用该商品图片已在的
 *      product/<子目录>（与轮播图同目录），没有才按 SKU、再退商品 ID。
 *   2) 去预烘焙：epdf 指向源目录里预烘焙的 *_watermark.pdf 的行，改回原图（ppdf）。
 *      旧逻辑把水印副本与源文件混放在 product/<子目录>/，绕开了统一的实时水印缓存目录
 *      /storage/watermark_image_cache/；改回原图后由 WatermarkService 按需合成水印。
 *      源目录里那个 *_watermark.pdf 会移到 BACKUP_DIR/pdf_watermark_strays_<ts>/（移动而非删除，可还原）。
 *   3) 补 ppdf：ppdf 为空而 epdf 非空的行，用同一原始文件补齐（管理员看 ppdf 原图、普通用户看 epdf 水印版）。
 *
 * 用法（务必在服务器上、用 PHP8.2 执行）：
 *   php -d memory_limit=512M database/etl/fix_goods_pdf_archive.php dry   # 干跑，只打印计划
 *   php -d memory_limit=512M database/etl/fix_goods_pdf_archive.php run   # 备份(行级回滚 SQL) → 文件操作 → 更新 DB
 *
 * 回滚：run 写 fix_goods_pdf_archive_<ts>.rollback.sql（把 ppdf/epdf 还原为原值）；
 * 步骤 1 是「只复制不搬移」，源文件保留，无需还原文件；步骤 2 移走的 *_watermark.pdf
 * 在 pdf_watermark_strays_<ts>/ 下，需要时可手工移回。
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
    return preg_replace('#^(?:https?:)?//[^/]+#i', '', $p);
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

function is_same_file(string $a, string $b): bool
{
    return is_file($b) && filesize($a) === filesize($b) && md5_file($a) === md5_file($b);
}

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

/* ===================== 规划 ===================== */

$relocate = [];    // 步骤1：['id','field','old','new','src','dst']
$unwater  = [];    // 步骤2：['id','field'=>'epdf','old','new','strayRel']
$fill     = [];    // 步骤3：['id','field'=>'ppdf','old','new']
$missing  = [];
$effective = [];   // id => [field => 已改写后的值]，供后续步骤读取

// ---- 步骤 1：ppdf/epdf 不在 /storage/product/ 下的行 ----
$relocateRows = $pdo->query("SELECT id, sku, logoimg, slider_image, img3dlist, img2d, img3d, sgsimg, comimg, ppdf, epdf
    FROM sp_goods
    WHERE (ppdf <> '' AND ppdf IS NOT NULL AND ppdf NOT LIKE '%/storage/product/%' AND ppdf NOT LIKE '%/storage/Product/%')
       OR (epdf <> '' AND epdf IS NOT NULL AND epdf NOT LIKE '%/storage/product/%' AND epdf NOT LIKE '%/storage/Product/%')")
    ->fetchAll();

foreach ($relocateRows as $r) {
    $id  = (int) $r['id'];
    $sub = '';
    foreach (IMAGE_FIELDS as $f) {
        $sub = product_sub_from_value($r[$f] ?? '');
        if ($sub !== '') break;
    }
    if ($sub === '') $sub = goods_sub_dir((string) $r['sku'], $id);

    foreach (PDF_FIELDS as $f) {
        $old = norm_path((string) $r[$f]);
        if ($old === '') continue;
        if (preg_match('#/storage/[Pp]roduct/#', $old)) continue;   // 已在 product/ 下

        $rel = storage_rel($old);
        if ($rel === '' || strpos($rel, '..') !== false) continue;

        $src  = WEB_ROOT . '/storage/' . $rel;
        $dir  = WEB_ROOT . '/storage/product/' . $sub;
        $name = basename($rel);
        $dst  = rtrim($dir, '/\\') . DIRECTORY_SEPARATOR . $name;

        if (!is_file($src)) {
            // 本机没有源文件（迁移遗留）：保持原值，只记录
            $missing[] = "$id/$f $old";
            continue;
        }
        if (is_file($dst) && !is_same_file($src, $dst)) {
            $name = unique_name($name, $dir);
            $dst  = rtrim($dir, '/\\') . DIRECTORY_SEPARATOR . $name;
        }
        $relocate[] = ['id' => $id, 'field' => $f, 'old' => $old, 'new' => '/storage/product/' . $sub . '/' . $name, 'src' => $src, 'dst' => $dst];
        $effective[$id][$f] = '/storage/product/' . $sub . '/' . $name;
    }
}

// ---- 步骤 2：epdf 指向源目录里预烘焙的 *_watermark.* ----
$unwaterRows = $pdo->query("SELECT id, ppdf, epdf FROM sp_goods WHERE epdf LIKE '%_watermark%'")->fetchAll();

// 同一份预烘焙副本可能被多行引用：只有「所有引用它的行都在本次改写范围内」时才能移走该文件
$refCount = [];     // 预烘焙路径 => 引用行数
foreach ($unwaterRows as $r) {
    $k = norm_path((string) $r['epdf']);
    if ($k !== '') $refCount[$k] = ($refCount[$k] ?? 0) + 1;
}
$plannedCount = []; // 预烘焙路径 => 本次将改写的行数

foreach ($unwaterRows as $r) {
    $id  = (int) $r['id'];
    $old = norm_path((string) $r['epdf']);
    if ($old === '' || strpos(basename($old), '_watermark') === false) continue;

    // 原图取 ppdf（若步骤 1 已改写则用改写后的值）
    $raw = $effective[$id]['ppdf'] ?? norm_path((string) $r['ppdf']);
    $rawRel = $raw === '' ? '' : storage_rel($raw);
    if ($rawRel === '' || !is_file(WEB_ROOT . '/storage/' . $rawRel)) {
        $missing[] = "$id/epdf 原图缺失，跳过去预烘焙：{$raw}";
        continue;
    }
    $strayRel = '';
    if (is_file(WEB_ROOT . '/storage/' . storage_rel($old))) {
        $strayRel = storage_rel($old);      // 待移走的预烘焙副本
    }
    $unwater[] = ['id' => $id, 'field' => 'epdf', 'old' => $old, 'new' => $raw, 'strayRel' => $strayRel];
    $plannedCount[$old] = ($plannedCount[$old] ?? 0) + 1;
    $effective[$id]['epdf'] = $raw;
}

// ---- 步骤 3：ppdf 为空、epdf 非空 → 补齐 ----
$fillRows = $pdo->query("SELECT id, epdf FROM sp_goods
    WHERE (ppdf = '' OR ppdf IS NULL) AND epdf <> '' AND epdf IS NOT NULL")->fetchAll();
foreach ($fillRows as $r) {
    $id  = (int) $r['id'];
    $epd = $effective[$id]['epdf'] ?? norm_path((string) $r['epdf']);
    if ($epd === '') continue;
    $fill[] = ['id' => $id, 'field' => 'ppdf', 'old' => '', 'new' => $epd];
    $effective[$id]['ppdf'] = $epd;
}


/* ===================== 打印计划 ===================== */

echo "步骤1 归位（不在 product/ 下的 PDF）：" . count($relocate) . " 处\n";
foreach (array_slice($relocate, 0, 20) as $x) echo "  id={$x['id']} {$x['field']}: {$x['old']} -> {$x['new']}\n";
$strayExisting = array_filter($unwater, fn($x) => $x['strayRel'] !== '');
$strayMovable  = array_filter($strayExisting, fn($x) => ($refCount[$x['old']] ?? 0) === ($plannedCount[$x['old']] ?? 0));
echo "步骤2 去预烘焙（epdf 指 *_watermark.*）：" . count($unwater) . " 行"
    . "（副本存在 " . count($strayExisting) . " 个，可移走 " . count($strayMovable) . " 个）\n";
foreach (array_slice($unwater, 0, 20) as $x) echo "  id={$x['id']} epdf: {$x['old']} -> {$x['new']}\n";
echo "步骤3 补 ppdf（空→取 epdf）：" . count($fill) . " 行\n";
foreach (array_slice($fill, 0, 20) as $x) echo "  id={$x['id']} ppdf <- {$x['new']}\n";
echo "跳过/缺失源文件：" . count($missing) . " 条\n";
foreach (array_slice($missing, 0, 20) as $m) echo "  SKIP $m\n";

if (!$relocate && !$unwater && !$fill) {
    echo "没有需要处理的行。\n";
    exit(0);
}
if ($mode === 'dry') {
    echo "\n(干跑结束，未改动任何数据)\n";
    exit(0);
}

/* ===================== 执行 ===================== */

if (!is_dir(BACKUP_DIR) && !@mkdir(BACKUP_DIR, 0755, true) && !is_dir(BACKUP_DIR)) {
    fwrite(STDERR, "无法创建备份目录 " . BACKUP_DIR . "\n");
    exit(1);
}
$ts    = date('Ymd_His');
$bak   = BACKUP_DIR . "/fix_goods_pdf_archive_{$ts}.rollback.sql";
$strayDir = BACKUP_DIR . "/pdf_watermark_strays_{$ts}";

// 行级回滚 SQL（覆盖三步涉及的并集）
$ids = array_unique(array_merge(
    array_column($relocate, 'id'), array_column($unwater, 'id'), array_column($fill, 'id')
));
$sql = "-- 回滚：fix_goods_pdf_archive 于 {$ts}（归位 PDF / 去预烘焙 / 补 ppdf）\n"
     . "-- 执行本文件把 ppdf/epdf 还原为原值；步骤1 源文件未搬移，步骤2 移走的副本在 "
     . basename($strayDir) . "/\n";
if ($ids) {
    $in = implode(',', array_map('intval', $ids));
    foreach ($pdo->query("SELECT id, ppdf, epdf FROM sp_goods WHERE id IN ($in)")->fetchAll() as $o) {
        $sql .= sprintf("UPDATE sp_goods SET ppdf='%s', epdf='%s' WHERE id=%d;\n",
            addslashes((string) $o['ppdf']), addslashes((string) $o['epdf']), (int) $o['id']);
    }
}
file_put_contents($bak, $sql);
echo "回滚 SQL：{$bak}\n";

// 步骤 1：复制文件
$done = 0; $failed = 0;
foreach ($relocate as $x) {
    $ok = false;
    if (is_file($x['dst']) && is_same_file($x['src'], $x['dst'])) {
        $ok = true;
    } else {
        $dir = dirname($x['dst']);
        if (!is_dir($dir) && !@mkdir($dir, 0755, true) && !is_dir($dir)) {
            echo "  MKFAIL {$dir}\n";
        } else {
            $ok = @copy($x['src'], $x['dst']);
        }
    }
    if ($ok) $done++;
    else { echo "  FAIL id={$x['id']} {$x['field']} {$x['old']}\n"; $failed++; }
}

// 步骤 2：移走预烘焙副本（移动而非删除；仅当所有引用它的行都被改写时才动）
$moved = 0; $kept = 0;
foreach ($unwater as $x) {
    if ($x['strayRel'] === '') continue;
    if (($refCount[$x['old']] ?? 0) !== ($plannedCount[$x['old']] ?? 0)) {
        $kept++;    // 仍有未改写的行引用它，保留文件
        continue;
    }
    $from = WEB_ROOT . '/storage/' . $x['strayRel'];
    $to   = rtrim($strayDir, '/\\') . DIRECTORY_SEPARATOR . basename($x['strayRel']);
    if (!is_file($from)) continue;
    if (!is_dir(dirname($to)) && !@mkdir(dirname($to), 0755, true) && !is_dir(dirname($to))) {
        echo "  STRAY-MKFAIL {$to}\n";
        continue;
    }
    if (@rename($from, $to) || (@copy($from, $to) && @unlink($from))) $moved++;
    else echo "  STRAY-FAIL {$from}\n";
}
if ($kept) echo "  保留副本 {$kept} 个（仍被未改写的行引用）\n";

// 步骤 1+2+3：写库
$updates = [];
foreach ($relocate as $x) $updates[$x['id']][$x['field']] = $x['new'];
foreach ($unwater as $x)  $updates[$x['id']][$x['field']] = $x['new'];
foreach ($fill as $x)     $updates[$x['id']][$x['field']] = $x['new'];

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

echo "完成：归位文件 {$done}（失败 {$failed}），移走预烘焙副本 {$moved} 个 → {$strayDir}，"
    . "补 ppdf " . count($fill) . " 行，DB 更新 " . count($updates) . " 行。\n";
