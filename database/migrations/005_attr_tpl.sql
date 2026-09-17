-- ============================================================
-- 005_attr_tpl：商品属性模板从独立表迁入通用配置表
--
-- sp_goods_attr_tpl 是「配置目录」而非商品数据（仅 2 行），供后台/商户在
-- 编辑商品属性时选择模板。为减少表数量，改存到 sp_sys_setting：
--   type='goods', key='goods_attr_tpl', value=JSON 数组
-- 应用侧读写见 app/service/GoodsAttrTplService.php
-- ============================================================

USE `nshop_tp8_v2`;

INSERT INTO `sp_sys_setting` (`type`, `text`, `key`, `value`)
SELECT 'goods',
       '商品属性模板',
       'goods_attr_tpl',
       CONCAT('[', GROUP_CONCAT(
           JSON_OBJECT(
               'id',    `id`,
               'name',  `name`,
               'value', CAST(`value` AS JSON),
               'cid',   `cid`,
               'sort',  `sort`
           ) ORDER BY `id` SEPARATOR ','
       ), ']')
FROM `sp_goods_attr_tpl`
ON DUPLICATE KEY UPDATE `value` = VALUES(`value`);

INSERT INTO `schema_migrations` (`version`, `note`) VALUES
  ('005_attr_tpl', 'sp_goods_attr_tpl 2 行迁入 sp_sys_setting(key=goods_attr_tpl)')
ON DUPLICATE KEY UPDATE `note` = VALUES(`note`);
