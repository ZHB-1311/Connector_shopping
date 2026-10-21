<?php
$p = new PDO("mysql:host=127.0.0.1;port=3307;dbname=nshop_tp8_v2;charset=utf8mb4", "root", "huayu2024", [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
$q = function ($sql) use ($p) { return $p->query($sql)->fetchAll(); };
echo "epdf=ppdf: " . $q("select count(*) c from sp_goods where Product_Source=1 and epdf=ppdf")[0]["c"] . "\n";
echo "epdf like watermark: " . $q("select count(*) c from sp_goods where Product_Source=1 and epdf like \"%_watermark%\"")[0]["c"] . "\n";
echo "epdf empty: " . $q("select count(*) c from sp_goods where Product_Source=1 and (epdf is null or epdf=\"\")")[0]["c"] . "\n";
echo "ppdf empty: " . $q("select count(*) c from sp_goods where Product_Source=1 and (ppdf is null or ppdf=\"\")")[0]["c"] . "\n";
echo "\n-- epdf != ppdf 样本 --\n";
foreach ($q("select id,sku,ppdf,epdf from sp_goods where Product_Source=1 and epdf<>ppdf and epdf<>\"\" limit 8") as $r) {
    echo $r["id"] . " | " . $r["sku"] . "\n  ppdf=" . $r["ppdf"] . "\n  epdf=" . $r["epdf"] . "\n";
}
echo "\n-- logoimg vs slider 样本 --\n";
foreach ($q("select id,sku,logoimg,slider_image from sp_goods where Product_Source=1 limit 5") as $r) {
    echo $r["id"] . " | " . $r["sku"] . "\n  logo=" . $r["logoimg"] . "\n  slider=" . $r["slider_image"] . "\n";
}
echo "\n-- slider 非 product 前缀 --\n";
foreach ($q("select id,sku,slider_image from sp_goods where Product_Source=1 and slider_image not like \"%storage/product/%\" limit 6") as $r) {
    echo $r["id"] . " | " . $r["sku"] . " | " . $r["slider_image"] . "\n";
}
