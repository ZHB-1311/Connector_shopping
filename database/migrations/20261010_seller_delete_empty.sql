-- 20261010 sp_seller 删除「无商品且非 Excel 来源」的空商户
-- 库: nshop_tp8_v2（服务器 docker 容器 mysql8-new:3307，容器内端口 3306）
-- 条件: product_source IS NULL 且 Product_quantity = 0
-- 命中: 375 行（删除前 1198 → 删除后 823）
-- 说明: 同时命中统计（删除前）—— sp_seller_user 289、sp_com_images 35、sp_article 4、
--       sp_census_goods 4、sp_shipping_templates 1、sp_user 1、sp_user_pv 1。
--       本次仅删除 sp_seller 行，其余关联表未动（如需连带清理另行确认）。
-- 备份: /www/wwwroot/backups/backup_sp_seller_before_delete_empty_20261010_1015.sql.gz
-- 回滚: /www/wwwroot/backups/rollback_insert_sp_seller_delete_empty_20261010_1015.sql
--       （仅含被删 375 行的 INSERT，导入即可恢复）

DELETE FROM sp_seller
WHERE product_source IS NULL AND Product_quantity = 0;
