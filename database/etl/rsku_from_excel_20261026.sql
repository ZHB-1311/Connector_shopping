-- 2026-10-26：用爬虫 Excel 的商品编号回填 sp_goods.rsku / rsku_hidden（Product_Source=2/3）
-- 目标库：nshop_tp8_v2（docker mysql8-new，127.0.0.1:3307）
--
-- 数据来源（本机 C:\Users\Administrator\Desktop，详见 database/etl/rsku_from_excel_20261026.py）：
--   立创 PS=2（只收 C 开头编号）：
--     scrapy_excel\{连接器,端子,按键开关}子分类\*.xlsx + 轮播图误抓_*.xlsx（按子分类，每类截断约 1500 行）
--     excel\连接器_品牌\**\*.xlsx（按品牌导出，807 个文件，覆盖面远大于按子分类抓取）
--     excel\立创商品数据_category_*.xlsx
--   华秋 PS=3（只收 G 开头编号）：
--     excel\scrapy_excel\华秋_*.xlsx
--     excel\华秋商品数据_category_*.xlsx
--   匹配：sp_goods.sku ↔ Excel「型号」（去空白、转大写）；同型号多编号全部保留，按编号数字升序拼 |a|b|
--   rsku_hidden 与 rsku 相同（沿用 2026-10-23 口径：编号只用于站内搜索，前台「替换型号」不展示）
--
-- 两次执行：
--   第一轮（仅 scrapy_excel 子分类文件）：立创命中 46,881/122,831（38.2%），华秋 4,482/4,482
--   第二轮（补入 连接器_品牌 等）：立创 121,208/122,831（98.68%），华秋 4,482/4,482（100%）
--     → 第二轮变更 74,763 行：补空 74,327、新增多编号 436、零丢失；1,623 个立创商品型号在 Excel 中不存在
--       （多为定制线束，如 HX GH1.25-2P ST 200mm 28AWG）
--   校验：与映射表不一致 0 行；PS=1（4,770 行）rsku 校验和两轮前后一致；search_norm 为 STORED GENERATED
--         列（含 rsku），更新后自动重建；/api/webCate/search?keywords=C5893175 → 109104、C309253 → 20642
--
-- 备份（/www/wwwroot/backups/new.dzyjzj.com/database/）：
--   第一轮：sp_goods_rsku_before_excel_20261026_095843.sql.gz
--           sp_goods_rsku_excel_20261026_095843.rollback.sql.gz（127,313 条行级回滚）
--   第二轮：sp_goods_rsku_before_excel2_20261026_101544.sql.gz
--           sp_goods_rsku_excel2_20261026_101544.rollback.sql.gz（127,313 条行级回滚，回到第一轮结果）
--   库内备份表：sp_goods_rsku_bak_20261026（第一轮前）、sp_goods_rsku_bak_20261026b（第二轮前）
-- 回滚：zcat 对应 rollback 文件 | docker exec -i mysql8-new mysql -uroot -p*** nshop_tp8_v2
--       之后清 runtime/cache/* 并重写 cache('wcate_ver')。
--
-- 执行方式（分 2 万 id 一段、单段事务）：
--   START TRANSACTION;
--   UPDATE sp_goods g JOIN sp_rsku_map_20261026b m ON m.id = g.id
--     SET g.rsku = m.new_rsku, g.rsku_hidden = m.new_hidden
--     WHERE g.Product_Source IN (2, 3) AND g.id >= :a AND g.id < :b;
--   COMMIT;
-- 映射临时表（sp_rsku_map_20261026 / sp_rsku_map_20261026b）用完已删。

-- 备份受影响行的原值（执行前已跑，表名后缀区分两轮）
DROP TABLE IF EXISTS sp_goods_rsku_bak_20261026b;
CREATE TABLE sp_goods_rsku_bak_20261026b (
  id INT NOT NULL PRIMARY KEY,
  rsku TEXT NOT NULL,
  rsku_hidden TEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT INTO sp_goods_rsku_bak_20261026b (id, rsku, rsku_hidden)
SELECT id, rsku, rsku_hidden FROM sp_goods WHERE Product_Source IN (2, 3);

-- ===== 第三轮（2026-10-26 11:00）：立创官网按型号补齐剩余 1,623 个 =====
-- Excel 里查不到的型号，用用户提供的立创登录 Cookie，在浏览器里打开搜索结果页
--   https://so.szlcsc.com/global.html?k=<型号>
-- 解析页面内嵌的 productCode/productModel 对，取与 sp_goods.sku（去空白、大写）完全一致的 C 编号。
-- 注意：
--   1) 立创有 WAF：直连 curl 返回 203 JS 挑战；页面内 fetch 每次文档加载后约有 20-30 次额度，
--      超限后需重新加载文档（本次用隐藏 iframe 逐个加载，每页自带数据，不走额外请求）。
--   2) 联想接口 https://tip.szlcsc.com/search/searchTip 只返回型号、不含编号，不能用作数据源。
--   3) 只做精确型号匹配，不做模糊匹配。
-- 结果：查询 1,623 个，查到 1,621 个（16 个型号有 2 个编号），仍为空 2 个：
--   302365  sku=DB127V-5.0-3P-BU-S（立创只有 DB127R-…，疑似料号录错，未强行匹配）
--   303254  sku=水印测试-SKU（测试商品）
-- 映射存档：database/etl/rsku_lcsc_api_20261026.tsv（id / rsku / rsku_hidden）
-- 备份（/www/wwwroot/backups/new.dzyjzj.com/database/）：
--   sp_goods_rsku_before_lcscfill_20261026_105327.sql.gz      备份表 sp_goods_rsku_bak_20261026c（1,623 行，原值全空）
--   sp_goods_rsku_lcscfill_20261026_105327.rollback.sql.gz    行级回滚（1,623 条）
-- 更新时加了 AND g.rsku='' 保护，只填空值行，实际影响 1,621 行。
-- 最终覆盖：立创 122,829 / 122,831（99.998%）、华秋 4,482 / 4,482（100%）。
