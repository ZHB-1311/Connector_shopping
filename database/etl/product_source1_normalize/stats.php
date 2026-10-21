<?php
$p = new PDO("mysql:host=127.0.0.1;port=3307;dbname=nshop_tp8_v2;charset=utf8mb4", "root", "huayu2024", [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
$q = fn($sql) => (int) $p->query($sql)->fetchColumn();
echo "Source=1 总数: " . $q("select count(*) from sp_goods where Product_Source=1") . "\n";
echo "epdf<>ppdf: " . $q("select count(*) from sp_goods where Product_Source=1 and epdf<>ppdf") . "\n";
echo "slider 仍非 product/: " . $q("select count(*) from sp_goods where Product_Source=1 and slider_image not like '/storage/product/%'") . "\n";
echo "slider 未按 _img 命名: " . $q("select count(*) from sp_goods where Product_Source=1 and slider_image not like '%\\_img%D' escape '\\\\'") . "\n";
echo "logoimg 非水印缓存: " . $q("select count(*) from sp_goods where Product_Source=1 and logoimg not like '/storage/watermark_image_cache/%'") . "\n";
echo "ppdf 非具体 _pdf: " . $q("select count(*) from sp_goods where Product_Source=1 and ppdf<>'' and ppdf not like '%_pdf.%'") . "\n";
echo "media 为空: " . $q("select count(*) from sp_goods where Product_Source=1 and (media is null or media='' or media='[]')") . "\n";
echo "slider 含绝对地址: " . $q("select count(*) from sp_goods where Product_Source=1 and slider_image like '%http%'") . "\n";
echo "\n-- 失败 4 个商品现状 --\n";
foreach ($p->query("select id,sku,slider_image,ppdf from sp_goods where id in (6123,6983,94423,96853)") as $r) {
    echo $r['id'] . ' | ' . $r['sku'] . ' | ' . $r['slider_image'] . ' | ' . $r['ppdf'] . "\n";
}
echo "\n-- 抽查命名分布 --\n";
foreach ($p->query("select id,sku,slider_image,ppdf,epdf,img3dlist from sp_goods where Product_Source=1 order by rand() limit 5") as $r) {
    echo $r['id'] . ' ' . $r['sku'] . "\n  " . $r['slider_image'] . "\n  " . $r['ppdf'] . "\n  " . $r['img3dlist'] . "\n";
}
