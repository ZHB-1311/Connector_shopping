-- ============================================================
-- 006_drop_merged：删除已合并的商品附属表（19 表 → 10 表）
--
-- 前置：004_consolidate.sql（加列）+ etl/consolidate.php（灌数据）+ 005_attr_tpl.sql
--       且新代码已上线并验证通过。
--
-- 数据去向：
--   sp_goods_content         → sp_goods.content
--   sp_goods_media           → sp_goods.media
--   sp_goods_alias           → sp_goods.aliases
--   sp_goods_rule_extend     → sp_goods.skus
--   sp_goods_sku             → sp_goods.skus
--   sp_goods_attr            → sp_goods.attrs
--   sp_goods_ensure_relation → sp_goods.ensure_ids
--   sp_goods_attr_tpl        → sp_sys_setting(key='goods_attr_tpl')
--   sp_goods_rule            → 直接废弃（795 行全为空壳：item0~item14 / rule / rules 均为空）
--
-- 保留（非「商品附属数据」）：
--   sp_goods_cate / sp_goods_cate_relation / sp_goods_brands / sp_goods_ensure
--   sp_goods_rule_tpl / sp_goods_rule_items / sp_goods_rule_values / sp_goods_rule_value
--   sp_goods_card（卡密库存，订单发货时核销，非商品信息）
--
-- 回滚：见 /www/wwwroot/backups/goodsdomain_before_consolidate.sql
-- ============================================================

USE `nshop_tp8_v2`;

DROP TABLE IF EXISTS `sp_goods_media`;
DROP TABLE IF EXISTS `sp_goods_alias`;
DROP TABLE IF EXISTS `sp_goods_sku`;
DROP TABLE IF EXISTS `sp_goods_rule`;
DROP TABLE IF EXISTS `sp_goods_rule_extend`;
DROP TABLE IF EXISTS `sp_goods_attr`;
DROP TABLE IF EXISTS `sp_goods_attr_tpl`;
DROP TABLE IF EXISTS `sp_goods_content`;
DROP TABLE IF EXISTS `sp_goods_ensure_relation`;

INSERT INTO `schema_migrations` (`version`, `note`) VALUES
  ('006_drop_merged', '删除已并入 sp_goods / sp_sys_setting 的 9 张表（商品域 19 → 10）')
ON DUPLICATE KEY UPDATE `note` = VALUES(`note`);
