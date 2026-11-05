-- 补齐 sp_seckill_activity 缺失的三列（对照 app/install/install.sql:2009/2017/2023）
ALTER TABLE `sp_seckill_activity`
  ADD COLUMN `desc` varchar(255) DEFAULT '' COMMENT '活动描述' AFTER `name`,
  ADD COLUMN `total_buy_num` int(11) DEFAULT '1' COMMENT '累计购买数量' AFTER `seckill_time_id`,
  ADD COLUMN `reason` varchar(255) DEFAULT '' COMMENT '拒绝原因' AFTER `is_show`;
SHOW COLUMNS FROM `sp_seckill_activity`;
