SELECT 'cur_c259786_by_src', Product_Source, COUNT(*) FROM sp_goods WHERE rsku = '|C259786|' GROUP BY Product_Source;
SELECT 'bak_has_c259786', COUNT(*) FROM tmp_rsku_fix.sp_goods WHERE rsku = '|C259786|';
SELECT 'corrupt_and_bak_differs', COUNT(*) FROM sp_goods t JOIN tmp_rsku_fix.sp_goods s ON s.id = t.id
  WHERE t.rsku = '|C259786|' AND COALESCE(s.rsku, '') <> '|C259786|';
SELECT 'corrupt_bak_empty', COUNT(*) FROM sp_goods t JOIN tmp_rsku_fix.sp_goods s ON s.id = t.id
  WHERE t.rsku = '|C259786|' AND COALESCE(TRIM(BOTH '|' FROM s.rsku), '') = '';
SELECT 'corrupt_no_backup_row', COUNT(*) FROM sp_goods t LEFT JOIN tmp_rsku_fix.sp_goods s ON s.id = t.id
  WHERE t.rsku = '|C259786|' AND s.id IS NULL;
SELECT 'legit_c259786_now', t.id, t.sku, t.Product_Source, s.rsku, t.rsku_hidden
  FROM sp_goods t JOIN tmp_rsku_fix.sp_goods s ON s.id = t.id
  WHERE t.rsku = '|C259786|' AND s.rsku = '|C259786|' LIMIT 10;
SELECT 'hidden_state_by_src', Product_Source, COUNT(*), SUM(COALESCE(rsku_hidden, '') <> '') FROM sp_goods WHERE Product_Source IN (2,3) GROUP BY Product_Source;
