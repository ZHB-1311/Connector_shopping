-- 补回 sp_goods.rsku（源：tmp_rsku_fix = 2026-10-15 15:07 事故前整表备份）
-- 只填空值行；保留已有值；跳过测试垃圾值。

DROP TABLE IF EXISTS sp_goods_rsku_bak_20261022_173210;
CREATE TABLE sp_goods_rsku_bak_20261022_173210 (
  id INT NOT NULL PRIMARY KEY,
  rsku TEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO sp_goods_rsku_bak_20261022_173210 (id, rsku)
SELECT t.id, t.rsku
FROM sp_goods t JOIN tmp_rsku_fix.sp_goods s ON s.id = t.id
WHERE COALESCE(TRIM(BOTH '|' FROM t.rsku), '') = ''
  AND COALESCE(TRIM(BOTH '|' FROM s.rsku), '') <> ''
  AND s.rsku NOT LIKE '%测试%' AND s.rsku NOT LIKE '%滚滚%';

UPDATE sp_goods t JOIN tmp_rsku_fix.sp_goods s ON s.id = t.id
SET t.rsku = s.rsku
WHERE t.id >= 0 AND t.id < 20000
  AND COALESCE(TRIM(BOTH '|' FROM t.rsku), '') = ''
  AND COALESCE(TRIM(BOTH '|' FROM s.rsku), '') <> ''
  AND s.rsku NOT LIKE '%测试%' AND s.rsku NOT LIKE '%滚滚%';

UPDATE sp_goods t JOIN tmp_rsku_fix.sp_goods s ON s.id = t.id
SET t.rsku = s.rsku
WHERE t.id >= 20000 AND t.id < 40000
  AND COALESCE(TRIM(BOTH '|' FROM t.rsku), '') = ''
  AND COALESCE(TRIM(BOTH '|' FROM s.rsku), '') <> ''
  AND s.rsku NOT LIKE '%测试%' AND s.rsku NOT LIKE '%滚滚%';

UPDATE sp_goods t JOIN tmp_rsku_fix.sp_goods s ON s.id = t.id
SET t.rsku = s.rsku
WHERE t.id >= 40000 AND t.id < 60000
  AND COALESCE(TRIM(BOTH '|' FROM t.rsku), '') = ''
  AND COALESCE(TRIM(BOTH '|' FROM s.rsku), '') <> ''
  AND s.rsku NOT LIKE '%测试%' AND s.rsku NOT LIKE '%滚滚%';

UPDATE sp_goods t JOIN tmp_rsku_fix.sp_goods s ON s.id = t.id
SET t.rsku = s.rsku
WHERE t.id >= 60000 AND t.id < 80000
  AND COALESCE(TRIM(BOTH '|' FROM t.rsku), '') = ''
  AND COALESCE(TRIM(BOTH '|' FROM s.rsku), '') <> ''
  AND s.rsku NOT LIKE '%测试%' AND s.rsku NOT LIKE '%滚滚%';

UPDATE sp_goods t JOIN tmp_rsku_fix.sp_goods s ON s.id = t.id
SET t.rsku = s.rsku
WHERE t.id >= 80000 AND t.id < 100000
  AND COALESCE(TRIM(BOTH '|' FROM t.rsku), '') = ''
  AND COALESCE(TRIM(BOTH '|' FROM s.rsku), '') <> ''
  AND s.rsku NOT LIKE '%测试%' AND s.rsku NOT LIKE '%滚滚%';

UPDATE sp_goods t JOIN tmp_rsku_fix.sp_goods s ON s.id = t.id
SET t.rsku = s.rsku
WHERE t.id >= 100000 AND t.id < 120000
  AND COALESCE(TRIM(BOTH '|' FROM t.rsku), '') = ''
  AND COALESCE(TRIM(BOTH '|' FROM s.rsku), '') <> ''
  AND s.rsku NOT LIKE '%测试%' AND s.rsku NOT LIKE '%滚滚%';

UPDATE sp_goods t JOIN tmp_rsku_fix.sp_goods s ON s.id = t.id
SET t.rsku = s.rsku
WHERE t.id >= 120000 AND t.id < 140000
  AND COALESCE(TRIM(BOTH '|' FROM t.rsku), '') = ''
  AND COALESCE(TRIM(BOTH '|' FROM s.rsku), '') <> ''
  AND s.rsku NOT LIKE '%测试%' AND s.rsku NOT LIKE '%滚滚%';

UPDATE sp_goods t JOIN tmp_rsku_fix.sp_goods s ON s.id = t.id
SET t.rsku = s.rsku
WHERE t.id >= 140000 AND t.id < 160000
  AND COALESCE(TRIM(BOTH '|' FROM t.rsku), '') = ''
  AND COALESCE(TRIM(BOTH '|' FROM s.rsku), '') <> ''
  AND s.rsku NOT LIKE '%测试%' AND s.rsku NOT LIKE '%滚滚%';

UPDATE sp_goods t JOIN tmp_rsku_fix.sp_goods s ON s.id = t.id
SET t.rsku = s.rsku
WHERE t.id >= 160000 AND t.id < 200000
  AND COALESCE(TRIM(BOTH '|' FROM t.rsku), '') = ''
  AND COALESCE(TRIM(BOTH '|' FROM s.rsku), '') <> ''
  AND s.rsku NOT LIKE '%测试%' AND s.rsku NOT LIKE '%滚滚%';

UPDATE sp_goods t JOIN tmp_rsku_fix.sp_goods s ON s.id = t.id
SET t.rsku = s.rsku
WHERE t.id >= 200000 AND t.id < 400000
  AND COALESCE(TRIM(BOTH '|' FROM t.rsku), '') = ''
  AND COALESCE(TRIM(BOTH '|' FROM s.rsku), '') <> ''
  AND s.rsku NOT LIKE '%测试%' AND s.rsku NOT LIKE '%滚滚%';

SELECT 'rollback_rows', COUNT(*) FROM sp_goods_rsku_bak_20261022_173210;
SELECT 'after_total', COUNT(*), SUM(COALESCE(TRIM(BOTH '|' FROM rsku), '') <> '') FROM sp_goods;
