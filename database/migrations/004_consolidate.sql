-- ============================================================
-- 004_consolidate：商品域合并（19 表 → 9 表）
--
-- 原则：把「纯属该商品的附属数据」并入主表 sp_goods，作为 TEXT/JSON 列；
--       共享目录（分类/品牌/保障）与 M:N 筛选表（分类关联、规格值）保持独立。
--
-- 合并进 sp_goods 的 6 张：
--   sp_goods_content          → content    (MEDIUMTEXT，1:1)
--   sp_goods_media            → media      (JSON 数组)
--   sp_goods_alias            → aliases    (JSON 字符串数组，多值索引)
--   sp_goods_rule_extend      → skus       (JSON 数组；源表 0 行)
--   sp_goods_sku              → skus       (同上，建库时新建的空表)
--   sp_goods_attr             → attrs      (JSON 数组)
--   sp_goods_ensure_relation  → ensure_ids (JSON 整数数组，多值索引)
--
-- 直接删除的 2 张（数据为空壳/无引用商品）：
--   sp_goods_rule    795 行，item0~item14 / rule / rules 全部为空，纯壳
--   sp_goods_card    0 行，且 sp_goods.type 全为 1（不存在虚拟卡密商品）
--
-- 迁移到 sp_sys_setting 的 1 张：
--   sp_goods_attr_tpl  2 行，是后台「属性模板」配置，非商品信息
--
-- 执行顺序：先本文件（加列）→ etl/consolidate.php（灌数据）→ 验证 → 006_drop.sql
-- ============================================================

USE `nshop_tp8_v2`;

ALTER TABLE `sp_goods`
  ADD COLUMN `content`    MEDIUMTEXT NULL COMMENT '图文详情（合并自 sp_goods_content）',
  ADD COLUMN `media`      JSON NULL COMMENT '媒体文件（合并自 sp_goods_media）',
  ADD COLUMN `aliases`    JSON NULL COMMENT '替代型号（合并自 sp_goods_alias）',
  ADD COLUMN `skus`       JSON NULL COMMENT '多规格SKU（合并自 sp_goods_rule_extend）',
  ADD COLUMN `attrs`      JSON NULL COMMENT '商品属性（合并自 sp_goods_attr）',
  ADD COLUMN `ensure_ids` JSON NULL COMMENT '保障ID（合并自 sp_goods_ensure_relation）';

-- 多值索引：JSON 数组的成员查询可走索引（MySQL 8.0.17+）
-- 别名检索：WHERE 'SIM7200-6-0-18-00-A' MEMBER OF (aliases)
ALTER TABLE `sp_goods`
  ADD INDEX `mvi_aliases` ((CAST(`aliases`->'$[*]' AS CHAR(255) ARRAY)));

-- 保障反查：WHERE 3 MEMBER OF (ensure_ids)
ALTER TABLE `sp_goods`
  ADD INDEX `mvi_ensure_ids` ((CAST(`ensure_ids`->'$[*]' AS UNSIGNED ARRAY)));

-- 注：media 不做多值索引。多值索引对每行索引值总长有 3072 字节硬上限，
-- 一个商品的文件数一多就超限（实测报 3906）。详情页是读整行 JSON，
-- 不需要按文件路径反查，故不建。

INSERT INTO `schema_migrations` (`version`, `note`) VALUES
  ('004_consolidate', 'sp_goods 增 content/media/aliases/skus/attrs/ensure_ids 列 + 多值索引')
ON DUPLICATE KEY UPDATE `note` = VALUES(`note`);
