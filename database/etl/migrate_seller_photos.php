<?php
/**
 * 商户图片归集：把 sp_seller 的 shop_logo / spics / honor / shop_pic
 * 从 /storage/local/... 与 /storage/brand/logo/... 迁移到
 * /storage/seller_photos_source/<商户id>/ 下，并同步更新数据库路径。
 *
 * 用法（务必在服务器上、用 PHP8.2 执行）：
 *   php migrate_seller_photos.php dry      # 干跑，只打印映射与统计，不改任何数据
 *   php migrate_seller_photos.php run      # 备份(DB+映射) → 移动文件 → 更新数据库
 *   php migrate_seller_photos.php rollback # 按备份把文件移回并还原数据库字段
 *
 * 目标目录名由 TARGET_DIR 常量控制。
 */

error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);

const DB_HOST = '127.0.0.1';
const DB_PORT = 3307;
const DB_NAME = 'nshop_tp8_v2';
const DB_USER = 'root';
const DB_PASS = 'huayu2024';

const WEB_ROOT   = '/www/wwwroot/new.dzyjzj.com/public';
const STORAGE    = WEB_ROOT . '/storage';
const TARGET_DIR = 'seller_photos_source';           // 归集目标目录名
const BACKUP_DIR = '/www/wwwroot/backups/new.dzyjzj.com/database';
const FIELDS     = ['shop_logo', 'spics', 'honor', 'shop_pic'];

$mode = $argv[1] ?? 'dry';

$pdo = new PDO('mysql:host=' . DB_HOST . ';port=' . DB_PORT . ';dbname=' . DB_NAME . ';charset=utf8mb4', DB_USER, DB_PASS, [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
]);

/** 去掉可能存在的域名前缀，统一成 /storage/... 相对路径 */
function norm_path(string $p): string
{
    $p = trim($p);
    $p = str_replace(['https://new.dzyjzj.com', 'http://new.dzyjzj.com', 'https://www.dzyjzj.com', 'http://www.dzyjzj.com'], '', $p);
    return $p;
}

/** 解析一行记录 → [字段 => 路径数组]；shop_logo 视为单元素数组 */
function parse_row(array $r): array
{
    $out = [];
    $logo = norm_path((string)$r['shop_logo']);
    $out['shop_logo'] = $logo === '' ? [] : [$logo];
    foreach (['spics', 'honor', 'shop_pic'] as $f) {
        $a = json_decode((string)$r[$f], true);
        $out[$f] = is_array($a) ? array_values(array_map('norm_path', $a)) : [];
    }
    return $out;
}

/** 依据商户id + 原相对路径，算出目标相对路径 */
function target_rel(int $id, string $old): string
{
    return '/storage/' . TARGET_DIR . '/' . $id . '/' . basename($old);
}

/** 原子移动（同分区 rename，失败回退 copy+unlink） */
function move_file(string $abs, string $dst): bool
{
    if (!is_file($abs)) return false;
    if (!is_dir(dirname($dst))) {
        if (!@mkdir(dirname($dst), 0755, true) && !is_dir(dirname($dst))) return false;
    }
    if (is_file($dst)) return true; // 已就位
    if (@rename($abs, $dst)) return true;
    if (@copy($abs, $dst) && filesize($dst) === filesize($abs)) { @unlink($abs); return true; }
    return false;
}

$rows = $pdo->query('SELECT id, shop_logo, spics, honor, shop_pic FROM sp_seller')->fetchAll();

// ---------- 构建计划 ----------
$plan = [];          // [ ['id'=>, 'field'=>, 'old'=>, 'new'=>, 'abs'=>, 'dst'=>] ]
$fileMap = [];       // abs => dst  (文件移动去重)
$summary = ['sellers' => 0, 'refs' => 0, 'local' => 0, 'brand' => 0, 'missing' => 0];
$missing = [];

foreach ($rows as $r) {
    $id = (int)$r['id'];
    $parsed = parse_row($r);
    $any = false;
    foreach (FIELDS as $f) {
        foreach ($parsed[$f] as $old) {
            if ($old === '') continue;
            $any = true;
            $abs = WEB_ROOT . $old;
            $rel = target_rel($id, $old);
            $dst = WEB_ROOT . $rel;
            $summary['refs']++;
            if (strpos($old, '/storage/local/') === 0) $summary['local']++;
            else $summary['brand']++;
            if (!is_file($abs) && !is_file($dst)) { $summary['missing']++; $missing[] = "$id/$f/$old"; }
            $plan[] = ['id' => $id, 'field' => $f, 'old' => $old, 'new' => $rel, 'abs' => $abs, 'dst' => $dst];
            $fileMap[$abs] = $dst;
        }
    }
    if ($any) $summary['sellers']++;
}

echo "计划：商户 {$summary['sellers']} 个，引用 {$summary['refs']} 处（local {$summary['local']} / brand {$summary['brand']}），"
    . "唯一文件 " . count($fileMap) . " 个，缺失 {$summary['missing']}\n";
