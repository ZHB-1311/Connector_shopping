<?php
/**
 * S0 只读盘点：Product_Source=1 商品的水印/存储规范化清单。
 *
 * 不写数据库、不改文件，只输出：
 *   - plan.csv      每个「字段值 → 目标文件」的逐条计划（含状态）
 *   - summary.txt   汇总统计
 *   - report.json   机器可读汇总
 *
 * 目标口径（与方案一致）：
 *   目录 = /storage/product/<安全化SKU>[/-<商品id> 若 SKU 撞名]
 *   slider_image[i] -> <SKU>_img{i+1}.<ext>
 *   ppdf            -> <SKU>_pdf.<ext>
 *   epdf            -> 同 ppdf（一律收敛）
 *   img2d           -> <SKU>_2D图.<ext>
 *   img3d           -> <SKU>_3D图.<ext>
 *   img3dlist[i]    -> <SKU>_3D图集{i+1}.<ext>
 *   sgsimg          -> <SKU>_SGS图.<ext>
 *   comimg          -> <SKU>_承诺书.<ext>
 *   imglist[i]      -> <SKU>_备注图{i+1}.<ext>
 *
 * 用法（服务器上，以 root 运行，只读）：
 *   /www/server/php/82/bin/php -d memory_limit=512M database/etl/product_source1_normalize/analyze.php
 * 可选参数：--limit=100 只分析前 N 条（调试用）
 */

error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);

const DB_HOST = '127.0.0.1';
const DB_PORT = 3307;
const DB_NAME = 'nshop_tp8_v2';
const DB_USER = 'root';
const DB_PASS = 'huayu2024';

const WEB_ROOT   = '/www/wwwroot/new.dzyjzj.com/public';
const STORAGE_ROOT = WEB_ROOT . '/storage';
const OUT_ROOT   = '/www/wwwroot/backups/new.dzyjzj.com/database';
const CACHE_REL  = 'watermark_image_cache/';
const WM_SUFFIX  = '_watermark';

$limit = 0;
foreach ($argv as $a) {
    if (preg_match('/^--limit=(\d+)$/', $a, $m)) {
        $limit = (int) $m[1];
    }
}

$ts    = date('Ymd_His');
$outDir = OUT_ROOT . '/product_source1_normalize_' . $ts;
if (!is_dir($outDir) && !@mkdir($outDir, 0755, true) && !is_dir($outDir)) {
    fwrite(STDERR, "无法创建输出目录 {$outDir}\n");
    exit(1);
}

$pdo = new PDO(
    'mysql:host=' . DB_HOST . ';port=' . DB_PORT . ';dbname=' . DB_NAME . ';charset=utf8mb4',
    DB_USER,
    DB_PASS,
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]
);

/* ---------------- 工具函数 ---------------- */

/** 去掉协议与域名，保留路径；非 URL 原样返回 */
function norm_path(string $v): string
{
    $v = trim($v);
    $v = preg_replace('#^(?:https?:)?//[^/]+#i', '', $v);
    foreach (['?', '#'] as $m) {
        if (($p = strpos($v, $m)) !== false) {
            $v = substr($v, 0, $p);
        }
    }
    return $v;
}

function is_external(string $v): bool
{
    $v = trim($v);
    return (bool) preg_match('#^(?:https?:)?//#i', $v);
}

/** 安全化目录名：非法字符替换为 -，压缩连续 - */
function safe_name(string $s): string
{
    $s = trim($s);
    $s = preg_replace('/[\/\\\\:*?"<>|\x00-\x1F]/u', '-', $s);
    $s = preg_replace('/-+/u', '-', $s);
    $s = trim($s, " .-\t\n\r");
    return $s === '' ? 'unknown' : $s;
}

/** 在文件名后插入 _watermark（保留扩展名大小写） */
function watermark_name(string $rel): string
{
    $dir  = strpos($rel, '/') !== false ? rtrim(dirname($rel), '/') : '';
    $base = pathinfo($rel, PATHINFO_FILENAME);
    $ext  = pathinfo($rel, PATHINFO_EXTENSION);
    $name = $base . WM_SUFFIX . ($ext !== '' ? '.' . $ext : '');
    return $dir === '' ? $name : $dir . '/' . $name;
}

