-- 20261009 sp_seller.product_source 第四轮：email 有数据的商户也置 1
-- 库: nshop_tp8_v2（服务器 docker 容器 mysql8-new:3307）
-- email 非空 242 行，其中 167 行已为 1，本次新增 75 行（累计 357/1198）
-- 回滚: 见 20261009_seller_product_source_rollback.sql（整列 DROP）

UPDATE sp_seller SET product_source = 1
WHERE email IS NOT NULL AND TRIM(email) <> '';
