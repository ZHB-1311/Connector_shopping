-- 回滚 20261010 sp_seller.Product_quantity
-- 库: nshop_tp8_v2（docker mysql8-new:3307）
ALTER TABLE sp_seller DROP COLUMN Product_quantity;