foreach (array_slice($missing, 0, 20) as $m) echo "  MISSING $m\n";

if ($mode === 'dry') {
    echo "\n--- 前 12 条映射 ---\n";
    foreach (array_slice($plan, 0, 12) as $x) echo "  id={$x['id']} {$x['field']}: {$x['old']} -> {$x['new']}\n";
    echo "\n(干跑结束，未改动任何数据)\n";
    exit(0);
}

if ($mode === 'run') {
    $ts = date('Ymd_His');
    $bakDir = BACKUP_DIR;
    if (!is_dir($bakDir)) @mkdir($bakDir, 0755, true);

    // ---------- 1. 备份：完整行 JSON + 还原 SQL ----------
    $full = $pdo->query('SELECT * FROM sp_seller')->fetchAll();
    file_put_contents("$bakDir/sp_seller_full_$ts.json", json_encode($full, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
    $sql = "-- sp_seller 四个图片字段还原 SQL（$ts）\n";
    foreach ($rows as $r) {
        $sql .= sprintf(
            "UPDATE sp_seller SET shop_logo=%s, spics=%s, honor=%s, shop_pic=%s WHERE id=%d;\n",
            $pdo->quote((string)$r['shop_logo']), $pdo->quote((string)$r['spics']),
            $pdo->quote((string)$r['honor']), $pdo->quote((string)$r['shop_pic']), (int)$r['id']
        );
    }
    file_put_contents("$bakDir/sp_seller_fields_restore_$ts.sql", $sql);
    // 文件移动映射（回滚用）
    file_put_contents("$bakDir/sp_seller_photo_move_$ts.json", json_encode(array_values(array_map(
        fn($a, $d) => ['abs' => $a, 'dst' => $d], array_keys($fileMap), array_values($fileMap)
    )), JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
    echo "备份完成：$bakDir/sp_seller_{full,f_fields_restore,photo_move}_$ts.*\n";

    // ---------- 2. 移动文件 ----------
    $ok = 0; $fail = 0; $failList = [];
    foreach ($fileMap as $abs => $dst) {
        if (is_file($dst)) { $ok++; continue; }
        if (move_file($abs, $dst)) $ok++;
        else { $fail++; $failList[] = "$abs -> $dst"; }
    }
    echo "文件移动：成功 $ok，失败 $fail\n";
    foreach (array_slice($failList, 0, 20) as $x) echo "  FAIL $x\n";
    if ($fail > 0) {
        echo "存在文件移动失败，已中止数据库更新。请排查后重跑（已就位文件会跳过）。\n";
        exit(1);
    }

    // ---------- 3. 更新数据库 ----------
    $pdo->beginTransaction();
    $upd = $pdo->prepare('UPDATE sp_seller SET shop_logo=?, spics=?, honor=?, shop_pic=? WHERE id=?');
    $n = 0;
    foreach ($rows as $r) {
        $id = (int)$r['id'];
        $parsed = parse_row($r);
        $new = [];
        foreach (FIELDS as $f) $new[$f] = array_map(fn($o) => target_rel($id, $o), $parsed[$f]);

        $logo = $new['shop_logo'][0] ?? '';
        $spics = $parsed['spics'] ? json_encode($new['spics']) : (string)$r['spics'];
        $honor = $parsed['honor'] ? json_encode($new['honor']) : (string)$r['honor'];
        $pic = $parsed['shop_pic'] ? json_encode($new['shop_pic']) : (string)$r['shop_pic'];
        // 未变更则跳过
        if ($logo === (string)$r['shop_logo'] && $spics === (string)$r['spics'] && $honor === (string)$r['honor'] && $pic === (string)$r['shop_pic']) continue;

        $upd->execute([$logo, $spics, $honor, $pic, $id]);
        $n++;
    }
    $pdo->commit();
    echo "数据库更新：$n 行\n";
    echo "完成。回滚：php " . basename(__FILE__) . " rollback （默认取最新备份）\n";
    exit(0);
}

if ($mode === 'rollback') {
    $files = glob(BACKUP_DIR . '/sp_seller_photo_move_*.json');
    $sqls = glob(BACKUP_DIR . '/sp_seller_fields_restore_*.sql');
    if (!$files || !$sqls) { fwrite(STDERR, "找不到备份文件\n"); exit(1); }
    rsort($files); rsort($sqls);
    $move = json_decode(file_get_contents($files[0]), true);
    $bak = 0; $skip = 0;
    foreach ($move as $m) {
        if (is_file($m['dst']) && !is_file($m['abs'])) {
            if (!is_dir(dirname($m['abs']))) @mkdir(dirname($m['abs']), 0755, true);
            if (@rename($m['dst'], $m['abs'])) $bak++; else $skip++;
        } else $skip++;
    }
    echo "文件还原：$bak 个，跳过 $skip 个\n";
    $pdo->exec(file_get_contents($sqls[0]));
    echo "数据库字段已按 {$sqls[0]} 还原\n";
    exit(0);
}

fwrite(STDERR, "未知模式：$mode（dry|run|rollback）\n");
exit(1);
