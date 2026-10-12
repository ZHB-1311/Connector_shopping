<?php
/**
 * 一次性：把 sp_goods.logoimg 从「原图相对路径」改成「水印缓存地址」。
 *
 * 背景：logoimg 是用户端展示图。原先库里存原图路径 `/storage/product/<子目录>/img_1.jpg`，
 * 靠读取时 WatermarkService::mapUrl() 临时映射到水印缓存地址；任何漏映射的出口
 * （如用户中心浏览记录、足迹接口里的 goods.logoimg）都会把原图地址露给用户。
 * 现在统一让字段本身指向水印缓存地址（读取时 mapUrl() 只负责补版本令牌）：
 *   /storage/product/0.5K-AS-30PWB/img_1.jpg
 *     → /storage/watermark_image_cache/product/0.5K-AS-30PWB/img_1_watermark.jpg（存库时不含 ?v=）
 *
 * logoimg 为空的行取轮播首图生成；slider_image 也为空的行跳过。
 * 幂等：已经是 /storage/watermark_image_cache/ 开头的行不动。
 *
 * 用法（服务器上）：
 *   php -d memory_limit=512M database/etl/backfill_logoimg_cache.php dry
 *   php -d memory_limit=512M database/etl/backfill_logoimg_cache.php run
 */

error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);

const DB_HOST    = '127.0.0.1';
const DB_PORT    = 3307;
const DB_NAME    = 'nshop_tp8_v2';
const DB_USER    = 'root';
const DB_PASS    = 'huayu2024';
const CACHE_PREFIX = '/storage/watermark_image_cache/';
const BACKUP_DIR   = '/www/wwwroot/backups/new.dzyjzj.com/database';

const EXTS = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'pdf'];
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
    if ($url === '' || strpos($url, '/storage/') === false || strpos($url, '/storage/') !== 0) {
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

    $dir  = strpos($rel, '/') !== false ? rtrim(dirname($rel), '/') : '';
    $base = pathinfo($rel, PATHINFO_FILENAME);
    $extRaw = pathinfo($rel, PATHINFO_EXTENSION);              // 保留原大小写
    $name = $base . SUFFIX . ($extRaw !== '' ? '.' . $extRaw : '');
    $cacheRel = $dir === '' ? $name : $dir . '/' . $name;

    // 百分号编码，与 WatermarkService::encodePath 一致（保留 / 与已有的 %）
    $cacheRel = preg_replace_callback('/[^A-Za-z0-9\-_.~!$&\'()*+,;=:@\/%]/', function ($m) {
        return rawurlencode($m[0]);
    }, $cacheRel);

    return CACHE_PREFIX . $cacheRel;
}

/** 取字段里的首个地址（JSON 数组字符串 / 单值） */
function first_url(string $v): string
{
    $v = trim($v);
    if ($v === '') return '';
    if ($v[0] === '[') {
        $a = json_decode($v, true);
        if (is_array($a) && !empty($a[0])) return (string) $a[0];
        return '';
    }
    return $v;
}

$rows = $pdo->query("SELECT id, sku, logoimg, slider_image FROM sp_goods
    WHERE (logoimg <> '' AND logoimg IS NOT NULL AND logoimg NOT LIKE '/storage/watermark_image_cache/%')
       OR (logoimg = '' OR logoimg IS NULL)")
    ->fetchAll();

$plan = [];   // id => [old, new, src]
$skip = 0;
foreach ($rows as $r) {
    $id  = (int) $r['id'];
    $old = norm_path((string) $r['logoimg']);
    $src = $old !== '' ? $old : first_url((string) $r['slider_image']);
    $new = cache_url_for($src);
    if ($new === '' || $new === $old) { $skip++; continue; }
    $plan[$id] = ['old' => (string) $r['logoimg'], 'new' => $new, 'src' => $src];
}

echo "待改写 logoimg：" . count($plan) . " 行（扫描 " . count($rows) . " 行，跳过 {$skip}）\n";
echo "示例：\n";
foreach (array_slice($plan, 0, 8, true) as $id => $x) {
    echo "  id={$id} {$x['src']} -> {$x['new']}\n";
}

if ($mode === 'dry') {
    echo "\n(干跑结束，未改动任何数据)\n";
    exit(0);
}
if (!$plan) {
    echo "无需改写。\n";
    exit(0);
}

if (!is_dir(BACKUP_DIR) && !@mkdir(BACKUP_DIR, 0755, true) && !is_dir(BACKUP_DIR)) {
    fwrite(STDERR, "无法创建备份目录 " . BACKUP_DIR . "\n");
    exit(1);
}
$ts  = date('Ymd_His');
$bak = BACKUP_DIR . "/backfill_logoimg_cache_{$ts}.rollback.sql";
$sql = "-- 回滚：backfill_logoimg_cache 于 {$ts} 把 logoimg 由原图路径改为水印缓存地址\n";
foreach ($plan as $id => $x) {
    $sql .= sprintf("UPDATE sp_goods SET logoimg='%s' WHERE id=%d;\n", addslashes($x['old']), $id);
}
file_put_contents($bak, $sql);
echo "回滚 SQL：{$bak}\n";

$pdo->beginTransaction();
try {
    $stmt = $pdo->prepare("UPDATE sp_goods SET logoimg = ? WHERE id = ?");
    $n = 0;
    foreach ($plan as $id => $x) {
        $stmt->execute([$x['new'], $id]);
        $n++;
    }
    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    fwrite(STDERR, "更新失败，已回滚：{$e->getMessage()}\n");
    exit(1);
}

echo "完成：改写 {$n} 行。\n";
