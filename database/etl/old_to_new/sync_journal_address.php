<?php
/**
 * 期刊海报图合并：把旧站 sp_journal.address 里「新站没有的图片」补进新站
 *
 * 背景：新站 78 期期刊的图片已被重新整理到 /storage/new_poster/<期刊名>/，
 * 与旧站 /storage/local/<日期>/ 不是一一对应，不能整段覆盖。
 * 口径（2026-12-07 用户确认）：**只增不删**——新站已有的条目原样保留，
 * 只把旧站多出来的图片按旧站页序插回对应位置。
 *
 * 用法（服务器 root）：
 *   php database/etl/old_to_new/sync_journal_address.php dry
 *   php database/etl/old_to_new/sync_journal_address.php run
 *   php database/etl/old_to_new/sync_journal_address.php dry --id=110
 */

$ROOT = dirname(__DIR__, 3);
require $ROOT . '/vendor/autoload.php';

$app = new \think\App($ROOT . '/');
$app->initialize();

const OLD_DSN  = 'mysql:host=127.0.0.1;port=3306;dbname=nshop;charset=utf8mb4';
const OLD_USER = 'root';
const OLD_PASS = 'huayu2024';
const JB_BACKUP_DIR = '/www/wwwroot/backups/new.dzyjzj.com/database';

$OLD_PUBLIC = '/www/wwwroot/test.dzyjzj.com/public';
$NEW_PUBLIC = rtrim($ROOT, '/') . '/public';
const POSTER_PREFIX = '/storage/new_poster';

$mode = $argv[1] ?? 'dry';
if (!in_array($mode, ['dry', 'run'], true)) {
    fwrite(STDERR, "用法: php sync_journal_address.php dry|run [--id=110]\n");
    exit(1);
}
$opts = [];
foreach (array_slice($argv, 2) as $a) {
    if (preg_match('/^--([a-z_]+)=(.*)$/', $a, $m)) {
        $opts[$m[1]] = $m[2];
    }
}
$onlyId = isset($opts['id']) ? (int)$opts['id'] : 0;
$GLOBALS['DRY'] = ($mode === 'dry');

$ts = date('Ymd_His');
$RB = null;
$FILES = null;
if ($mode === 'run') {
    if (!is_dir(JB_BACKUP_DIR) || !is_writable(JB_BACKUP_DIR)) {
        fwrite(STDERR, "回滚目录不可写: " . JB_BACKUP_DIR . "\n");
        exit(1);
    }
    $RB = JB_BACKUP_DIR . "/journal_address_{$ts}.rollback.sql";
    $FILES = JB_BACKUP_DIR . "/journal_address_{$ts}.newfiles.txt";
    file_put_contents($RB, "-- 期刊 address 合并回滚（{$ts}）\nSET FOREIGN_KEY_CHECKS=0;\n");
    file_put_contents($FILES, "# 本次新增的期刊海报图\n");
}

// rb：写一行回滚 SQL（run 才有）
function rb(string $sql): void
{
    global $RB;
    if ($RB) {
        file_put_contents($RB, $sql . "\n", FILE_APPEND);
    }
}

// logfile：记一条新增文件，供回滚逐条 rm
function logfile(string $path): void
{
    global $FILES;
    if ($FILES) {
        file_put_contents($FILES, $path . "\n", FILE_APPEND);
    }
}

function pp(string $s = ''): void
{
    echo $s . PHP_EOL;
}

