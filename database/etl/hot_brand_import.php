<?php
/**
 * 一次性：热销品牌 Excel（公司名 / 简介 / 公司链接）→ sp_hot_brand
 *
 * 口径：
 *  - 同名（忽略大小写与多余空格）只留一条；优先官网链接（非 hqchip.com），其次保留有简介的那条；
 *  - code = 公司名首字符，A-Z 之外（数字/中文）记为 #；
 *  - 空链接的行直接丢弃（点了没地方去）；
 *  - 幂等：run 先 DELETE 整表再分批插入（同一事务），重复跑结果一致；表不存在会自动建。
 *
 * 用法（服务器项目根目录，以 www 身份跑，避免 runtime/ 出现 root 属主文件）：
 *   su -s /bin/bash www -c '/www/server/php/82/bin/php -d memory_limit=512M database/etl/hot_brand_import.php dry /tmp/hot_brand/digikey.xlsx /tmp/hot_brand/huaqiu.xlsx'
 *   su -s /bin/bash www -c '/www/server/php/82/bin/php -d memory_limit=512M database/etl/hot_brand_import.php run /tmp/hot_brand/digikey.xlsx /tmp/hot_brand/huaqiu.xlsx'
 *
 * 回滚：run 前若表里已有数据，会先整表 dump 到 BACKUP_DIR/hot_brand_before_<ts>.sql.gz；
 *      回滚：zcat 该文件 | docker exec -i mysql8-new mysql -uroot -p"$P" nshop_tp8_v2
 *      空表首次导入无需备份；彻底撤销就 DROP TABLE sp_hot_brand。
 */

error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);

use think\facade\Db;
use PhpOffice\PhpSpreadsheet\IOFactory;

require __DIR__ . '/../../vendor/autoload.php';

$app = new \think\App();
$app->initialize();

const BACKUP_DIR = '/www/wwwroot/backups/new.dzyjzj.com/database';
const BATCH      = 300;
const DDL_FILE   = __DIR__ . '/hot_brand_20261030.sql';

$mode  = $argv[1] ?? '';
$files = array_slice($argv, 2);
if (!in_array($mode, ['dry', 'run'], true) || !$files) {
    fwrite(STDERR, "用法：php database/etl/hot_brand_import.php dry|run <excel1> [excel2 ...]\n");
    exit(1);
}

// readSheet：读一个 xlsx 的首个工作表，按列位置取「公司名 / 简介 / 链接」，跳过表头与空名行
function readSheet(string $file, int $sourceId): array
{
    $reader = IOFactory::createReaderForFile($file);
    $reader->setReadDataOnly(true);
    $sheet = $reader->load($file)->getActiveSheet();
    $out   = [];
    foreach ($sheet->toArray(null, true, false, false) as $i => $row) {
        if ($i === 0) {
            continue; // 表头
        }
        $name = preg_replace('/\s+/u', ' ', trim((string) ($row[0] ?? '')));
        if ($name === '') {
            continue;
        }
        $out[] = [
            'name'    => $name,
            'summary' => trim((string) ($row[1] ?? '')),
            'link'    => trim((string) ($row[2] ?? '')),
            'source'  => $sourceId,
        ];
    }
    return $out;
}

// mergeRows：同名去重——官网链接优先于华秋公司页，其次用非空简介补齐空简介
function mergeRows(array $rows): array
{
    $best = [];
    foreach ($rows as $r) {
        if ($r['link'] === '') {
            continue; // 没链接的品牌点了没地方去
        }
        $key      = mb_strtolower($r['name'], 'UTF-8');
        $official = stripos($r['link'], 'hqchip.com') === false;
        if (!isset($best[$key])) {
            $best[$key] = $r + ['official' => $official];
            continue;
        }
        $cur = $best[$key];
        if ($official && !$cur['official']) {
            $best[$key] = $r + ['official' => true];
        } elseif ($official === $cur['official'] && $cur['summary'] === '' && $r['summary'] !== '') {
            $cur['summary'] = $r['summary'];
            $best[$key]     = $cur;
        }
    }
    foreach ($best as $k => $v) {
        $best[$k]['code'] = letterOf($v['name']);
    }
    uasort($best, function ($a, $b) {
        return [letterOf($a['name']) === '#' ? 1 : 0, letterOf($a['name']), $a['name']]
            <=> [letterOf($b['name']) === '#' ? 1 : 0, letterOf($b['name']), $b['name']];
    });
    return array_values($best);
}

// letterOf：取公司名首字符的大写字母；数字/中文等非 A-Z 归到 #
function letterOf(string $name): string
{
    $c = strtoupper(mb_substr($name, 0, 1, 'UTF-8'));
    return ($c >= 'A' && $c <= 'Z') ? $c : '#';
}

