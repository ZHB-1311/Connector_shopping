<?php
/**
 * S2 迁移：Product_Source=1 商品资源归位到 /storage/product/<SKU>/ 并按新规则改名。
 *
 * 规则（2026-10-21 用户确认）：
 *   目录 = 安全化 SKU；同 SKU 撞名时 id 最小者用 SKU，其余用 <SKU>-<商品id>
 *   slider_image[i] -> <SKU>_img{i+1}.<ext>     （logoimg = 首图的水印缓存地址）
 *   ppdf            -> <SKU>_pdf.<ext>          （epdf 一律等于 ppdf）
 *   img2d           -> <SKU>_2D图.<ext>
 *   img3d           -> <SKU>_3D图.<ext>
 *   img3dlist[i]    -> <SKU>_3D图集{i+1}.<ext>
 *   sgsimg          -> <SKU>_SGS图.<ext>
 *   comimg          -> <SKU>_承诺书.<ext>
 *   imglist[i]      -> <SKU>_备注图{i+1}.<ext>
 *
 * 只「复制」，不移动、不删除旧文件；旧站绝对地址只读下载。
 * 商品有任一被引用文件缺失/下载失败时整条跳过（不改库），写进 failures 清单。
 *
 * 用法（服务器上，root）：
 *   php migrate.php dry [--limit=20] [--id=2818]
 *   php migrate.php run [--limit=20] [--id=2818]
 *
 * 回滚：run 写 migrate_<ts>.rollback.sql（逐商品还原所有被改字段）。
 */

error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);

const DB_HOST = '127.0.0.1';
const DB_PORT = 3307;
const DB_NAME = 'nshop_tp8_v2';
const DB_USER = 'root';
const DB_PASS = 'huayu2024';

const PUBLIC_ROOT  = '/www/wwwroot/new.dzyjzj.com/public';
const STORAGE_ROOT = PUBLIC_ROOT . '/storage';
const PRODUCT_ROOT = STORAGE_ROOT . '/product';
const BACKUP_DIR   = '/www/wwwroot/backups/new.dzyjzj.com/database';
const WM_CACHE     = '/storage/watermark_image_cache';
const WM_SUFFIX    = '_watermark';

$mode  = $argv[1] ?? 'dry';
if (!in_array($mode, ['dry', 'run'], true)) {
    fwrite(STDERR, "用法：php migrate.php dry|run [--limit=N] [--id=N]\n");
    exit(1);
}
$limit = 0;
$onlyId = 0;
foreach ($argv as $a) {
    if (preg_match('/^--limit=(\d+)$/', $a, $m)) $limit = (int) $m[1];
    if (preg_match('/^--id=(\d+)$/', $a, $m)) $onlyId = (int) $m[1];
}

$pdo = new PDO(
    'mysql:host=' . DB_HOST . ';port=' . DB_PORT . ';dbname=' . DB_NAME . ';charset=utf8mb4',
    DB_USER,
    DB_PASS,
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]
);

/* ================= 工具 ================= */

function norm_path(string $v): string
{
    $v = trim($v);
    $v = preg_replace('#^(?:https?:)?//[^/]+#i', '', $v);
    return preg_replace('/[?#].*$/', '', $v);
}

function is_external(string $v): bool
{
    return (bool) preg_match('#^(?:https?:)?//#i', trim($v));
}

function safe_name(string $s): string
{
    $s = trim($s);
    $s = preg_replace('/[\/\\\\:*?"<>|\x00-\x1F]/u', '-', $s);
    $s = preg_replace('/-+/u', '-', $s);
    $s = trim($s, " .-\t\n\r");
    return $s === '' ? 'unknown' : $s;
}

