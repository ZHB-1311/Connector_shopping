<?php
/**
 * media_index.php — 商品媒体 ETL
 *
 * 数据来源两路：
 *   A. sp_goods 上的历史字段（slider_image / imglist / img3dlist / logoimg /
 *      img2d / img3d / sgsimg / comimg / epdf / ppdf）
 *   B. public/storage/public/<型号目录> 下的实体文件（取代实时扫目录）
 *
 * 产出：sp_goods.media   （JSON 数组，详情页零磁盘 IO）
 *       sp_goods.aliases （JSON 字符串数组，取代 rsku LIKE '%|x|%'）
 *
 * 用法：php -d memory_limit=1024M media_index.php [--dry]
 */
$dry = in_array('--dry', $argv, true);
$public = '/www/wwwroot/new.dzyjzj.com/public';
$storageDir = $public . '/storage/public';

$pdo = new PDO('mysql:host=127.0.0.1;port=3307;dbname=nshop_tp8_v2;charset=utf8mb4', 'root', 'huayu2024', [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_EMULATE_PREPARES => false,
]);

function extType(string $ext): string {
    $ext = strtolower($ext);
    if (in_array($ext, ['jpg','jpeg','png','gif','bmp','webp','svg','tif','tiff'], true)) return 'image';
    if ($ext === 'pdf') return 'pdf';
    if (in_array($ext, ['dwg','dxf','stp','step','igs','iges','sat','prt','sldprt','x_t','stl'], true)) return 'cad';
    if (in_array($ext, ['doc','docx','xls','xlsx','ppt','pptx','csv'], true)) return 'doc';
    if (in_array($ext, ['zip','rar','7z','tar','gz'], true)) return 'archive';
    return 'other';
}
function normPath(string $p): string {
    $p = str_replace('\\', '/', $p);
    return preg_replace('#/+#', '/', trim($p));
}
function normKey(string $s): string {
    $s = mb_strtolower($s, 'UTF-8');
    return preg_replace('/[\s\-_\/]+/u', '', $s);
}
/** 拆分历史字段：JSON 数组 / 竖线分隔 / 单个路径 */
function splitField(?string $raw): array {
    $raw = trim((string)$raw);
    if ($raw === '' || $raw === '[]' || $raw === 'null') return [];
    $j = json_decode($raw, true);
    if (is_array($j)) {
        return array_values(array_filter(array_map(fn($v) => is_string($v) ? trim($v) : '', $j)));
    }
    if (strpos($raw, '|') !== false) {
        return array_values(array_filter(array_map('trim', explode('|', str_replace(["\r", "\n"], '|', $raw)))));
    }
    return [$raw];
}

$FIELD_TYPE_HINT = [
    'slider_image' => 'image', 'imglist' => 'image', 'img3dlist' => 'cad',
    'logoimg' => 'image', 'img2d' => 'cad', 'img3d' => 'cad',
    'sgsimg' => 'pdf', 'comimg' => 'pdf', 'epdf' => 'pdf', 'ppdf' => 'pdf',
];
$MAIN_FIELD = ['logoimg' => 0, 'slider_image' => 1, 'ppdf' => 0, 'epdf' => 0];