/** 去掉文件名的 _watermark 后缀 */
function strip_watermark_name(string $rel): string
{
    $dir  = strpos($rel, '/') !== false ? rtrim(dirname($rel), '/') : '';
    $base = pathinfo($rel, PATHINFO_FILENAME);
    $ext  = pathinfo($rel, PATHINFO_EXTENSION);
    if (substr($base, -strlen(WM_SUFFIX)) !== WM_SUFFIX) {
        return $rel;
    }
    $name = substr($base, 0, -strlen(WM_SUFFIX)) . ($ext !== '' ? '.' . $ext : '');
    return $dir === '' ? $name : $dir . '/' . $name;
}

/**
 * 把字段值解析成「源文件相对 public/ 的路径」。
 * 返回 [rel, status]；status ∈ ok|external|empty|other
 */
function source_rel(string $value, bool $isCacheField = false): array
{
    $value = trim($value);
    if ($value === '' || $value === '[]' || $value === 'null') {
        return ['', 'empty'];
    }
    if (is_external($value)) {
        return [norm_path($value), 'external'];
    }
    $p = norm_path($value);
    if (strpos($p, '/storage/') === 0) {
        $rel = substr($p, strlen('/storage/'));
    } elseif (strpos($p, 'storage/') === 0) {
        $rel = substr($p, strlen('storage/'));
    } else {
        return [$p, 'other'];
    }
    if (strpos($rel, CACHE_REL) === 0) {
        $rel = substr($rel, strlen(CACHE_REL));
        $rel = strip_watermark_name($rel);
    } elseif ($isCacheField) {
        $rel = strip_watermark_name($rel);
    }
    return [$rel, 'ok'];
}

/** 目标文件名 */
function target_name(string $field, int $index, string $safeSku, string $ext): string
{
    $suffix = '.' . $ext;
    switch ($field) {
        case 'slider_image':
            return $safeSku . '_img' . ($index + 1) . $suffix;
        case 'ppdf':
        case 'epdf':
            return $safeSku . '_pdf' . $suffix;
        case 'img2d':
            return $safeSku . '_2D图' . $suffix;
        case 'img3d':
            return $safeSku . '_3D图' . $suffix;
        case 'img3dlist':
            return $safeSku . '_3D图集' . ($index + 1) . $suffix;
        case 'sgsimg':
            return $safeSku . '_SGS图' . $suffix;
        case 'comimg':
            return $safeSku . '_承诺书' . $suffix;
        case 'imglist':
            return $safeSku . '_备注图' . ($index + 1) . $suffix;
        default:
            return $safeSku . '_' . $field . $suffix;
    }
}

function decode_list(string $v): array
{
    $v = trim($v);
    if ($v === '' || $v === 'null') {
        return [];
    }
    if ($v[0] === '[') {
        $a = json_decode($v, true);
        return is_array($a) ? $a : [];
    }
    return [$v];
}

/* ---------------- 读取数据 ---------------- */

$sql = "SELECT id, sku, Product_Source, slider_image, logoimg, ppdf, epdf,
               img2d, img3d, img3dlist, sgsimg, comimg, imglist
        FROM sp_goods
        WHERE Product_Source = 1
        ORDER BY id" . ($limit > 0 ? " LIMIT {$limit}" : '');
$rows = $pdo->query($sql)->fetchAll();
$totalGoods = count($rows);

/* ---- 先确定目录名：安全化 SKU + 撞名规则（id 最小者用 SKU，其余 SKU-id） ---- */
$bySku = [];
foreach ($rows as $r) {
    $bySku[safe_name((string) $r['sku'])][] = (int) $r['id'];
}
$dirOf = [];
$conflicts = [];
foreach ($bySku as $safe => $ids) {
    sort($ids);
    foreach ($ids as $i => $id) {
        $dirOf[$id] = $i === 0 ? $safe : $safe . '-' . $id;
    }
    if (count($ids) > 1) {
        $conflicts[$safe] = $ids;
    }
}

$fields = ['slider_image', 'ppdf', 'img2d', 'img3d', 'img3dlist', 'sgsimg', 'comimg', 'imglist'];

/* ---------------- 逐商品规划 ---------------- */

