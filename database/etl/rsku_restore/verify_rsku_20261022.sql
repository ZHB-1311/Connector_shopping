SELECT 'after_total', COUNT(*), SUM(COALESCE(TRIM(BOTH '|' FROM rsku), '') <> '') FROM sp_goods;
SELECT 'still_fillable', COUNT(*) FROM sp_goods t JOIN tmp_rsku_fix.sp_goods s ON s.id = t.id
  WHERE COALESCE(TRIM(BOTH '|' FROM t.rsku), '') = '' AND COALESCE(TRIM(BOTH '|' FROM s.rsku), '') <> ''
    AND s.rsku NOT LIKE '%测试%' AND s.rsku NOT LIKE '%滚滚%';
SELECT 'mismatch_with_backup', COUNT(*) FROM sp_goods t JOIN tmp_rsku_fix.sp_goods s ON s.id = t.id
  WHERE t.id IN (SELECT id FROM sp_goods_rsku_bak_20261022_173210) AND t.rsku <> s.rsku;
SELECT 'changed_rows_still_empty', COUNT(*) FROM sp_goods t JOIN sp_goods_rsku_bak_20261022_173210 b ON b.id = t.id
  WHERE COALESCE(TRIM(BOTH '|' FROM t.rsku), '') = '';
SELECT 'sample1', id, sku, rsku FROM sp_goods WHERE id IN (20598, 20636, 20637, 25575, 25648);
SELECT 'search_norm_sample', id, sku, search_norm FROM sp_goods WHERE id = 20598;
SELECT 'ft_hit', COUNT(*) FROM sp_goods WHERE MATCH(search_norm) AGAINST('"g6673247"' IN BOOLEAN MODE);
SELECT 'ft_hit_c19190834', COUNT(*) FROM sp_goods WHERE MATCH(search_norm) AGAINST('"c19190834"' IN BOOLEAN MODE);
SELECT 'ps_split_now', Product_Source, COUNT(*), SUM(COALESCE(TRIM(BOTH '|' FROM rsku), '') <> '') FROM sp_goods GROUP BY Product_Source;
