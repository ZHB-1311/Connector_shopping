-- 补齐 sp_seckill_activity_goods 缺失的 seller_id（对照 app/install/install.sql:2038）
ALTER TABLE `sp_seckill_activity_goods`
  ADD COLUMN `seller_id` int(11) DEFAULT '0' COMMENT '所属商户的id' AFTER `id`;
SHOW COLUMNS FROM `sp_seckill_activity_goods`;
