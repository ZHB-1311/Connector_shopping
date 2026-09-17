-- ============================================================
-- 008_drop_dead_tables：删除确认死亡的 11 张表（152 → 141）
--
-- 判定依据：代码全局扫描 0 活引用 + 表 0 行（或仅剩无用残留）。
--
-- A) 完全无引用的死表（3 张）
--    sp_analysis_supplier     0 行，app/addons/extend 中 0 引用
--    sp_procurement_analysis  0 行，0 引用（Supply.php 里的 performProcurementAnalysis 只是方法名）
--    sp_price_history         0 行，0 引用
--
-- B) 已卸载插件 bargain（砍价）的 4 张表
--    sp_bargain_activity / sp_bargain_activity_goods / sp_bargain_order / sp_bargain_order_detail
--
-- C) 已卸载插件 groupon（拼团）的 4 张表
--    sp_groupon_activity / sp_groupon_activity_goods / sp_groupon_order / sp_groupon_order_detail
--
-- ⚠️ 明确保留（曾误判为死表，实为活表）：
--    crontab_task / crontab_task_lock —— composer 包 cshaptx4869/http-crontab 的调度表，
--    由 app/command/Crontab.php 的 Workerman 守护进程读取执行。
--
-- 回滚：/www/wwwroot/backups/nshop_tp8_20260917.sql.gz（含这 11 张表的原始数据）
-- ============================================================

USE `nshop_tp8_v2`;

DROP TABLE IF EXISTS `sp_analysis_supplier`;
DROP TABLE IF EXISTS `sp_procurement_analysis`;
DROP TABLE IF EXISTS `sp_price_history`;

DROP TABLE IF EXISTS `sp_bargain_activity`;
DROP TABLE IF EXISTS `sp_bargain_activity_goods`;
DROP TABLE IF EXISTS `sp_bargain_order`;
DROP TABLE IF EXISTS `sp_bargain_order_detail`;

DROP TABLE IF EXISTS `sp_groupon_activity`;
DROP TABLE IF EXISTS `sp_groupon_activity_goods`;
DROP TABLE IF EXISTS `sp_groupon_order`;
DROP TABLE IF EXISTS `sp_groupon_order_detail`;

INSERT INTO `schema_migrations` (`version`, `note`) VALUES
  ('008_drop_dead_tables', '删除死表 3 张 + 已卸载插件表 8 张（bargain/groupon），152 → 141')
ON DUPLICATE KEY UPDATE `note` = VALUES(`note`);
