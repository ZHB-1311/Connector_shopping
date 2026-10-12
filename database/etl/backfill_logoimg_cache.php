<?php
/**
 * 一次性：把 sp_goods.logoimg 统一成「水印缓存地址」。
 *
 * 背景：logoimg 是用户端展示图。原先库里存原图路径 `/storage/product/<子目录>/img_1.jpg`，
 * 靠读取时 WatermarkService::mapUrl() 临时映射到水印缓存地址；任何漏映射的出口
 * （如用户中心浏览记录、足迹接口里的 goods.logoimg）都会把原图地址露给用户。
 * 现在统一让字段本身指向水印缓存地址（读取时 mapUrl() 只负责补版本令牌）：
 *   /storage/product/0.5K-AS-30PWB/img_1.jpg
 *     → /storage/watermark_image_cache/product/0.5K-AS-30PWB/img_1_watermark.jpg（存库时不含 ?v=）
 *
 * 处理两类行：
 *   1) logoimg 是原图路径（或为空，取轮播首图）；
 *   2) logoimg 指向源目录里预烘焙的 `*_watermark.*` 副本（旧保存链路留下的）：
 *      去掉后缀拿回原图（原图缺失时退轮播首图），改成缓存地址；并把那个预烘焙副本
 *      移到 BACKUP_DIR/logoimg_watermark_strays_<ts>/（移动非删除；仍被其它行引用则保留）。
 *   原图都找不到的行维持原样（无法再指向别处）。
 *
 * 幂等：已经是 /storage/watermark_image_cache/ 开头的行不动。
 *
 * 用法（服务器上）：
 *   php -d memory_limit=512M database/etl/backfill_logoimg_cache.php dry
 *   php -d memory_limit=512M database/etl/backfill_logoimg_cache.php run
 *
 * 回滚：run 写 backfill_logoimg_cache_<ts>.rollback.sql（把 logoimg 还原为原值）；
 * 移走的预烘焙副本在 logoimg_watermark_strays_<ts>/ 下，可手工移回。
 */

error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);

const DB_HOST    = '127.0.0.1';
const DB_PORT    = 3307;
const DB_NAME    = 'nshop_tp8_v2';
const DB_USER    = 'root';
const DB_PASS    = 'huayu2024';
const WEB_ROOT     = '/www/wwwroot/new.dzyjzj.com/public';
const CACHE_PREFIX = '/storage/watermark_image_cache/';
const BACKUP_DIR   = '/www/wwwroot/backups/new.dzyjzj.com/database';

const EXTS   = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'pdf'];
const SUFFIX = '_watermark';

$mode = $argv[1] ?? 'dry';
if (!in_array($mode, ['dry', 'run'], true)) {
    fwrite(STDERR, "用法：php backfill_logoimg_cache.php dry|run\n");
    exit(1);
}

$pdo = new PDO('mysql:host=' . DB_HOST . ';port=' . DB_PORT . ';dbname=' . DB_NAME . ';charset=utf8mb4', DB_USER, DB_PASS, [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
]);

function norm_path(string $p): string
{
    return preg_replace('#^(?:https?:)?//[^/]+#i', '', trim($p));
}

/** 源地址 → 缓存地址（不含版本令牌）；不可映射返回 ''。与 WatermarkService::cacheUrlFor 同规则 */
function cache_url_for(string $url): string
{
    $url = norm_path($url);
    if ($url === '' || strpos($url, '/storage/') !== 0) {
        return '';
    }
    $rel = ltrim(substr($url, strlen('/storage')), '/');
    foreach (['?', '#'] as $m) {
        if (($p = strpos($rel, $m)) !== false) $rel = substr($rel, 0, $p);
    }
    if ($rel === '' || strpos($rel, '..') !== false || strpos($rel, 'watermark_image_cache/') === 0) {
        return '';
    }
    $ext = strtolower(pathinfo($rel, PATHINFO_EXTENSION));
    if (!in_array($ext, EXTS, true)) return '';
    if (strpos(basename($rel), SUFFIX) !== false) return '';   // 已是水印副本

    $cacheRel = watermark_name($rel);

    // 百分号编码，与 WatermarkService::encodePath 一致（保留 / 与已有的 %）
    $cacheRel = preg_replace_callback('/[^A-Za-z0-9\-_.~!$&\'()*+,;=:@\/%]/', function ($m) {
        return rawurlencode($m[0]);
    }, $cacheRel);

    return CACHE_PREFIX . $cacheRel;
}