$old = new PDO(OLD_DSN, OLD_USER, OLD_PASS, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
$old->exec("SET SESSION TRANSACTION READ ONLY");
$new = \think\facade\Db::connect()->connect();
$new->exec("SET SESSION sql_mode='NO_ENGINE_SUBSTITUTION'");

// safeDir：期刊名 → 目录名（只替换文件系统非法字符）
function safeDir(string $s): string
{
    $s = trim($s);
    $s = preg_replace('/[\/\\\\:*?"<>|\x00-\x1F]/u', '-', $s);
    return $s === '' ? 'unknown' : $s;
}

// deepUnescape：旧库 address 被 JSON 编码了两次，解码一次后仍残留字面量 `\/` 与 `\uXXXX`，
// 这里再还原一层，才能拿到磁盘上的真实中文文件名（例：2026版《浙粤配件大全》书刊_页面_096.png）
function deepUnescape(string $s): string
{
    $s = str_replace('\\/', '/', $s);
    if (strpos($s, '\\u') === false) {
        return $s;
    }
    return (string)preg_replace_callback('/\\\\u([0-9a-fA-F]{4})/', function ($m) {
        $c = @mb_convert_encoding(pack('n', hexdec($m[1])), 'UTF-8', 'UTF-16BE');
        return $c === false ? $m[0] : $c;
    }, $s);
}

// imgPath：从 img 值抽出路径部分（去域名、还原 \/ 转义）
function imgPath(string $u): string
{
    $u = str_replace('\\/', '/', $u);
    $u = preg_replace('#^(https?:)?//[^/]+#i', '', $u);
    return preg_replace('/[?#].*$/', '', $u);
}

// oldToNewEntry：旧条目 → 新条目（路径换成新站目录、time 统一成字符串）
function buildEntry(string $newImg, array $oldEntry): array
{
    return [
        'img' => $newImg,
        'txt' => isset($oldEntry['txt']) ? (string)$oldEntry['txt'] : '',
        'time' => isset($oldEntry['time']) ? (string)$oldEntry['time'] : '',
    ];
}

// placeAsset：把旧站文件放进新站目录，返回 [最终文件名, 错误]。
// 目标已存在同名文件且大小不同时**绝不覆盖**，改成 <名>_old.<扩展名>（再冲突就 _old2…），
// 因为期刊里像 1.png / 100.jpg 这种通用名，两边可能各有一张内容不同的图。
function placeAsset(string $oldRel, string $dirAbs, string $base): array
{
    global $OLD_PUBLIC;
    $src = $OLD_PUBLIC . '/' . ltrim($oldRel, '/');
    if (!is_file($src)) {
        return ['', '源文件缺失'];
    }
    $ext = pathinfo($base, PATHINFO_EXTENSION);
    $stem = $ext === '' ? $base : substr($base, 0, -(strlen($ext) + 1));
    $try = $base;
    $n = 0;
    while (is_file($dirAbs . '/' . $try) && filesize($dirAbs . '/' . $try) !== filesize($src)) {
        $n++;
        $try = $stem . '_old' . ($n > 1 ? $n : '') . ($ext === '' ? '' : '.' . $ext);
        if ($n > 50) {
            return ['', '同名文件冲突且无法改名'];
        }
    }
    if (!empty($GLOBALS['DRY'])) {
        return [$try, ''];
    }
    if (!is_dir($dirAbs) && !@mkdir($dirAbs, 0755, true) && !is_dir($dirAbs)) {
        return ['', '建目录失败'];
    }
    $dst = $dirAbs . '/' . $try;
    if (!(is_file($dst) && filesize($dst) === filesize($src))) {
        $tmp = $dst . '.tmp' . getmypid();
        if (!@copy($src, $tmp)) {
            @unlink($tmp);
            return ['', '复制失败'];
        }
        @rename($tmp, $dst);
        logfile($dst);
    }
    return [$try, ''];
}

// ---------- 读取 ----------
$sqlOld = "SELECT id,name,address FROM sp_journal ORDER BY id";
$rowsOld = $old->query($sqlOld)->fetchAll(PDO::FETCH_ASSOC);
$rowsNew = $new->query("SELECT id,name,address FROM sp_journal ORDER BY id")->fetchAll(PDO::FETCH_ASSOC);
$newById = [];
foreach ($rowsNew as $r) {
    $newById[(int)$r['id']] = $r;
}

$totalAdd = 0;
$changed = 0;
$failures = [];

foreach ($rowsOld as $o) {
    $jid = (int)$o['id'];
    if ($onlyId > 0 && $jid !== $onlyId) {
        continue;
    }
    if (!isset($newById[$jid])) {
        continue;   // 新站没有这一期（由 sync_journal.php 负责插行）
    }
    $n = $newById[$jid];

    $oldArr = json_decode((string)$o['address'], true);
    $newArr = json_decode((string)$n['address'], true);
    if (!is_array($oldArr) || !is_array($newArr)) {
        if (is_array($oldArr) && $oldArr) {
            $failures[] = "#{$jid} {$o['name']} 新站 address 不是数组，跳过";
        }
        continue;
    }

    // 目标目录：沿用新站第一条图片所在目录；没有则按期刊名新建
    $dir = POSTER_PREFIX . '/' . safeDir($o['name']);
    foreach ($newArr as $e) {
        $p = imgPath((string)($e['img'] ?? ''));
        if ($p !== '') {
            $dir = rtrim(dirname($p), '/');
            break;
        }
    }

    $merged = $newArr;
    $index = [];
    foreach ($merged as $i => $e) {
        $index[basename(imgPath((string)($e['img'] ?? '')))] = $i;
    }

    $lastPos = -1;
    $added = 0;
    foreach ($oldArr as $oe) {
        $oe['img'] = deepUnescape((string)($oe['img'] ?? ''));
        $oe['txt'] = deepUnescape((string)($oe['txt'] ?? ''));
        $rel = imgPath((string)$oe['img']);
        if ($rel === '') {
            continue;
        }
        $base = basename($rel);
        if (isset($index[$base])) {
            $lastPos = $index[$base];
            continue;
        }
        [$finalBase, $err] = placeAsset($rel, $NEW_PUBLIC . $dir, $base);
        if ($err !== '') {
            $failures[] = "#{$jid} {$o['name']} 图 {$base}: {$err}";
            continue;
        }
        $newUrl = $dir . '/' . $finalBase;
        $insertAt = $lastPos + 1;
        array_splice($merged, $insertAt, 0, [buildEntry($newUrl, $oe)]);
        $index = [];
        foreach ($merged as $i => $e) {
            $index[basename(imgPath((string)($e['img'] ?? '')))] = $i;
        }
        $lastPos = $insertAt;
        $added++;
    }

    if ($added > 0) {
        $changed++;
        $totalAdd += $added;
        pp(sprintf('  #%d %-28s 新增 %d 张（%d → %d）', $jid, $o['name'], $added, count($newArr), count($merged)));
        if ($mode === 'run') {
            $json = json_encode($merged, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
            rb('UPDATE sp_journal SET address = ' . $new->quote((string)$n['address'])
                . ' WHERE id = ' . $jid . ';');
            $new->prepare('UPDATE sp_journal SET address = ? WHERE id = ?')->execute([$json, $jid]);
        }
    }
}

pp();
pp('需更新期刊：' . $changed . ' 期，合计补图 ' . $totalAdd . ' 张');
pp('异常：' . count($failures));
foreach (array_slice($failures, 0, 10) as $f) {
    pp('   ! ' . $f);
}

if ($mode === 'dry') {
    pp();
    pp('=== DRY 结束，未写库、未复制文件 ===');
    exit(0);
}

@exec('chown -R www:www ' . escapeshellarg($NEW_PUBLIC . POSTER_PREFIX) . ' 2>/dev/null');

pp();
pp('=== RUN 完成 ===');
pp('回滚脚本: ' . $RB);
pp('新增文件清单: ' . $FILES);
