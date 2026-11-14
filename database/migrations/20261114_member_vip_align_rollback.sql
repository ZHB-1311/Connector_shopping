-- =====================================================================
-- 回滚:20261114_member_vip_align.sql(会员链路对齐迁移)
-- 用法:mysql nshop_tp8_v2 < 20261114_member_vip_align_rollback.sql
-- 说明:删掉本批新建的三张空表 + 删掉两个 ALTER 加的列;
--       sp_vip_card 的旧列(days/original_price/give_points 等)不在本批范围,不受影响。
-- =====================================================================

DROP TABLE IF EXISTS `sp_vip_goods`;
DROP TABLE IF EXISTS `sp_vip_order`;
DROP TABLE IF EXISTS `sp_vip_save_log`;

ALTER TABLE `sp_vip_card`
  DROP COLUMN `valid_day`,
  DROP COLUMN `free_postage`,
  DROP COLUMN `integral`,
  MODIFY COLUMN `discount` decimal(5,2) DEFAULT '10.00' COMMENT '折扣(如9.50)';

ALTER TABLE `sp_vip_card_user`
  DROP COLUMN `username`,
  DROP COLUMN `order_id`,
  DROP COLUMN `free_postage`,
  DROP COLUMN `discount`,
  DROP COLUMN `integral`;