/** 在文件名后插入 _watermark（保留扩展名原大小写） */
function watermark_name(string $rel): string
{
    $dir  = strpos($rel, '/') !== false ? rtrim(dirname($rel), '/') : '';
    $base = pathinfo($rel, PATHINFO_FILENAME);
    $ext  = pathinfo($rel, PATHINFO_EXTENSION);
    $name = $base . SUFFIX . ($ext !== '' ? '.' . $ext : '');
    return $dir === '' ? $name : $dir . '/' . $name;
}

/** 去掉文件名的 _watermark 后缀；无后缀原样返回 */
function strip_watermark_name(string $rel): string
{
    $dir  = strpos($rel, '/') !== false ? rtrim(dirname($rel), '/') : '';
    $base = pathinfo($rel, PATHINFO_FILENAME);
    $ext  = pathinfo($rel, PATHINFO_EXTENSION);
    if (substr($base, -strlen(SUFFIX)) !== SUFFIX) return $rel;
    $name = substr($base, 0, -strlen(SUFFIX)) . ($ext !== '' ? '.' . $ext : '');
    return $dir === '' ? $name : $dir . '/' . $name;
}

/** 取字段里的首个地址（JSON 数组字符串 / 单值） */
function first_url(string $v): string
{
    $v = trim($v);
    if ($v === '') return '';
    if ($v[0] === '[') {
        $a = json_decode($v, true);
        return (is_array($a) && !empty($a[0])) ? (string) $a[0] : '';
    }
    return $v;
}

function file_exists_in_storage(string $storageUrl): bool
{
    $rel = ltrim(norm_path($storageUrl), '/');
    if ($rel === '' || strpos($rel, '/') === false) return false;
    return is_file(WEB_ROOT . '/' . $rel);
}

/* ===================== 规划 ===================== */

$updates = [];     // id => ['old'=>, 'new'=>, 'src'=>, 'stray'=>'']
$strayRefs = [];   // 预烘焙文件相对路径 => 引用它的行数