$plan = [];
$stats = [
    'goods'            => $totalGoods,
    'dirs'             => 0,
    'files'            => 0,
    'bytes'            => 0,
    'status'           => [],
    'external'         => 0,
    'missing'          => 0,
    'prebaked'         => 0,
    'epdf_ne_ppdf'     => 0,
    'logoimg_mismatch' => 0,
    'slider_empty'     => 0,
    'multi_dir_goods'  => 0,
    'goods_with_issue' => 0,
];
$sourceDirs = [];   // 源目录 => 商品数
$issues = [];       // id => [问题描述]

foreach ($rows as $r) {
    $id      = (int) $r['id'];
    $sku     = (string) $r['sku'];
    $safeSku = $dirOf[$id];
    $stats['dirs']++;
    $goodsDirs = [];
    $goodsIssues = [];

    $addRow = function (string $field, int $index, string $oldValue, string $rel, string $status, int $bytes, string $targetRel, string $note = '') use (
        &$plan, &$stats, &$goodsDirs, $id, $sku, $safeSku
    ) {
        $plan[] = [
            'id'         => $id,
            'sku'        => $sku,
            'target_dir' => 'product/' . $safeSku,
            'field'      => $field,
            'index'      => $index,
            'old_value'  => $oldValue,
            'source_rel' => $rel,
            'target_rel' => $targetRel,
            'status'     => $status,
            'bytes'      => $bytes,
            'note'       => $note,
        ];
        $stats['status'][$status] = ($stats['status'][$status] ?? 0) + 1;
        if ($status === 'ok') {
            $stats['files']++;
            $stats['bytes'] += $bytes;
        }
        if ($rel !== '' && strpos($rel, 'product/') === 0) {
            $d = implode('/', array_slice(explode('/', $rel), 0, 2));
            $goodsDirs[$d] = true;
        }
    };

    foreach ($fields as $field) {
        $rawList = in_array($field, ['slider_image', 'img3dlist', 'imglist'], true)
            ? decode_list((string) $r[$field])
            : [(string) $r[$field]];

        foreach (array_values($rawList) as $i => $raw) {
            $raw = (string) $raw;
            if (trim($raw) === '') {
                continue;
            }
            $isCache = ($field === 'logoimg');
            [$rel, $st] = source_rel($raw, $isCache);
            $ext = strtolower((string) pathinfo($rel, PATHINFO_EXTENSION));
            $extRaw = (string) pathinfo($rel, PATHINFO_EXTENSION);
            if ($extRaw === '') {
                $extRaw = $ext;
            }
            $targetRel = 'product/' . $safeSku . '/' . target_name($field, $i, $safeSku, $extRaw);

            if ($st === 'empty') {
                continue;
            }
            if ($st === 'external') {
                $addRow($field, $i, $raw, $rel, 'external', 0, $targetRel, '需从旧站只读下载');
                $goodsIssues[] = "{$field}[{$i}] 外部地址";
                continue;
            }
            if ($st === 'other') {
                $addRow($field, $i, $raw, $rel, 'other', 0, $targetRel, '非 /storage/ 路径，需人工确认');
                $goodsIssues[] = "{$field}[{$i}] 非标准路径";
                continue;
            }

            $abs = STORAGE_ROOT . '/' . $rel;
            $exists = is_file($abs);
            $bytes = $exists ? (int) filesize($abs) : 0;
            $status = $exists ? 'ok' : 'missing';
            $note = '';
            if (strpos($rel, WM_SUFFIX) !== false && strpos($raw, CACHE_REL) === false) {
                $stats['prebaked']++;
                $note = '预烘焙水印副本';
            }
            if (!$exists) {
                $stats['missing']++;
                $goodsIssues[] = "{$field}[{$i}] 源文件缺失";
            }
            $addRow($field, $i, $raw, $rel, $status, $bytes, $targetRel, $note);
        }
    }

    /* epdf 与 ppdf 是否一致（收敛前统计） */
    $ppdf = norm_path((string) $r['ppdf']);
    $epdf = norm_path((string) $r['epdf']);
    if ($epdf !== '' && $epdf !== $ppdf) {
        $stats['epdf_ne_ppdf']++;
        $goodsIssues[] = 'epdf 与 ppdf 不一致（将收敛为 ppdf）';
    }

    /* logoimg 是否由轮播首图派生（迁移后 logoimg 一律重算，这里只做一致性统计） */
    $sliderFirst = decode_list((string) $r['slider_image'])[0] ?? '';
    if (trim((string) $sliderFirst) === '') {
        $stats['slider_empty']++;
        $goodsIssues[] = 'slider_image 为空（logoimg 将无法重算）';
    } else {
        [$firstRel] = source_rel((string) $sliderFirst);
        [$logoRel]  = source_rel((string) $r['logoimg'], true);
        if ($logoRel !== '' && $firstRel !== '' && $logoRel !== $firstRel) {
            $stats['logoimg_mismatch']++;
            $goodsIssues[] = 'logoimg 指向的不是轮播首图';
        }
    }

    if (count($goodsDirs) > 1) {
        $stats['multi_dir_goods']++;
        $goodsIssues[] = '跨 ' . count($goodsDirs) . ' 个源目录';
    }
    foreach (array_keys($goodsDirs) as $d) {
        $sourceDirs[$d] = ($sourceDirs[$d] ?? 0) + 1;
    }
    if ($goodsIssues) {
        $stats['goods_with_issue']++;
        $issues[$id] = [$sku, $goodsIssues];
    }
}

