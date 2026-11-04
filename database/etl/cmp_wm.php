<?php
// cmp_wm.php：对比新旧两张商品图， brute-force 找最优对齐偏移，判断新图水印是否错位/重影
$a = imagecreatefromjpeg('/tmp/old3340.jpg');
$b = imagecreatefromjpeg('/tmp/new3340.jpg');
$w = min(imagesx($a), imagesx($b));
$h = min(imagesy($a), imagesy($b));
echo 'old: ' . imagesx($a) . 'x' . imagesy($a) . '  new: ' . imagesx($b) . 'x' . imagesy($b) . "\n";
// 抽样网格步长 4，只比较亮度，减少噪声
function lum($im, $x, $y) {
    $rgb = imagecolorat($im, $x, $y);
    return (0.299 * (($rgb >> 16) & 0xFF) + 0.587 * (($rgb >> 8) & 0xFF) + 0.114 * ($rgb & 0xFF));
}
$best = ['d' => PHP_FLOAT_MAX, 'dx' => 0, 'dy' => 0];
for ($dy = -24; $dy <= 24; $dy += 2) {
    for ($dx = -24; $dx <= 24; $dx += 2) {
        $sum = 0; $n = 0;
        for ($y = 30; $y < $h - 30; $y += 4) {
            for ($x = 30; $x < $w - 30; $x += 4) {
                $x2 = $x + $dx; $y2 = $y + $dy;
                if ($x2 < 0 || $y2 < 0 || $x2 >= imagesx($b) || $y2 >= imagesy($b)) continue 2;
                $sum += abs(lum($a, $x, $y) - lum($b, $x2, $y2));
                $n++;
            }
        }
        if ($n && $sum / $n < $best['d']) $best = ['d' => $sum / $n, 'dx' => $dx, 'dy' => $dy];
    }
}
echo sprintf("best offset: dx=%d dy=%d  meanAbsDiff=%.2f\n", $best['dx'], $best['dy'], $best['d']);
