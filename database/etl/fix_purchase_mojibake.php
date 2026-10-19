<?php
/**
 * 一次性：修复 sp_purchase 里「UTF-8 字节被当作 Latin-1 再编码」的乱码。
 *
 * 现象：前台求购详情「需求数量」显示 2000ä¸ª（unit 列存的是 C3A4 C2B8 C2AA）。
 * 本脚本逐行扫描字符串列，能完整还原成合法中文的才替换，其余保持原样。
 * 幂等：跑完再 dry 应选不出需要修改的行。
 *
 * 用法（服务器项目根目录）：
 *   su -s /bin/bash www -c '/www/server/php/82/bin/php database/etl/fix_purchase_mojibake.php dry'
 *   su -s /bin/bash www -c '/www/server/php/82/bin/php database/etl/fix_purchase_mojibake.php run'
 *
 * 回滚：run 会在 /www/wwwroot/backups/new.dzyjzj.com/database/ 写
 *       fix_purchase_mojibake_<ts>.rollback.sql.gz（逐行还原原值）。
 */

error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);

use think\facade\Db;

require __DIR__ . '/../../vendor/autoload.php';

$app = new \think\App();
$app->initialize();

const BACKUP_DIR = '/www/wwwroot/backups/new.dzyjzj.com/database';

$mode = $argv[1] ?? 'dry';
if (!in_array($mode, ['dry', 'run'], true)) {
    fwrite(STDERR, "用法：php fix_purchase_mojibake.php dry|run\n");
    exit(1);
}

/** UTF-8 字节被当 Latin-1 后再编码的还原；不是该形态则原样返回 */
function repair_mojibake($value)
{
    if (!is_string($value) || $value === '') {
        return $value;
    }
    if (!preg_match('/[\x{0080}-\x{00FF}]/u', $value)) {
        return $value;
    }
    $raw = '';
    foreach (preg_split('//u', $value, -1, PREG_SPLIT_NO_EMPTY) as $ch) {
        $cp = mb_ord($ch, 'UTF-8');
        if ($cp === false || $cp > 255) {
            return $value;
        }
        $raw .= chr($cp);
    }
    if ($raw !== '' && mb_check_encoding($raw, 'UTF-8') && preg_match('/[\x{4E00}-\x{9FFF}]/u', $raw)) {
        return $raw;
    }
    return $value;
}

$rows = Db::name('purchase')->select()->toArray();
$changed = 0;
$fieldsChanged = [];

$rollbackFn = null;
if ($mode === 'run') {
    if (!is_dir(BACKUP_DIR)) {
        mkdir(BACKUP_DIR, 0755, true);
    }
    $file = BACKUP_DIR . '/fix_purchase_mojibake_' . date('Ymd_His') . '.rollback.sql.gz';
    $rollbackFn = gzopen($file, 'wb');
    if (!$rollbackFn) {
        fwrite(STDERR, "打不开回滚文件：{$file}\n");
        exit(1);
    }
    echo "回滚 SQL：{$file}\n";
}

foreach ($rows as $row) {
    $update = [];
    foreach ($row as $col => $val) {
        if (!is_string($val) || $val === '') {
            continue;
        }
        $fixed = repair_mojibake($val);
        if ($fixed !== $val) {
            $update[$col] = $fixed;
        }
    }
    if (!$update) {
        continue;
    }
    $changed++;
    foreach (array_keys($update) as $col) {
        $fieldsChanged[$col] = ($fieldsChanged[$col] ?? 0) + 1;
    }
    echo "id={$row['id']} " . implode(', ', array_keys($update)) . "\n";
    if ($mode === 'run') {
        if ($rollbackFn) {
            $sets = [];
            foreach ($row as $col => $val) {
                if ($val === null) {
                    $sets[] = "`{$col}`=NULL";
                } else {
                    $escaped = str_replace(["\\", "'", "\r", "\n"], ["\\\\", "\\'", "\\r", "\\n"], (string) $val);
                    $sets[] = "`{$col}`='{$escaped}'";
                }
            }
            gzwrite($rollbackFn, "UPDATE sp_purchase SET " . implode(',', $sets) . " WHERE id=" . intval($row['id']) . ";\n");
        }
        Db::name('purchase')->where('id', $row['id'])->update($update);
    }
}

if ($rollbackFn) {
    gzclose($rollbackFn);
}

echo ($mode === 'run' ? '已修复 ' : '待修复 ') . $changed . " 行\n";
foreach ($fieldsChanged as $col => $n) {
    echo "  {$col}: {$n}\n";
}