/* ---------------- 输出 ---------------- */

$csvPath = $outDir . '/plan.csv';
$fp = fopen($csvPath, 'wb');
fwrite($fp, "\xEF\xBB\xBF"); // BOM，方便 Excel 打开中文
fputcsv($fp, ['商品id', 'SKU', '目标目录', '字段', '序号', '原值', '源文件(相对public)', '目标文件', '状态', '字节', '备注']);
foreach ($plan as $x) {
    fputcsv($fp, [
        $x['id'], $x['sku'], $x['target_dir'], $x['field'], $x['index'],
        $x['old_value'], $x['source_rel'], $x['target_rel'], $x['status'], $x['bytes'], $x['note'],
    ]);
}
fclose($fp);

$statusText = '';
foreach ($stats['status'] as $k => $v) {
    $statusText .= "  {$k}: {$v}\n";
}

$shared = [];
foreach ($sourceDirs as $d => $n) {
    if ($n > 1) {
        $shared[$d] = $n;
    }
}
arsort($shared);

$summary = "Product_Source=1 规范化盘点（只读，未改任何数据）\n"
    . '时间：' . date('Y-m-d H:i:s') . "\n"
    . str_repeat('=', 60) . "\n"
    . "商品数：{$stats['goods']}\n"
    . "目标目录数：{$stats['dirs']}\n"
    . "待复制文件（存在）：{$stats['files']}，合计 " . number_format($stats['bytes'] / 1048576, 2) . " MB\n"
    . "源文件缺失：{$stats['missing']}\n"
    . "外部地址（旧站/绝对 URL）：{$stats['external']}\n"
    . "预烘焙 _watermark 引用：{$stats['prebaked']}\n"
    . "epdf≠ppdf：{$stats['epdf_ne_ppdf']}\n"
    . "logoimg≠轮播首图：{$stats['logoimg_mismatch']}\n"
    . "slider_image 为空：{$stats['slider_empty']}\n"
    . "跨多目录商品：{$stats['multi_dir_goods']}\n"
    . "有问题的商品：{$stats['goods_with_issue']}\n"
    . "\n状态分布：\n{$statusText}"
    . "\nSKU 撞名组：" . count($conflicts) . "\n";

$i = 0;
foreach ($conflicts as $safe => $ids) {
    if ($i++ >= 30) {
        $summary .= "  ...（仅列前 30 组）\n";
        break;
    }
    $summary .= "  {$safe}: ids " . implode(',', $ids) . "\n";
}

$summary .= "\n共享源目录（被多个商品引用，前 30）：" . count($shared) . "\n";
$i = 0;
foreach ($shared as $d => $n) {
    if ($i++ >= 30) {
        $summary .= "  ...（其余见 report.json）\n";
        break;
    }
    $summary .= "  {$d}: {$n} 个商品\n";
}

$summary .= "\n输出：\n  {$csvPath}\n";

file_put_contents($outDir . '/summary.txt', $summary);
file_put_contents($outDir . '/report.json', json_encode([
    'generated_at' => date('c'),
    'stats'        => $stats,
    'conflicts'    => $conflicts,
    'shared_dirs'  => $shared,
    'issues'       => $issues,
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT));

echo $summary;
echo "  {$outDir}/summary.txt\n  {$outDir}/report.json\n";
echo "\n(只读盘点结束)\n";