/** 字段值 → ['kind'=>empty|external|local|invalid, 'rel'=>, 'abs'=>, 'url'=>] */
function resolve_source(string $raw): array
{
    $raw = trim($raw);
    if ($raw === '' || $raw === '[]' || $raw === 'null') {
        return ['kind' => 'empty', 'rel' => '', 'abs' => '', 'url' => ''];
    }
    if (is_external($raw)) {
        return ['kind' => 'external', 'rel' => '', 'abs' => '', 'url' => $raw];
    }
    $p = norm_path($raw);
    if (strpos($p, '/storage/') === 0) {
        $rel = substr($p, strlen('/storage/'));
    } elseif (strpos($p, 'storage/') === 0) {
        $rel = substr($p, strlen('storage/'));
    } else {
        return ['kind' => 'invalid', 'rel' => $p, 'abs' => '', 'url' => $raw];
    }
    return [
        'kind' => 'local',
        'rel'  => $rel,
        'abs'  => STORAGE_ROOT . '/' . rawurldecode($rel),
        'url'  => '/storage/' . $rel,
    ];
}

function ext_of(string $pathOrUrl): string
{
    $p = parse_url($pathOrUrl, PHP_URL_PATH) ?: $pathOrUrl;
    $e = pathinfo($p, PATHINFO_EXTENSION);
    return $e === '' ? '' : $e;
}

function target_name(string $field, int $index, string $sku, string $ext): string
{
    $s = $ext === '' ? '' : '.' . $ext;
    switch ($field) {
        case 'slider_image': return $sku . '_img' . ($index + 1) . $s;
        case 'ppdf':         return $sku . '_pdf' . $s;
        case 'img2d':        return $sku . '_2D图' . $s;
        case 'img3d':        return $sku . '_3D图' . $s;
        case 'img3dlist':    return $sku . '_3D图集' . ($index + 1) . $s;
        case 'sgsimg':       return $sku . '_SGS图' . $s;
        case 'comimg':       return $sku . '_承诺书' . $s;
        case 'imglist':      return $sku . '_备注图' . ($index + 1) . $s;
    }
    return $sku . '_' . $field . $s;
}

function decode_list(string $v): array
{
    $v = trim($v);
    if ($v === '' || $v === 'null' || $v === '[]') return [];
    if ($v[0] === '[') {
        $a = json_decode($v, true);
        return is_array($a) ? array_values(array_filter(array_map('strval', $a), fn($x) => trim($x) !== '')) : [];
    }
    return [$v];
}

/** 与 WatermarkService::cacheUrlFor 同规则（存库不含 ?v=） */
function cache_url_for(string $url): string
{
    $url = norm_path($url);
    if ($url === '' || strpos($url, '/storage/') !== 0) return '';
    $rel = ltrim(substr($url, strlen('/storage')), '/');
    if ($rel === '' || strpos($rel, '..') !== false) return '';
    if (strpos($rel, 'watermark_image_cache/') === 0) return '';
    $ext = strtolower(pathinfo($rel, PATHINFO_EXTENSION));
    if (!in_array($ext, ['jpg', 'jpeg', 'png', 'gif', 'webp', 'pdf'], true)) return '';
    $base = pathinfo($rel, PATHINFO_FILENAME);
    if (strpos($base, WM_SUFFIX) !== false) return '';

    $dir = strpos($rel, '/') !== false ? rtrim(dirname($rel), '/') : '';
    $name = pathinfo($rel, PATHINFO_FILENAME) . WM_SUFFIX . '.' . pathinfo($rel, PATHINFO_EXTENSION);
    $cacheRel = ($dir === '' ? '' : $dir . '/') . $name;
    $cacheRel = preg_replace_callback('/[^A-Za-z0-9\-_.~!$&\'()*+,;=:@\/%]/u', fn($m) => rawurlencode($m[0]), $cacheRel);
    return WM_CACHE . '/' . $cacheRel;
}

