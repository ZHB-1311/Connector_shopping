-- 回滚 20261009 sp_seller.product_source
-- 库: nshop_tp8_v2（docker mysql8-new:3307）
ALTER TABLE sp_seller DROP COLUMN product_source;