// quoteSql：备份 dump 用的字符串转义（反斜杠 + 单引号）
function quoteSql($v): string
{
    return "'" . str_replace(['\\', "'"], ['\\\\', "''"], (string) $v) . "'";
}

$all = [];
foreach ($files as $idx => $f) {
    if (!is_file($f)) {
        fwrite(STDERR, "文件不存在：{$f}\n");
        exit(1);
    }
    // 第一个文件视为 DigiKey(1)，其余视为华秋(2)
    $rows = readSheet($f, $idx === 0 ? 1 : 2);
    $all  = array_merge($all, $rows);
    echo basename($f) . "：读到 " . count($rows) . " 行\n";
}

$brands = mergeRows($all);

// 只想保留官网链接、不把流量导给华秋：去掉下面一行的注释
// $brands = array_values(array_filter($brands, fn ($b) => stripos($b['link'], 'hqchip.com') === false));

$dist = [];
$hq   = 0;
foreach ($brands as $b) {
    $dist[$b['code']] = ($dist[$b['code']] ?? 0) + 1;
    if (stripos($b['link'], 'hqchip.com') !== false) {
        $hq++;
    }
}
ksort($dist);

echo "\n读取 " . count($all) . " 行 → 去重后 " . count($brands) . " 条（官网 "
    . (count($brands) - $hq) . " / 华秋公司页 " . $hq . "）\n";
echo "字母分布：" . json_encode($dist, JSON_UNESCAPED_UNICODE) . "\n";
echo "样例：\n";
foreach (array_slice($brands, 0, 3) as $b) {
    echo "  [{$b['code']}] {$b['name']} → {$b['link']}（简介 " . mb_strlen($b['summary'], 'UTF-8') . " 字）\n";
}

if ($mode === 'dry') {
    echo "\n（dry：只统计，未写库）\n";
    exit(0);
}

// 建表（幂等）：执行 hot_brand_20261030.sql 里的语句
$ddl = preg_replace('/^\s*--.*$/m', '', (string) file_get_contents(DDL_FILE));
foreach (array_filter(array_map('trim', explode(';', $ddl))) as $stmt) {
    Db::execute($stmt);
}
echo "\n表已就绪\n";

$before = Db::name('hot_brand')->count();
if ($before > 0) {
    $bak = BACKUP_DIR . '/hot_brand_before_' . date('Ymd_His') . '.sql.gz';
    $fh  = @gzopen($bak, 'wb');
    if (!$fh) {
        fwrite(STDERR, "备份目录不可写：{$bak}（请改用 root 跑本脚本）\n");
        exit(1);
    }
    gzwrite($fh, "SET NAMES utf8mb4;\nDELETE FROM `sp_hot_brand`;\n");
    Db::name('hot_brand')->order('id asc')->chunk(300, function ($rows) use ($fh) {
        $vals = [];
        foreach ($rows as $r) {
            $vals[] = '(' . implode(',', [
                (int) $r['id'], quoteSql($r['name']), quoteSql($r['code']), quoteSql($r['summary']),
                quoteSql($r['link']), (int) $r['source'], (int) $r['sort'], (int) $r['status'],
                $r['create_time'] ? quoteSql($r['create_time']) : 'NULL',
                $r['update_time'] ? quoteSql($r['update_time']) : 'NULL',
            ]) . ')';
        }
        gzwrite($fh, "INSERT INTO `sp_hot_brand` (`id`,`name`,`code`,`summary`,`link`,`source`,`sort`,`status`,`create_time`,`update_time`) VALUES\n"
            . implode(",\n", $vals) . ";\n");
    });
    gzclose($fh);
    echo "导入前整表已备份：{$bak}\n";
} else {
    echo "表为空（{$before} 行），无需备份\n";
}

$now = date('Y-m-d H:i:s');
Db::startTrans();
try {
    Db::execute('DELETE FROM `sp_hot_brand`');
    foreach (array_chunk($brands, BATCH) as $chunk) {
        $data = [];
        foreach ($chunk as $b) {
            $data[] = [
                'name'        => $b['name'],
                'code'        => $b['code'],
                'summary'     => $b['summary'],
                'link'        => $b['link'],
                'source'      => (int) $b['source'],
                'sort'        => 0,
                'status'      => 1,
                'create_time' => $now,
                'update_time' => $now,
            ];
        }
        Db::name('hot_brand')->insertAll($data);
    }
    Db::commit();
} catch (\Throwable $e) {
    Db::rollback();
    fwrite(STDERR, "导入失败，已回滚：{$e->getMessage()}\n");
    exit(1);
}

echo "\n完成：sp_hot_brand 现有 " . Db::name('hot_brand')->count() . " 行\n";
