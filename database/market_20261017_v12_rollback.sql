-- ---------------------------------------------------------------------------
-- 电子元件交易模块 V1.2.1 回滚
-- 注意：会丢弃 sp_market_* 新表全部数据（收藏/屏蔽/处罚/日志/联系方式）。
-- 执行前如需保留数据请自行 mysqldump。
-- ---------------------------------------------------------------------------

SET NAMES utf8mb4;

DROP TABLE IF EXISTS `sp_market_log`;
DROP TABLE IF EXISTS `sp_market_penalty`;
DROP TABLE IF EXISTS `sp_market_block`;
DROP TABLE IF EXISTS `sp_market_favorite`;
DROP TABLE IF EXISTS `sp_market_contact`;

ALTER TABLE `sp_goods_cate`
  DROP COLUMN `market_pic_required`,
  DROP COLUMN `market_enabled`;

ALTER TABLE `sp_purchase`
  DROP KEY `idx_views`,
  DROP COLUMN `off_reason`,
  DROP COLUMN `off_by`,
  DROP COLUMN `off_time`,
  DROP COLUMN `collect_count`,
  DROP COLUMN `views`,
  DROP COLUMN `tech_files`,
  DROP COLUMN `unit`;

ALTER TABLE `sp_supply`
  DROP KEY `idx_sku`,
  DROP KEY `idx_views`,
  DROP KEY `idx_uid_status`,
  DROP KEY `idx_market`,
  DROP COLUMN `off_reason`,
  DROP COLUMN `off_by`,
  DROP COLUMN `off_time`,
  DROP COLUMN `sold_time`,
  DROP COLUMN `collect_count`,
  DROP COLUMN `views`,
  DROP COLUMN `ref_goods_id`,
  DROP COLUMN `tech_files`,
  DROP COLUMN `min_qty`,
  DROP COLUMN `partial_trade`,
  DROP COLUMN `price_unit`,
  DROP COLUMN `quote_type`;

DELETE FROM `sp_admin_node` WHERE `pid` = 293
  AND `auth` IN ('market/content','market/penalty','market/log','market/edit','market/off','market/mark','market/penaltySave');