/* ---- 第一类：原图路径 / 空 ---- */
$rows = $pdo->query("SELECT id, logoimg, slider_image FROM sp_goods
    WHERE (logoimg <> '' AND logoimg IS NOT NULL AND logoimg NOT LIKE '/storage/watermark_image_cache/%')
       OR (logoimg = '' OR logoimg IS NULL)")
    ->fetchAll();
foreach ($rows as $r) {
    $id  = (int) $r['id'];
    $old = norm_path((string) $r['logoimg']);
    $src = $old !== '' ? $old : first_url((string) $r['slider_image']);
    $new = cache_url_for($src);
    if ($new === '' || $new === $old) continue;
    $updates[$id] = ['old' => (string) $r['logoimg'], 'new' => $new, 'src' => $src, 'stray' => ''];
}

/* ---- 第二类：logoimg 指向源目录预烘焙的 *_watermark.* ---- */
$unwaterRows = $pdo->query("SELECT id, logoimg, slider_image FROM sp_goods
    WHERE logoimg LIKE '%_watermark%' AND logoimg NOT LIKE '/storage/watermark_image_cache/%'")
    ->fetchAll();
foreach ($unwaterRows as $r) {
    $rel = ltrim(norm_path((string) $r['logoimg']), '/');
    if ($rel !== '') $strayRefs[$rel] = ($strayRefs[$rel] ?? 0) + 1;
}
foreach ($unwaterRows as $r) {
    $id  = (int) $r['id'];
    $old = norm_path((string) $r['logoimg']);
    $rel = ltrim($old, '/');

    // 去掉 _watermark 找原图；缺失则退轮播首图
    $src = '/storage/' . strip_watermark_name(ltrim(str_replace('/storage/', '', $rel), '/'));
    if (!file_exists_in_storage($src)) {
        $sl = first_url((string) $r['slider_image']);
        $src = file_exists_in_storage($sl) ? $sl : '';
    }
    $new = $src === '' ? '' : cache_url_for($src);
    if ($new === '') continue;   // 原图都找不到，维持原样

    $updates[$id] = ['old' => (string) $r['logoimg'], 'new' => $new, 'src' => $src, 'stray' => $rel];
}

/* ===================== 打印 ===================== */

$strays = array_filter(array_column($updates, 'stray'));
echo "待改写 logoimg：" . count($updates) . " 行（扫描 " . (count($rows) + count($unwaterRows)) . " 行）\n";
foreach (array_slice($updates, 0, 8, true) as $id => $x) {
    echo "  id={$id} {$x['src']} -> {$x['new']}\n";
}
echo "其中由预烘焙副本改指原图：" . count($strays) . " 行（磁盘上存在副本 " . count(array_filter($strays, fn($f) => is_file(WEB_ROOT . '/' . $f))) . " 个）\n";

if ($mode === 'dry') {
    echo "\n(干跑结束，未改动任何数据)\n";
    exit(0);
}
if (!$updates) {
    echo "无需改写。\n";
    exit(0);
}

/* ===================== 执行 ===================== */

if (!is_dir(BACKUP_DIR) && !@mkdir(BACKUP_DIR, 0755, true) && !is_dir(BACKUP_DIR)) {
    fwrite(STDERR, "无法创建备份目录 " . BACKUP_DIR . "\n");
    exit(1);
}
$ts   = date('Ymd_His');
$bak  = BACKUP_DIR . "/backfill_logoimg_cache_{$ts}.rollback.sql";
$strayDir = BACKUP_DIR . "/logoimg_watermark_strays_{$ts}";

$sql = "-- 回滚：backfill_logoimg_cache 于 {$ts} 把 logoimg 统一为水印缓存地址\n"
     . "-- 移走的预烘焙副本在 " . basename($strayDir) . "/ 下，可手工移回\n";
foreach ($updates as $id => $x) {
    $sql .= sprintf("UPDATE sp_goods SET logoimg='%s' WHERE id=%d;\n", addslashes($x['old']), $id);
}
file_put_contents($bak, $sql);
echo "回滚 SQL：{$bak}\n";

$pdo->beginTransaction();
try {
    $stmt = $pdo->prepare("UPDATE sp_goods SET logoimg = ? WHERE id = ?");
    foreach ($updates as $id => $x) $stmt->execute([$x['new'], $id]);
    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    fwrite(STDERR, "更新失败，已回滚：{$e->getMessage()}\n");
    exit(1);
}

// 移走不再被引用的预烘焙副本
$moved = 0; $kept = 0; $plannedRefs = array_count_values($strays);
foreach (array_unique($strays) as $rel) {
    if (($strayRefs[$rel] ?? 0) !== ($plannedRefs[$rel] ?? 0)) { $kept++; continue; }
    $from = WEB_ROOT . '/' . $rel;
    $to   = rtrim($strayDir, '/\\') . '/' . basename($rel);
    if (!is_file($from)) continue;
    if (!is_dir(dirname($to)) && !@mkdir(dirname($to), 0755, true) && !is_dir(dirname($to))) { echo "  MKDIR FAIL {$to}\n"; continue; }
    if (@rename($from, $to) || (@copy($from, $to) && @unlink($from))) $moved++;
    else echo "  MOVE FAIL {$from}\n";
}
if ($kept) echo "  保留副本 {$kept} 个（仍被未改写的行引用）\n";

echo "完成：改写 " . count($updates) . " 行，移走预烘焙副本 {$moved} 个 → {$strayDir}\n";
