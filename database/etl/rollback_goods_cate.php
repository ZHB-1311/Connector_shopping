<?php
/**
 * 回滚商品分类：按拆分前的备份 goods_cate409_before_split_*.sql.gz 里的原值
 * 把商品的 cate_id / cate_pid / cate_ids 还原。
 *
 * 备份是 mysqldump 的 INSERT 语句，这里解析出 (id, cate_id, cate_pid, cate_ids) 后
 * 按 id 游标分批 UPDATE。
 *
 * 用法：php rollback_goods_cate.php dry|run <备份文件路径>
 */
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);
use think\facade\Db;
require __DIR__ . '/../../vendor/autoload.php';
$app = new \think\App();
$app->initialize();

$mode = $argv[1] ?? 'dry';
$file = $argv[2] ?? '/www/wwwroot/backups/new.dzyjzj.com/database/goods_cate409_before_split_20261130_175546.sql.gz';
if (!is_file($file)) {
    fwrite(STDERR, "备份不存在: {$file}\n");
    exit(1);
}

$fh = gzopen($file, 'r');
if (!$fh) {
    fwrite(STDERR, "打不开\n");
    exit(1);
}

// 只取需要的字段，边读边批处理
$buf = [];
$total = 0;
$updated = 0;
$lineNo = 0;

function flush_batch(array $buf, bool $run, int &$updated): void
{
    if (!$buf) {
        return;
    }
    if ($run) {
        Db::startTrans();
        try {
            foreach ($buf as $r) {
                Db::name('goods')->where('id', $r['id'])->update([
                    'cate_id' => $r['cate_id'],
                    'cate_pid' => $r['cate_pid'],
                    'cate_ids' => $r['cate_ids'],
                ]);
                $updated++;
            }
            Db::commit();
        } catch (\Throwable $e) {
            Db::rollback();
            fwrite(STDERR, "批次失败: " . $e->getMessage() . "\n");
            exit(1);
        }
    } else {
        $updated += count($buf);
    }
}

while (($line = gzgets($fh)) !== false) {
    $lineNo++;
    if (strpos($line, 'INSERT INTO') !== 0) {
        continue;
    }
    // 提取 (id, ...) 里的 cate_id / cate_pid / cate_ids
    // mysqldump --complete-insert 形如 INSERT INTO `sp_goods` (`id`, ...) VALUES (123, ...);
    if (!preg_match('/^INSERT INTO `sp_goods` \((.*?)\) VALUES \((.*)\);?\s*$/', $line, $m)) {
        continue;
    }
    $cols = array_map(fn ($c) => trim($c, " `"), explode(',', $m[1]));
    // 值按 , 切分：cate_ids 是 JSON 字符串（用单引号包着，内部可能有逗号），需要小心解析
    $vals = [];
    $cur = '';
    $inQuote = false;
    $len = strlen($m[2]);
    for ($i = 0; $i < $len; $i++) {
        $ch = $m[2][$i];
        if ($ch === "'" && ($i === 0 || $m[2][$i - 1] !== '\\')) {
            $inQuote = !$inQuote;
        }
        if ($ch === ',' && !$inQuote) {
            $vals[] = $cur;
            $cur = '';
            continue;
        }
        $cur .= $ch;
    }
    $vals[] = $cur;
    if (count($cols) !== count($vals)) {
        continue;
    }
    $row = array_combine($cols, $vals);
    $clean = function ($v) {
        $v = trim($v);
        return ($v === 'NULL') ? null : trim($v, "'");
    };
    $buf[] = [
        'id' => (int) $clean($row['id'] ?? 0),
        'cate_id' => (int) $clean($row['cate_id'] ?? 0),
        'cate_pid' => (int) $clean($row['cate_pid'] ?? 0),
        'cate_ids' => $clean($row['cate_ids'] ?? ''),
    ];
    $total++;
    if (count($buf) >= 300) {
        flush_batch($buf, $mode === 'run', $updated);
        $buf = [];
        fwrite(STDOUT, "  已处理 {$updated}\n");
    }
}
flush_batch($buf, $mode === 'run', $updated);
gzclose($fh);

echo ($mode === 'run' ? '已还原' : '[DRY] 预计还原') . " {$updated} 个商品（解析到 {$total} 行，扫描 {$lineNo} 行）\n";
if ($mode === 'run' && function_exists('bumpCateCache')) {
    bumpCateCache();
}
