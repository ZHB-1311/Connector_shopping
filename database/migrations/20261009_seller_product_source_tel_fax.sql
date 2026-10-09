-- 20261009 sp_seller.product_source 第五轮：tel 或 fax 有数据的商户也置 1
-- 库: nshop_tp8_v2（服务器 docker 容器 mysql8-new:3307）
-- tel 非空 311 行 / fax 非空 223 行，任一非空 325 行；其中 262 行已为 1，
-- 本次新增 63 行（累计 420/1198）
-- 回滚: 见 20261009_seller_product_source_rollback.sql（整列 DROP）

UPDATE sp_seller SET product_source = 1
WHERE (tel IS NOT NULL AND TRIM(tel) <> '')
   OR (fax IS NOT NULL AND TRIM(fax) <> '');
