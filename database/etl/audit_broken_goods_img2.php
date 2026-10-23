<?php
/**
 * 商品图缺失审计 v2（只读，覆盖全部图片/文档字段 + 非本站地址统计）
 *
 * v1 只查了 logoimg/slider_image/epdf；v2 追加：
 *   - 非 /storage 地址（外链 CDN、相对路径、data:）单独计数（v1 里会被当 ok 跳过）
 *   - img2d / img3d / img3dlist / imglist / sgsimg / comimg / ppdf
 *   - src=1 未归一化（文件名不以 <SKU>_ 开头）的条数
 *
 * 用法：/www/server/php/82/bin/php audit_broken_goods_img2.php [--all] [--limit-sample=20]
 */

$root = '/www/wwwroot/new.dzyjzj.com';
$public = $root . '/public';

$argvOpt = $argv ?? [];
$includeDeleted = in_array('--all', $argvOpt, true);
$sampleLimit = 20;
foreach ($argvOpt as $a) {
    if (strpos($a, '--limit-sample=') === 0) {
        $sampleLimit = max(1, (int) substr($a, strlen('--limit-sample=')));
    }
}

$pdo = new PDO(
    'mysql:host=127.0.0.1;port=3307;dbname=nshop_tp8_v2;charset=utf8mb4',
    'root',
    'huayu2024',
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]
);

function toAbs(string $public, string $url): ?string
{
    $url = trim($url);
    if ($url === '' || preg_match('#^(https?:)?//#i', $url) || strpos($url, 'data:') === 0) {
        return null;
    }
    if (strpos($url, '/storage/') !== 0) {
        return null;
    }
    $rel = substr($url, strlen('/storage/'));
    foreach (['?', '#'] as $c) {
        if (($p = strpos($rel, $c)) !== false) {
            $rel = substr($rel, 0, $p);
        }
    }
    $rel = rawurldecode($rel);
    if ($rel === '' || strpos($rel, '..') !== false) {
        return null;
    }
    return $public . '/storage/' . $rel;
}

/** ok / broken / external */
function checkImg(string $public, string $url): string
{
    $url = trim($url);
    if ($url === '') {
        return 'empty';
    }
    $abs = toAbs($public, $url);
    if ($abs === null) {
        return preg_match('#^(https?:)?//#i', $url) ? 'external' : 'other';
    }
    if (is_file($abs)) {
        return 'ok';
    }
    $wm = '/storage/watermark_image_cache/';
    if (strpos($url, $wm) === 0) {
        $rel = substr($url, strlen($wm));
        if (($p = strpos($rel, '?')) !== false) {
            $rel = substr($rel, 0, $p);
        }
        $rel = preg_replace('/_watermark(\.[^.]+)?$/i', '$1', rawurldecode($rel));
        return is_file($public . '/storage/' . $rel) ? 'ok' : 'broken';
    }
    return 'broken';
}

/** JSON 数组字段 → 数组（兼容双重转义） */
function jsonArr($v): array
{
    if (!is_string($v) || $v === '') {
        return [];
    }
    $a = json_decode($v, true);
    if (!is_array($a) && strpos($v, '\\/') !== false) {
        $a = json_decode(stripslashes($v), true);
    }
    return is_array($a) ? array_values(array_filter($a, 'is_string')) : [];
}

$where = $includeDeleted ? '1=1' : 'is_del = 2';
$fields = ['logoimg', 'slider_image', 'epdf', 'ppdf', 'img2d', 'img3d', 'img3dlist', 'imglist', 'sgsimg', 'comimg'];
$sql = "SELECT id, sku, Product_Source, " . implode(',', $fields) . " FROM sp_goods WHERE {$where}";

$st = $pdo->query($sql, PDO::FETCH_ASSOC);

$multi = ['slider_image', 'img3dlist', 'imglist'];
$counters = [];
$samples = [];
$n = 0;
$unnormalized = 0;

function bump(&$counters, $src, $field, $kind)
{
    $counters[$src][$field][$kind] = ($counters[$src][$field][$kind] ?? 0) + 1;
}

while ($row = $st->fetch(PDO::FETCH_ASSOC)) {
    $n++;
    $src = (string) $row['Product_Source'];

    // 字段级检查
    foreach (['logoimg' => 1, 'epdf' => 1, 'ppdf' => 1, 'img2d' => 1, 'img3d' => 1, 'sgsimg' => 1, 'comimg' => 1] as $f => $_) {
        $v = (string) ($row[$f] ?? '');
        if ($v === '') {
            continue;
        }
        $kind = checkImg($public, $v);
        bump($counters, $src, $f, $kind);
        if ($kind === 'broken' && count($samples[$f] ?? []) < $sampleLimit) {
            $samples[$f][] = [$row['id'], $row['sku'], $src, $v];
        }
    }

    // 多值字段
    foreach ($multi as $f) {
        $arr = jsonArr($row[$f] ?? '');
        if (!$arr) {
            continue;
        }
        $bad = 0;
        foreach ($arr as $u) {
            $kind = checkImg($public, $u);
            bump($counters, $src, $f, $kind);
            if ($kind === 'broken') {
                $bad++;
                if (count($samples[$f] ?? []) < $sampleLimit) {
                    $samples[$f][] = [$row['id'], $row['sku'], $src, $u];
                }
            }
        }
        if ($bad > 0) {
            bump($counters, $src, $f, 'goodsWithBroken');
        }
    }

    // src=1 是否已归一化（首图文件名应以 <SKU>_img 开头，且目录应为 product/<SKU>）
    if ($src === '1') {
        $arr = jsonArr($row['slider_image'] ?? '');
        $first = $arr[0] ?? '';
        $sku = (string) $row['sku'];
        $expectDir = '/storage/product/' . $sku . '/';
        if ($first !== '' && (strpos($first, $expectDir) !== 0)) {
            $unnormalized++;
        }
    }
}

echo "范围: ", $includeDeleted ? '全部' : '在售(is_del=2)', "  商品数: {$n}\n\n";

$names = ['1' => '自营', '2' => '立创', '3' => '华秋'];
$fieldLabel = [
    'logoimg' => '主图logoimg', 'slider_image' => '轮播slider_image', 'epdf' => '数据手册epdf',
    'ppdf' => '源PDF ppdf', 'img2d' => '2D图', 'img3d' => '3D图', 'img3dlist' => '3D图集',
    'imglist' => '备注图imglist', 'sgsimg' => 'SGS图', 'comimg' => '承诺书',
];
ksort($counters);
foreach ($counters as $src => $fieldsC) {
    echo "=== Product_Source={$src} " . ($names[$src] ?? '?') . " ===\n";
    foreach ($fieldsC as $f => $kinds) {
        ksort($kinds);
        $parts = [];
        foreach ($kinds as $k => $c) {
            $parts[] = "{$k}={$c}";
        }
        printf("  %-18s %s\n", $fieldLabel[$f] ?? $f, implode('  ', $parts));
    }
    echo "\n";
}

echo "src=1 轮播首图未归一化（不在 /storage/product/<SKU>/ 下）: {$unnormalized} 条\n";

foreach ($samples as $f => $rows) {
    if (!$rows) {
        continue;
    }
    echo "\n--- 缺文件样例: {$fieldLabel[$f]} （{$f}，最多 {$sampleLimit}）---\n";
    foreach ($rows as $r) {
        echo implode(' | ', $r), "\n";
    }
}