function media_type(string $ext): string
{
    $ext = strtolower($ext);
    if (in_array($ext, ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg', 'tif', 'tiff'], true)) return 'image';
    if ($ext === 'pdf') return 'pdf';
    if (in_array($ext, ['dwg', 'dxf', 'stp', 'step', 'igs', 'iges', 'sat', 'prt', 'sldprt', 'x_t', 'stl'], true)) return 'cad';
    if (in_array($ext, ['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'csv'], true)) return 'doc';
    if (in_array($ext, ['zip', 'rar', '7z', 'tar', 'gz'], true)) return 'archive';
    return 'other';
}

/** 下载外部（旧站）文件到临时路径；失败返回 null */
function fetch_external(string $url, string $tmpDir): ?string
{
    if (!is_dir($tmpDir) && !@mkdir($tmpDir, 0755, true) && !is_dir($tmpDir)) return null;
    $tmp = $tmpDir . '/' . md5($url) . '_' . basename(parse_url($url, PHP_URL_PATH) ?: 'file');
    if (is_file($tmp) && filesize($tmp) > 0) return $tmp;

    if (function_exists('curl_init')) {
        $fp = @fopen($tmp, 'wb');
        if (!$fp) return null;
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_FILE           => $fp,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_MAXREDIRS      => 5,
            CURLOPT_CONNECTTIMEOUT => 15,
            CURLOPT_TIMEOUT        => 120,
            CURLOPT_USERAGENT      => 'new.dzyjzj.com-migrate/1.0',
        ]);
        $ok = curl_exec($ch);
        $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        fclose($fp);
        if ($ok && $code >= 200 && $code < 300 && filesize($tmp) > 0) return $tmp;
        @unlink($tmp);
        return null;
    }
    $data = @file_get_contents($url);
    if ($data === false || $data === '') return null;
    file_put_contents($tmp, $data);
    return $tmp;
}

function copy_to(string $srcAbs, string $dstAbs): bool
{
    $dir = dirname($dstAbs);
    if (!is_dir($dir) && !@mkdir($dir, 0755, true) && !is_dir($dir)) return false;
    if (is_file($dstAbs) && filesize($dstAbs) === filesize($srcAbs)) return true;
    $tmp = $dstAbs . '.tmp' . getmypid();
    if (!@copy($srcAbs, $tmp)) {
        @unlink($tmp);
        return false;
    }
    if (!@rename($tmp, $dstAbs)) {
        @unlink($tmp);
        return false;
    }
    return true;
}

/* ================= 读取商品 ================= */

$sql = "SELECT id, sku, slider_image, logoimg, ppdf, epdf, img2d, img3d, img3dlist,
               sgsimg, comimg, imglist, media, update_time
        FROM sp_goods WHERE Product_Source = 1";
$params = [];
if ($onlyId > 0) {
    $sql .= ' AND id = ?';
    $params[] = $onlyId;
}
$sql .= ' ORDER BY id';
$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$rows = $stmt->fetchAll();
if ($limit > 0) $rows = array_slice($rows, 0, $limit);

/* 目录名（与 analyze.php 同一规则） */
$bySku = [];
foreach ($rows as $r) $bySku[safe_name((string) $r['sku'])][] = (int) $r['id'];
$dirOf = [];
foreach ($bySku as $safe => $ids) {
    sort($ids);
    foreach ($ids as $i => $id) $dirOf[$id] = $i === 0 ? $safe : $safe . '-' . $id;
}

/* ================= 主流程 ================= */

$ts     = date('Ymd_His');
$outDir = BACKUP_DIR . '/product_source1_normalize_' . $ts;
if ($mode === 'run' && !is_dir($outDir) && !@mkdir($outDir, 0755, true) && !is_dir($outDir)) {
    fwrite(STDERR, "无法创建输出目录 {$outDir}\n");
    exit(1);
}
$tmpDir = '/tmp/ps1_external';
if ($mode === 'run' && !is_dir($tmpDir)) @mkdir($tmpDir, 0755, true);

$rollback = "-- 回滚 migrate.php（{$ts}，Product_Source=1 资源归位）\n";
$manifest = [];
$failures = [];
$done = 0;
$copiedFiles = 0;
$copiedBytes = 0;

$updCols = ['slider_image', 'logoimg', 'ppdf', 'epdf', 'img2d', 'img3d', 'img3dlist', 'sgsimg', 'comimg', 'imglist', 'media'];
$updStmt = $pdo->prepare(
    'UPDATE sp_goods SET ' . implode(' = ?, ', $updCols) . ' = ?, update_time = ? WHERE id = ?'
);

$total = count($rows);
$n = 0;
foreach ($rows as $r) {
    $n++;
    $id   = (int) $r['id'];
    $sku  = (string) $r['sku'];
    $safe = $dirOf[$id];
    $dirRel = 'product/' . $safe;

    /* ---- 1. 规划每个字段的源 → 目标 ---- */
    $items = [];   // ['field','index','src','dstName','ext']
    $planField = function (string $field, array $values) use (&$items) {
        foreach (array_values($values) as $i => $v) {
            $items[] = ['field' => $field, 'index' => $i, 'raw' => (string) $v];
        }
    };
    $planField('slider_image', decode_list((string) $r['slider_image']));
    // PDF：ppdf 为空时退回 epdf（2 条历史数据）
    $pdfRaw = trim((string) $r['ppdf']) !== '' ? (string) $r['ppdf'] : (string) $r['epdf'];
    if (trim($pdfRaw) !== '') $planField('ppdf', [$pdfRaw]);
    foreach (['img2d', 'img3d', 'sgsimg', 'comimg'] as $f) {
        if (trim((string) $r[$f]) !== '') $planField($f, [(string) $r[$f]]);
    }
    $planField('img3dlist', decode_list((string) $r['img3dlist']));
    $planField('imglist', decode_list((string) $r['imglist']));

    /* ---- 2. 解析源、生成目标名 ---- */
    $problem = '';
    $targets = [];  // field => [index => url]
    foreach ($items as &$it) {
        $src = resolve_source($it['raw']);
        $it['src'] = $src;
        if ($src['kind'] === 'empty') continue;
        if ($src['kind'] === 'invalid') {
            $problem = "{$it['field']}[{$it['index']}] 非标准路径：" . $src['rel'];
            break;
        }
        $extRaw = ext_of($src['kind'] === 'local' ? $src['rel'] : $src['url']);
        $it['dstName'] = target_name($it['field'], $it['index'], $safe, $extRaw);
        $targets[$it['field']][$it['index']] = '/storage/' . $dirRel . '/' . $it['dstName'];
        $it['ext'] = $extRaw;
        if ($src['kind'] === 'local' && !is_file($src['abs'])) {
            $problem = "{$it['field']}[{$it['index']}] 源文件缺失：" . $src['rel'];
            break;
        }
    }
    unset($it);

    if ($problem === '' && empty($targets['slider_image'])) {
        $problem = 'slider_image 为空（主图无法生成）';
    }
    if ($problem !== '') {
        $failures[] = [$id, $sku, $problem];
        continue;
    }

    /* ---- 3. 复制 / 下载 ---- */
    $copyFail = '';
    foreach ($items as $it) {
        if (($it['src']['kind'] ?? '') === 'empty') continue;
        $srcAbs = $it['src']['abs'] ?? '';
        if (($it['src']['kind'] ?? '') === 'external') {
            $tmp = fetch_external($it['src']['url'], $tmpDir);
            if ($tmp === null) {
                $copyFail = "{$it['field']}[{$it['index']}] 外部下载失败：" . $it['src']['url'];
                break;
            }
            $srcAbs = $tmp;
        }
        if ($srcAbs === '' || !is_file($srcAbs)) {
            $copyFail = "{$it['field']}[{$it['index']}] 源文件不可读";
            break;
        }
        $dstAbs = PRODUCT_ROOT . '/' . $safe . '/' . $it['dstName'];
        if ($mode === 'run') {
            if (!copy_to($srcAbs, $dstAbs)) {
                $copyFail = "{$it['field']}[{$it['index']}] 复制失败 → {$dstAbs}";
                break;
            }
        }
        $copiedFiles++;
        $copiedBytes += (int) filesize($srcAbs);
    }
    if ($copyFail !== '') {
        $failures[] = [$id, $sku, $copyFail];
        continue;
    }

    /* ---- 4. 组装新字段值 ---- */
    $new = [];
    $new['slider_image'] = json_encode(array_values($targets['slider_image']), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    $new['ppdf'] = $targets['ppdf'][0] ?? '';
    $new['epdf'] = $new['ppdf'];
    foreach (['img2d', 'img3d', 'sgsimg', 'comimg'] as $f) {
        $new[$f] = $targets[$f][0] ?? '';
    }
    foreach (['img3dlist', 'imglist'] as $f) {
        $new[$f] = isset($targets[$f])
            ? json_encode(array_values($targets[$f]), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)
            : '[]';
    }
    $new['logoimg'] = cache_url_for($new['slider_image'] !== '' ? ($targets['slider_image'][0] ?? '') : '');

    /* media 索引：与 media_index.php 同结构，只含本次迁移的文件 */
    $mediaList = [];
    $sort = 0;
    foreach ($items as $it) {
        if (($it['src']['kind'] ?? '') === 'empty') continue;
        $url = $targets[$it['field']][$it['index']] ?? '';
        if ($url === '') continue;
        $rel = ltrim($url, '/');
        $mediaList[] = [
            'type' => media_type($it['ext']),
            'name' => $it['dstName'],
            'path' => $rel,
            'main' => ($it['field'] === 'slider_image' && $it['index'] === 0) ? 1 : 0,
            'sort' => $sort++,
        ];
    }
    $new['media'] = json_encode($mediaList, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

    /* ---- 5. 写库 ---- */
    if ($mode === 'run') {
        $rollback .= sprintf(
            "UPDATE sp_goods SET slider_image='%s', logoimg='%s', ppdf='%s', epdf='%s', img2d='%s', img3d='%s', img3dlist='%s', sgsimg='%s', comimg='%s', imglist='%s', media=%s, update_time='%s' WHERE id=%d;\n",
            addslashes((string) $r['slider_image']),
            addslashes((string) $r['logoimg']),
            addslashes((string) $r['ppdf']),
            addslashes((string) $r['epdf']),
            addslashes((string) $r['img2d']),
            addslashes((string) $r['img3d']),
            addslashes((string) $r['img3dlist']),
            addslashes((string) $r['sgsimg']),
            addslashes((string) $r['comimg']),
            addslashes((string) $r['imglist']),
            $r['media'] === null ? 'NULL' : "'" . addslashes((string) $r['media']) . "'",
            addslashes((string) $r['update_time']),
            $id
        );

        try {
            $updStmt->execute([
                $new['slider_image'], $new['logoimg'], $new['ppdf'], $new['epdf'],
                $new['img2d'], $new['img3d'], $new['img3dlist'], $new['sgsimg'],
                $new['comimg'], $new['imglist'], $new['media'],
                date('Y-m-d H:i:s'), $id,
            ]);
        } catch (Throwable $e) {
            $failures[] = [$id, $sku, '写库失败：' . $e->getMessage()];
            continue;
        }
    }

    $manifest[] = [$id, $sku, $safe, $new['slider_image'], $new['ppdf'], count($mediaList)];
    $done++;

    if ($n % 200 === 0 || $n === $total) {
        echo "[{$n}/{$total}] 已完成 {$done}，失败 " . count($failures) . "\n";
    }
}

/* ================= 输出 ================= */

echo "\n模式：{$mode}\n";
echo "商品：{$total}，成功 {$done}，失败/跳过 " . count($failures) . "\n";
echo "文件：{$copiedFiles} 个，" . number_format($copiedBytes / 1048576, 2) . " MB\n";

if ($mode === 'run') {
    file_put_contents($outDir . '/migrate.rollback.sql', $rollback);
    $fp = fopen($outDir . '/manifest.csv', 'wb');
    fwrite($fp, "\xEF\xBB\xBF");
    fputcsv($fp, ['商品id', 'SKU', '目标目录', 'slider_image(新)', 'ppdf(新)', 'media行数']);
    foreach ($manifest as $m) fputcsv($fp, $m);
    fclose($fp);
    $fp = fopen($outDir . '/failures.csv', 'wb');
    fwrite($fp, "\xEF\xBB\xBF");
    fputcsv($fp, ['商品id', 'SKU', '原因']);
    foreach ($failures as $f) fputcsv($fp, $f);
    fclose($fp);
    echo "回滚 SQL：{$outDir}/migrate.rollback.sql\n";
    echo "清单：{$outDir}/manifest.csv\n";
    echo "失败清单：{$outDir}/failures.csv\n";
} else {
    echo "\n(干跑结束，未复制文件、未改库)\n";
    echo "失败/跳过明细（前 30）：\n";
    foreach (array_slice($failures, 0, 30) as $f) echo "  {$f[0]} | {$f[1]} | {$f[2]}\n";
}
