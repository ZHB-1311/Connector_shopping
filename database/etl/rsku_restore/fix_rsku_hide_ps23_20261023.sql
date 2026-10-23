-- 2026-10-23 修复 rsku 被整体覆盖成 |C259786|，并把 PS=2/3 的 rsku 写入 rsku_hidden（全部隐藏）
-- 恢复源：tmp_rsku_fix（2026-10-15 15:07 事故前整表备份）
-- 合法值保护：id=86904 的 rsku 本来就是 |C259786|，不动

DROP TABLE IF EXISTS sp_goods_rsku_hidden_bak_20261023_084841;
CREATE TABLE sp_goods_rsku_hidden_bak_20261023_084841 (
  id INT NOT NULL PRIMARY KEY,
  rsku TEXT,
  rsku_hidden TEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO sp_goods_rsku_hidden_bak_20261023_084841 (id, rsku, rsku_hidden)
SELECT id, rsku, rsku_hidden FROM sp_goods
WHERE rsku = '|C259786|'
   OR (Product_Source IN (2,3) AND COALESCE(rsku_hidden, '') <> COALESCE(rsku, ''));

-- 1) 还原被覆盖的 rsku（备份里为空的还原成空）
UPDATE sp_goods t JOIN tmp_rsku_fix.sp_goods s ON s.id = t.id
SET t.rsku = IF(TRIM(BOTH '|' FROM COALESCE(s.rsku, '')) = '', '', s.rsku)
WHERE t.rsku = '|C259786|' AND t.id <> 86904
  AND t.id >= 0 AND t.id < 30000;
UPDATE sp_goods t JOIN tmp_rsku_fix.sp_goods s ON s.id = t.id
SET t.rsku = IF(TRIM(BOTH '|' FROM COALESCE(s.rsku, '')) = '', '', s.rsku)
WHERE t.rsku = '|C259786|' AND t.id <> 86904
  AND t.id >= 30000 AND t.id < 60000;
UPDATE sp_goods t JOIN tmp_rsku_fix.sp_goods s ON s.id = t.id
SET t.rsku = IF(TRIM(BOTH '|' FROM COALESCE(s.rsku, '')) = '', '', s.rsku)
WHERE t.rsku = '|C259786|' AND t.id <> 86904
  AND t.id >= 60000 AND t.id < 90000;
UPDATE sp_goods t JOIN tmp_rsku_fix.sp_goods s ON s.id = t.id
SET t.rsku = IF(TRIM(BOTH '|' FROM COALESCE(s.rsku, '')) = '', '', s.rsku)
WHERE t.rsku = '|C259786|' AND t.id <> 86904
  AND t.id >= 90000 AND t.id < 120000;
UPDATE sp_goods t JOIN tmp_rsku_fix.sp_goods s ON s.id = t.id
SET t.rsku = IF(TRIM(BOTH '|' FROM COALESCE(s.rsku, '')) = '', '', s.rsku)
WHERE t.rsku = '|C259786|' AND t.id <> 86904
  AND t.id >= 120000 AND t.id < 160000;
UPDATE sp_goods t JOIN tmp_rsku_fix.sp_goods s ON s.id = t.id
SET t.rsku = IF(TRIM(BOTH '|' FROM COALESCE(s.rsku, '')) = '', '', s.rsku)
WHERE t.rsku = '|C259786|' AND t.id <> 86904
  AND t.id >= 160000 AND t.id < 400000;

-- 2) PS=2/3：把 rsku 全量写入 rsku_hidden（空 rsku 的 hidden 也清空）
UPDATE sp_goods
SET rsku_hidden = IF(COALESCE(TRIM(BOTH '|' FROM rsku), '') = '', '', rsku)
WHERE Product_Source IN (2,3) AND id >= 0 AND id < 60000;
UPDATE sp_goods
SET rsku_hidden = IF(COALESCE(TRIM(BOTH '|' FROM rsku), '') = '', '', rsku)
WHERE Product_Source IN (2,3) AND id >= 60000 AND id < 120000;
UPDATE sp_goods
SET rsku_hidden = IF(COALESCE(TRIM(BOTH '|' FROM rsku), '') = '', '', rsku)
WHERE Product_Source IN (2,3) AND id >= 120000 AND id < 400000;

-- 3) 两行非 PS=2/3（96853/303589）不在事故前备份中，来源不明，保持原样不动

SELECT 'rollback_rows', COUNT(*) FROM sp_goods_rsku_hidden_bak_20261023_084841;
SELECT 'after_rsku_nonempty', COUNT(*) FROM sp_goods WHERE COALESCE(TRIM(BOTH '|' FROM rsku), '') <> '';
SELECT 'after_c259786', COUNT(*) FROM sp_goods WHERE rsku = '|C259786|';
SELECT 'after_hidden_ps23', COUNT(*) FROM sp_goods WHERE Product_Source IN (2,3) AND COALESCE(rsku_hidden, '') <> '';
