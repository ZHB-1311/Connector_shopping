<?php
// cmp_wm2.php：旧站预水印主图 vs 新站水印缓存图，找最优对齐偏移与差异度
$a = imagecreatefromjpeg('/tmp/old_main.jpg');
$b = imagecreatefromjpeg('/tmp/new3340.jpg');
echo 'old: ' . imagesx($a) . 'x' . imagesy($a) . '  new: ' . imagesx($b) . 'x' . imagesy($b) . "\n";
function lum($im, $x, $y) {
    $rgb = imagecolorat($im, $x, $y);
    return (0.299 * (($rgb >> 16) & 0xFF) + 0.587 * (($rgb >> 8) & 0xFF) + 0.114 * ($rgb & 0xFF));
}
$W = min(imagesx($a), imagesx($b));
$H = min(imagesy($a), imagesy($b));
$best = ['d' => PHP_FLOAT_MAX, 'dx' => 0, 'dy' => 0];
for ($dy = -30; $dy <= 30; $dy += 2) {
    for ($dx = -30; $dx <= 30; $dx += 2) {
        $sum = 0; $n = 0;
        for ($y = 40; $y < $H - 40; $y += 4) {
            for ($x = 40; $x < $W - 40; $x += 4) {
                $x2 = $x + $dx; $y2 = $y + $dy;
                if ($x2 < 0 || $y2 < 0 || $x2 >= imagesx($b) || $y2 >= imagesy($b)) { $n = 0; break 2; }
                $sum += abs(lum($a, $x, $y) - lum($b, $x2, $y2));
                $n++;
            }
        }
        if ($n && $sum / $n < $best['d']) $best = ['d' => $sum / $n, 'dx' => $dx, 'dy' => $dy];
    }
}
echo sprintf("best offset: dx=%d dy=%d  meanAbsDiff=%.2f\n", $best['dx'], $best['dy'], $best['d']);
// 再量化新图相对旧图的改动幅度（同样偏移下）
$sum = 0; $n = 0; $big = 0;
for ($y = 0; $y < $H; $y += 2) {
    for ($x = 0; $x < $W; $x += 2) {
        $d = abs(lum($a, $x, $y) - lum($b, min($x + $best['dx'], imagesx($b)-1), min($y + $best['dy'], imagesy($b)-1)));
        $sum += $d; $n++;
        if ($d > 30) $big++;
    }
}
echo sprintf("aligned meanDiff=%.2f  pixels>30: %.2f%%\n", $sum / $n, 100 * $big / $n);
