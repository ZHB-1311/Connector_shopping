-- 2026-10-26：用爬虫 Excel 的商品编号回填 sp_goods.rsku / rsku_hidden（Product_Source=2/3）
-- 目标库：nshop_tp8_v2（docker mysql8-new，127.0.0.1:3307）
--
-- 数据来源（本机 C:\Users\Administrator\Desktop）：
--   立创 PS=2：scrapy_excel\{连接器,端子,按键开关}子分类\*.xlsx + 轮播图误抓_*.xlsx
--              「型号」↔ sp_goods.sku（去空白、转大写），「商品编号」(C 开头) → rsku
--   华秋 PS=3：excel\scrapy_excel\华秋_*.xlsx，同上，「商品编号」(G 开头) → rsku
--   同一型号多个编号时全部保留（|C1|C2|），按编号数字部分升序
--   rsku_hidden 写成与 rsku 相同（沿用 2026-10-23 口径：编号仅用于站内搜索，前台「替换型号」不展示）
--   生成映射的脚本：database/etl/rsku_from_excel_20261026.py
--
-- 实测结果：
--   立创 PS=2：122,831 行，命中 46,881（38.2%），写编号 47,291 个（353 个型号多编号）
--   华秋 PS=3：4,482 行，命中 4,482（100%），写编号 4,510 个（27 个型号多编号）
--   未命中（立创 75,950 行）rsku 清空：这些行的历史值全是同一串脏值 |C141880|123|456|789|
--   搜索校验：/api/webCate/search?keywords=C55247624 → goods_id 20594；G3575715 → 96945
--   详情校验：/api/goods/detail?id=20594 的 rskus=[]（已隐藏）、rsku_list=[{model:C55247624,hidden:true}]
--   search_norm 是 STORED GENERATED 列（name/sku/rsku/osku/pin），rsku 更新后自动重建索引，无需重算
--
-- 执行前的备份（/www/wwwroot/backups/new.dzyjzj.com/database/）：
--   sp_goods_rsku_before_excel_20261026_095843.sql.gz      备份表 sp_goods_rsku_bak_20261026 的 dump（127,313 行）
--   sp_goods_rsku_excel_20261026_095843.rollback.sql.gz    行级回滚（127,313 条 UPDATE ... WHERE id=...）
-- 回滚：zcat 回滚文件 | docker exec -i mysql8-new mysql -uroot -p*** nshop_tp8_v2
--       之后清 runtime/cache/* 并重写 cache('wcate_ver')；备份表 sp_goods_rsku_bak_20261026 保留在库内备查。
--
-- 执行方式（分 2 万 id 一段、单段事务，共 127,313 行）：
--   START TRANSACTION;
--   UPDATE sp_goods g JOIN sp_rsku_map_20261026 m ON m.id = g.id
--     SET g.rsku = m.new_rsku, g.rsku_hidden = m.new_hidden
--     WHERE g.Product_Source IN (2, 3) AND g.id >= :a AND g.id < :b;
--   COMMIT;
-- 映射临时表 sp_rsku_map_20261026 用完已删。

-- 备份受影响行的原值（执行前已跑）
DROP TABLE IF EXISTS sp_goods_rsku_bak_20261026;
CREATE TABLE sp_goods_rsku_bak_20261026 (
  id INT NOT NULL PRIMARY KEY,
  rsku TEXT NOT NULL,
  rsku_hidden TEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT INTO sp_goods_rsku_bak_20261026 (id, rsku, rsku_hidden)
SELECT id, rsku, rsku_hidden FROM sp_goods WHERE Product_Source IN (2, 3);