echo "== 载入商品 ==\n";
$goods = $pdo->query("SELECT id, seller_id, name, sku, osku, rsku, glm,
    slider_image, imglist, img3dlist, logoimg, img2d, img3d, sgsimg, comimg, epdf, ppdf
    FROM sp_goods")->fetchAll(PDO::FETCH_ASSOC);
echo "goods=" . count($goods) . "\n";

$media = [];   // rows
$alias = [];
$stat = ['db_ok' => 0, 'db_dead' => 0, 'dir_ok' => 0, 'dir_skip' => 0];

// ---------- A. 历史字段 ----------
foreach ($goods as $g) {
    $gid = (int)$g['id'];
    foreach ($FIELD_TYPE_HINT as $f => $hint) {
        $vals = splitField($g[$f]);
        $sort = 0;
        foreach ($vals as $v) {
            $rel = ltrim(normPath($v), '/');
            if ($rel === '') continue;
            $abs = $public . '/' . $rel;
            $exists = is_file($abs);
            if (!$exists) { $stat['db_dead']++; continue; }
            $size = (int)@filesize($abs);
            if ($size <= 0) { $stat['db_dead']++; continue; }
            $ext = strtolower(pathinfo($rel, PATHINFO_EXTENSION));
            $media[] = [$gid, (int)$g['seller_id'], extType($ext) ?: $hint, 'db', $f,
                basename($rel), $rel, '/' . $rel, $ext, $size,
                (isset($MAIN_FIELD[$f]) && $sort === 0 && $f === 'slider_image') ? 1 : 0, $sort];
            $stat['db_ok']++;
            $sort++;
        }
    }
    // 别名
    foreach (['rsku' => 'rsku', 'osku' => 'osku'] as $col => $type) {
        $i = 0;
        foreach (splitField($g[$col]) as $a) {
            $a = trim($a);
            if ($a === '') continue;
            $alias[] = [$gid, mb_substr($a, 0, 191), $type, $i++];
        }
    }
    if (trim((string)$g['glm']) !== '') {
        $alias[] = [$gid, mb_substr(trim($g['glm']), 0, 191), 'glm', 0];
    }
}
echo "db_media_ok={$stat['db_ok']} db_media_dead={$stat['db_dead']} alias=" . count($alias) . "\n";

// ---------- B. storage/public 目录 ----------
echo "== 扫描 {$storageDir} ==\n";
$dirs = [];
if (is_dir($storageDir)) {
    foreach (scandir($storageDir) as $d) {
        if ($d === '.' || $d === '..') continue;
        if (is_dir($storageDir . '/' . $d)) $dirs[] = $d;
    }
}
echo "dirs=" . count($dirs) . "\n";

// 商品名/型号 -> goods_id 索引
$byExact = [];
$byNorm = [];
foreach ($goods as $g) {
    foreach ([$g['name'], $g['sku'], $g['glm']] as $k) {
        $k = trim((string)$k);
        if ($k === '') continue;
        $byExact[$k][] = (int)$g['id'];
        $byNorm[normKey($k)][] = (int)$g['id'];
    }
}
$normKeys = array_keys($byNorm);

function matchGoods(string $dir, array $byExact, array $byNorm, array $normKeys): array {
    if (isset($byExact[$dir])) return array_unique($byExact[$dir]);
    $n = normKey($dir);
    if ($n === '') return [];
    if (isset($byNorm[$n])) return array_unique($byNorm[$n]);
    $best = ''; $hits = [];
    foreach ($normKeys as $k) {
        if ($k === '') continue;
        if (strpos($k, $n) !== false || strpos($n, $k) !== false) {
            if (strlen($k) > strlen($best)) { $best = $k; $hits = $byNorm[$k]; }
        }
    }
    return array_unique($hits);
}

$sellerOf = [];
foreach ($goods as $g) { $sellerOf[(int)$g['id']] = (int)$g['seller_id']; }

$dirMatch = 0; $dirUnmatched = 0;
foreach ($dirs as $d) {
    $ids = matchGoods($d, $byExact, $byNorm, $normKeys);
    if (!$ids) { $dirUnmatched++; continue; }
    $dirMatch++;
    $gid = $ids[0];
    $sellerId = $sellerOf[$gid] ?? 0;
    $files = [];
    foreach (scandir($storageDir . '/' . $d) as $f) {
        if ($f === '.' || $f === '..') continue;
        $abs = $storageDir . '/' . $d . '/' . $f;
        if (!is_file($abs)) continue;
        if (preg_match('/副本|调整/u', $f)) { $stat['dir_skip']++; continue; }
        $size = (int)@filesize($abs);
        if ($size <= 0) { $stat['dir_skip']++; continue; }
        $files[] = [$f, $abs, $size];
    }
    usort($files, function ($a, $b) {
        $pri = function ($n) {
            $l = mb_strtolower($n, 'UTF-8');
            if (mb_strpos($l, '产品图') !== false) return 0;
            if (mb_strpos($l, '工程图') !== false) return 1;
            if (mb_strpos($l, '承认书') !== false) return 2;
            if (mb_strpos($l, 'sgs') !== false) return 3;
            return 4;
        };
        $p = $pri($a[0]) <=> $pri($b[0]);
        return $p !== 0 ? $p : strcmp($a[0], $b[0]);
    });
    $sort = 0; $mainSet = false;
    foreach ($files as $f) {
        $ext = strtolower(pathinfo($f[0], PATHINFO_EXTENSION));
        $type = extType($ext);
        $rel = 'storage/public/' . $d . '/' . $f[0];
        $isMain = (!$mainSet && $type === 'image') ? 1 : 0;
        if ($isMain) $mainSet = true;
        $media[] = [$gid, $sellerId, $type, 'dir', '', $f[0], $rel, '/' . $rel, $ext, $f[2], $isMain, $sort++];
        $stat['dir_ok']++;
    }
}
echo "dir_matched={$dirMatch} dir_unmatched={$dirUnmatched} dir_media_ok={$stat['dir_ok']} dir_skipped={$stat['dir_skip']}\n";
echo "total_media_rows=" . count($media) . "\n";

if ($dry) { echo "--dry, 未写入\n"; exit(0); }

// ---------- 写入 sp_goods.media / sp_goods.aliases（JSON 列） ----------
// $media 行格式：[gid,sellerId,type,source,source_field,file_name,file_path,file_url,ext,size,is_main,sort]
$mediaMap = [];
foreach ($media as $r) {
    $mediaMap[(int) $r[0]][] = [
        'type' => (string) $r[2],
        'name' => (string) $r[5],
        'path' => (string) $r[6],
        'main' => (int) $r[10],
        'sort' => (int) $r[11],
    ];
}
$aliasMap = [];
foreach ($alias as $r) {
    $gid = (int) $r[0];
    $a   = (string) $r[1];
    if ($a === '') continue;
    if (isset($aliasMap[$gid]) && in_array($a, $aliasMap[$gid], true)) continue;
    $aliasMap[$gid][] = $a;
}

$pdo->beginTransaction();
$st = $pdo->prepare('UPDATE sp_goods SET media = ? WHERE id = ?');
foreach ($mediaMap as $gid => $list) {
    $st->execute([json_encode($list, JSON_UNESCAPED_UNICODE), $gid]);
}
$st2 = $pdo->prepare('UPDATE sp_goods SET aliases = ? WHERE id = ?');
foreach ($aliasMap as $gid => $list) {
    $st2->execute([json_encode($list, JSON_UNESCAPED_UNICODE), $gid]);
}
$pdo->commit();

echo 'UPDATED media goods=' . count($mediaMap) . ' files=' . count($media)
   . ' alias goods=' . count($aliasMap) . ' aliases=' . count($alias) . "\n";
