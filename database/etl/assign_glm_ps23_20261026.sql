-- 2026-10-26：sp_goods 中 Product_Source IN (2,3) 的 glm（盖楼码）按 id 升序赋 1..N
-- 目标库：nshop_tp8_v2（docker mysql8-new，127.0.0.1:3307）
-- 背景：这 127,313 行的 glm 原本全为空串，而 Poster 页「叠层」按 glm 分组（CateService::getProductList type=1），
--       空值会把所有商品并成一行；赋唯一编号后每个商品独立成层。
--
-- 执行前的备份（均在 /www/wwwroot/backups/new.dzyjzj.com/database/）：
--   sp_goods_glm_before_assign_20261026_094933.sql.gz     备份表 sp_goods_glm_bak_20261026 的 dump（127,313 行，glm 均为空）
--   sp_goods_glm_assign_20261026_094933.rollback.sql.gz   行级回滚：每行 UPDATE sp_goods SET glm='' WHERE id=...
-- 回滚方式：zcat 回滚文件 | docker exec -i mysql8-new mysql -uroot -p*** nshop_tp8_v2
-- 备份表 sp_goods_glm_bak_20261026 保留在库内备查。

-- 1) 备份受影响行的原值（执行前已跑）
DROP TABLE IF EXISTS sp_goods_glm_bak_20261026;
CREATE TABLE sp_goods_glm_bak_20261026 (
  id INT NOT NULL PRIMARY KEY,
  glm VARCHAR(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT INTO sp_goods_glm_bak_20261026 (id, glm)
SELECT id, glm FROM sp_goods WHERE Product_Source IN (2, 3);

-- 2) 生成 id -> 新编号映射（按 id 升序 1..N）
DROP TABLE IF EXISTS sp_glm_map_20261026;
CREATE TABLE sp_glm_map_20261026 (
  id INT NOT NULL PRIMARY KEY,
  new_glm VARCHAR(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT INTO sp_glm_map_20261026 (id, new_glm)
SELECT id, CAST(ROW_NUMBER() OVER (ORDER BY id) AS CHAR)
FROM sp_goods
WHERE Product_Source IN (2, 3);

-- 3) 分批更新（每 2 万 id 一段，单段事务；共 20 段，合计 127,313 行）
--    实际执行脚本见本次操作记录；等价写法：
--    START TRANSACTION;
--    UPDATE sp_goods g JOIN sp_glm_map_20261026 m ON m.id = g.id
--      SET g.glm = m.new_glm
--      WHERE g.Product_Source IN (2, 3) AND g.id >= :a AND g.id < :b;
--    COMMIT;

-- 4) 校验（实测结果）
--    不一致行 0；PS=2/3 共 127,313 行，空值 0，distinct 127,313，min=1，max=127313；
--    PS=1（4,770 行）与 Product_Source IS NULL（1 行）的 glm/sku 校验和与执行前一致；
--    其它来源无数字型 glm，无编号冲突。

-- 5) 收尾：映射表用完即删；备份表保留
DROP TABLE IF EXISTS sp_glm_map_20261026;
