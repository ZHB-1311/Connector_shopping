<?php
// dl_uk_list：本地取回的失败清单，逐条到 uk.farnell.com 下载到 <输出目录>/<序号>.jpg
$lines = array_filter(array_map('trim', file($argv[1])));
$outDir = $argv[2];
@mkdir($outDir, 0755, true);
$ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
$map = [];
$i = 0;
foreach ($lines as $line) {
    list($sku, $url) = explode("\t", $line);
    $i++;
    $alt = str_replace('https://www.element14.cn/', 'https://uk.farnell.com/', $url);
    $file = $outDir . '/' . $i . '.jpg';
    $ch = curl_init($alt);
    $fp = fopen($file, 'wb');
    curl_setopt_array($ch, [CURLOPT_FILE => $fp, CURLOPT_FOLLOWLOCATION => true, CURLOPT_USERAGENT => $ua, CURLOPT_TIMEOUT => 30, CURLOPT_SSL_VERIFYPEER => false]);
    curl_exec($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    fclose($fp);
    $size = filesize($file);
    if ($code === 200 && $size > 1000) {
        $map[$sku] = $i;
    } else {
        @unlink($file);
    }
    if ($i % 20 === 0) { echo "{$i}\n"; }
}
file_put_contents($outDir . '/map.json', json_encode($map, JSON_UNESCAPED_UNICODE));
echo 'ok ', count($map), '/', $i, PHP_EOL;
