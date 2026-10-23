SELECT 'by_src', Product_Source, COUNT(*) total,
       SUM(COALESCE(TRIM(BOTH '|' FROM rsku), '') <> '') rsku_ok,
       SUM(COALESCE(rsku_hidden, '') <> '') hidden_ok
FROM sp_goods GROUP BY Product_Source;
SELECT 'ps23_hidden_ne_rsku', COUNT(*) FROM sp_goods
WHERE Product_Source IN (2,3) AND COALESCE(rsku_hidden, '') <> COALESCE(rsku, '');
SELECT 'ps23_hidden_but_rsku_empty', id, sku, rsku, rsku_hidden FROM sp_goods
WHERE Product_Source IN (2,3) AND COALESCE(rsku_hidden, '') <> '' AND COALESCE(TRIM(BOTH '|' FROM rsku), '') = '';
SELECT 'rsku_c259786_now', id, sku, Product_Source, rsku, rsku_hidden FROM sp_goods WHERE rsku = '|C259786|';
SELECT 'sample', id, sku, rsku, rsku_hidden FROM sp_goods WHERE id IN (20598, 20636, 20637, 86904) ORDER BY id;
SELECT 'empty_ps2_rows', COUNT(*) FROM sp_goods WHERE Product_Source = 2 AND COALESCE(TRIM(BOTH '|' FROM rsku), '') = '';
