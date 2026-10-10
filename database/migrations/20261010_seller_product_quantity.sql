-- 20261010 sp_seller 新增 Product_quantity，记录关联的商品数量
-- 库: nshop_tp8_v2（服务器 docker 容器 mysql8-new:3307，容器内端口 3306）
-- 位置: name1 之后（product_source 顺延至 72）
-- 口径: sp_goods 中 seller_id = sp_seller.id 且 is_del <> 1（不含回收站）的行数
--       seller_id=0 的未归属商品不计入任何商户
-- 实测: 1198 商户中 793 有商品 / 405 为 0；合计 132310（另 6 条 seller_id=0）
-- 备份: /www/wwwroot/backups/backup_sp_seller_before_product_quantity_20261010_100307.sql.gz
-- 回滚: 见 20261010_seller_product_quantity_rollback.sql

ALTER TABLE sp_seller
  ADD COLUMN Product_quantity INT NOT NULL DEFAULT 0 COMMENT '关联商品数(非回收站)' AFTER name1;

UPDATE sp_seller s
SET s.Product_quantity = (
  SELECT COUNT(*) FROM sp_goods g WHERE g.seller_id = s.id AND g.is_del <> 1
);
