<?php
/**
 * dump_no_pdf_ids：把 SKU 清单里「库内存在 + 未删除 + 磁盘无 datasheet.pdf」的商品逐行打印
 *
 * 用途：软删除前的人工核对（dry）。输出格式：id<TAB>sku<TAB>有PDF/无PDF
 * 注意：SKU 含中文/空格，必须用项目自身的 utf8mb4 连接（PDO），不能用 docker mysql 客户端直连比对。
 */
require __DIR__ . '/../../vendor/autoload.php';

$app = new \think\App();
$app->initialize();

use think\facade\Db;

$skuFile = $argv[1] ?? '/tmp/skus.txt';
$skus = [];
foreach (preg_split('/\r?\n/', (string) file_get_contents($skuFile)) as $line) {
    $line = trim($line);
    if ($line !== '') {
        $skus[] = $line;
    }
}

$rows = Db::name('goods')
    ->field('id,sku,is_del')
    ->whereIn('sku', $skus)
    ->where('is_del', 2)
    ->select()->toArray();

$noPdf = 0;
$hasPdf = 0;
foreach ($rows as $r) {
    $file = '/www/wwwroot/new.dzyjzj.com/public/storage/product/' . $r['sku'] . '/datasheet.pdf';
    $flag = is_file($file) ? '有PDF' : '无PDF';
    if ($flag === '无PDF') {
        $noPdf++;
    } else {
        $hasPdf++;
    }
    echo $r['id'] . "\t" . $r['sku'] . "\t" . $flag . "\n";
}
fwrite(STDERR, "清单 " . count($skus) . " 条 | 库内命中 " . count($rows) . " 行 | 无PDF " . $noPdf . " | 有PDF " . $hasPdf . "\n");
