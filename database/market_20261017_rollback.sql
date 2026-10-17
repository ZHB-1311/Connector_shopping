-- ---------------------------------------------------------------------------
-- 二手市场数据库回滚（对应 market_20261017.sql）
-- 注意：执行前先备份 sp_purchase 全表（MyISAM，可 mysqldump）。
-- ---------------------------------------------------------------------------
DROP TABLE IF EXISTS `sp_clearance`;
DROP TABLE IF EXISTS `sp_purchase_log`;
DROP TABLE IF EXISTS `sp_purchase_contact`;

DELETE FROM `sp_admin_node` WHERE `auth` IN ('purchase/index','clearance/index','clearance/save','clearance/toggle','clearance/delete','purchase/recycle') AND `pid`=293;

DELETE FROM `sp_sys_setting` WHERE `type`='purchase_card' AND `key`='purchase_card_fields';

ALTER TABLE `sp_purchase`
  DROP KEY `idx_public`,
  DROP KEY `idx_uid_status`,
  DROP KEY `idx_filter`,
  DROP KEY `idx_budget`,
  DROP COLUMN `product_name`,
  DROP COLUMN `brand`,
  DROP COLUMN `model`,
  DROP COLUMN `condition_require`,
  DROP COLUMN `qty`,
  DROP COLUMN `budget_min`,
  DROP COLUMN `budget_max`,
  DROP COLUMN `content`,
  DROP COLUMN `prev_status`,
  DROP COLUMN `closed_time`,
  DROP COLUMN `recycle_time`;
