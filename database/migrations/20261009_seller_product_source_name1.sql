-- 20261009 sp_seller.product_source 第六轮：name1 有数据的商户也置 1
-- 库: nshop_tp8_v2（服务器 docker 容器 mysql8-new:3307）
-- name1 非空 178 行，其中 170 行已为 1，本次新增 8 行（累计 428/1198）
-- 回滚: 见 20261009_seller_product_source_rollback.sql（整列 DROP）

UPDATE sp_seller SET product_source = 1
WHERE name1 IS NOT NULL AND TRIM(name1) <> '';
