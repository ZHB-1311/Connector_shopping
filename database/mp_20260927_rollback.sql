-- ============================================================
-- 2026-09-27 小程序端补全 回滚脚本
-- 场景：撤销本次新建表与配置写入。仅删本次新建的空表，不影响既有数据。
-- ============================================================

DROP TABLE IF EXISTS `sp_order_original`;
DROP TABLE IF EXISTS `sp_order_pay_log`;
DROP TABLE IF EXISTS `sp_order_status_change`;
DROP TABLE IF EXISTS `sp_order_overdue`;
DROP TABLE IF EXISTS `sp_order_refund`;
DROP TABLE IF EXISTS `sp_order_express`;
DROP TABLE IF EXISTS `sp_order_comment`;
DROP TABLE IF EXISTS `sp_vip_card`;
DROP TABLE IF EXISTS `sp_vip_card_user`;
DROP TABLE IF EXISTS `sp_coupon`;
DROP TABLE IF EXISTS `sp_coupon_goods`;
DROP TABLE IF EXISTS `sp_coupon_receive_log`;
DROP TABLE IF EXISTS `sp_user_balance_recharge`;
DROP TABLE IF EXISTS `sp_user_experience_log`;
DROP TABLE IF EXISTS `sp_user_footprint`;
DROP TABLE IF EXISTS `sp_seller_pre_settle`;
DROP TABLE IF EXISTS `sp_shipping_templates`;
DROP TABLE IF EXISTS `sp_shipping_templates_region`;
DROP TABLE IF EXISTS `sp_seckill_time`;
DROP TABLE IF EXISTS `sp_seckill_activity`;
DROP TABLE IF EXISTS `sp_seckill_activity_goods`;
DROP TABLE IF EXISTS `sp_seckill_order`;

-- 配置回滚：恢复为执行前状态（miniapp_app_id 置空、装修发布态置 null）
UPDATE `sp_sys_setting` SET `value` = '' WHERE `type` = 'miniapp' AND `key` = 'miniapp_app_id';
UPDATE `sp_sys_setting` SET `value` = NULL WHERE `type` = 'diy' AND `key` = 'miniapp_home_diy';
UPDATE `sp_sys_setting` SET `value` = NULL WHERE `type` = 'diy' AND `key` = 'miniapp_home_bg_diy';

-- 删除测试账号（如已创建）
DELETE FROM `sp_user` WHERE `username` = 'mp_test01' AND `phone` = '19911112222';
