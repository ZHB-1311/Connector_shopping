-- ============================================================
-- 007_uninstall_plugins：彻底卸载未使用的砍价(bargain)/拼团(groupon)插件
--
-- 背景：两插件全部业务表均为 0 行，从未使用；相关 PHP 代码与 addons 目录已删除。
--       本文件负责清理数据库侧残留：后台/商户菜单节点、插件登记行，
--       以及指向已删除命令的定时任务。
--
-- 注意：
--   1) 本文件【不 DROP 任何数据表】。8 张 bargain_*/groupon_* 表由人工统一删除。
--   2) 库名沿用同目录历史迁移的约定 nshop_tp8_v2；若目标库不同
--      （本机 .env=DATABASE=nshop_tp8、本机 MySQL 实际库=nshop），
--      执行前请先修正下方 USE。
--   3) 菜单节点按 name/path/auth/component/type 模糊匹配，不依赖固定 id，
--      因此子节点（审核/编辑/删除等）也会被一并命中。
--   4) 本机 nshop 库实测命中数量（执行前请先跑下方 SELECT 复核）：
--        sp_admin_node  : 13 条（拼团 6：202,203,204,205,207,208；砍价 7：225~231）
--        sp_seller_node : 14 条（拼团 7：202~208；砍价 7：225~231）
--        sp_plugins     : 2 条（bargain / groupon）
--        sp_plugins 安全扫描垃圾行：2 条（audit_3voo6k / codexpoc%）
--        crontab_task   : 1 条（id=5, php think grouponOverTime）
-- ============================================================

USE `nshop_tp8_v2`;

-- ------------------------------------------------------------
-- 执行前复核（只读，可先单独运行，确认命中数量与预期一致）
-- ------------------------------------------------------------
-- SELECT COUNT(*) FROM `sp_admin_node`
--   WHERE `name` LIKE '%砍价%' OR `name` LIKE '%拼团%'
--      OR `path` LIKE '%bargain%' OR `path` LIKE '%groupon%'
--      OR `auth` LIKE '%bargain%' OR `auth` LIKE '%groupon%'
--      OR `component` LIKE '%bargain%' OR `component` LIKE '%groupon%'
--      OR `type` IN ('bargain','groupon');   -- 预期 13
--
-- SELECT COUNT(*) FROM `sp_seller_node`
--   WHERE `name` LIKE '%砍价%' OR `name` LIKE '%拼团%'
--      OR `path` LIKE '%bargain%' OR `path` LIKE '%groupon%'
--      OR `auth` LIKE '%bargain%' OR `auth` LIKE '%groupon%'
--      OR `component` LIKE '%bargain%' OR `component` LIKE '%groupon%'
--      OR `type` IN ('bargain','groupon');   -- 预期 14
--
-- SELECT `name` FROM `sp_plugins`
--   WHERE `name` IN ('bargain','groupon')
--      OR `name` = 'audit_3voo6k' OR `name` LIKE 'codexpoc%';  -- 预期 4
--
-- SELECT * FROM `crontab_task` WHERE `shell` LIKE '%grouponOverTime%';  -- 预期 1

-- ------------------------------------------------------------
-- 1) 删除后台菜单节点（实测 13 条：拼团 6 + 砍价 7）
-- ------------------------------------------------------------
DELETE FROM `sp_admin_node`
WHERE `name` LIKE '%砍价%' OR `name` LIKE '%拼团%'
   OR `path` LIKE '%bargain%' OR `path` LIKE '%groupon%'
   OR `auth` LIKE '%bargain%' OR `auth` LIKE '%groupon%'
   OR `component` LIKE '%bargain%' OR `component` LIKE '%groupon%'
   OR `type` IN ('bargain','groupon');

-- ------------------------------------------------------------
-- 2) 删除商户菜单节点（实测 14 条：拼团 7 + 砍价 7）
-- ------------------------------------------------------------
DELETE FROM `sp_seller_node`
WHERE `name` LIKE '%砍价%' OR `name` LIKE '%拼团%'
   OR `path` LIKE '%bargain%' OR `path` LIKE '%groupon%'
   OR `auth` LIKE '%bargain%' OR `auth` LIKE '%groupon%'
   OR `component` LIKE '%bargain%' OR `component` LIKE '%groupon%'
   OR `type` IN ('bargain','groupon');

-- ------------------------------------------------------------
-- 3) 删除插件登记行（实测 2 条：bargain / groupon）
-- ------------------------------------------------------------
DELETE FROM `sp_plugins` WHERE `name` IN ('bargain','groupon');

-- ------------------------------------------------------------
-- 4) 删除插件表里的安全扫描垃圾行（实测 2 条，描述含 SQL 注入 payload）
--    audit_3voo6k / codexpoc17800387431595
-- ------------------------------------------------------------
DELETE FROM `sp_plugins`
WHERE `name` = 'audit_3voo6k' OR `name` LIKE 'codexpoc%';

-- ------------------------------------------------------------
-- 5) 删除指向已删除命令的定时任务（实测 1 条：id=5 grouponOverTime）
--    crontab_task 由 Fairy\HttpCrontab 管理，表名无 sp_ 前缀。
-- ------------------------------------------------------------
DELETE FROM `crontab_task` WHERE `shell` LIKE '%grouponOverTime%';

-- ------------------------------------------------------------
-- 6) 登记迁移版本
-- ------------------------------------------------------------
INSERT INTO `schema_migrations` (`version`, `note`) VALUES
  ('007_uninstall_plugins', '卸载砍价/拼团插件：清 sp_admin_node 13 + sp_seller_node 14 菜单节点、sp_plugins 4 行、grouponOverTime 定时任务 1 条')
ON DUPLICATE KEY UPDATE `note` = VALUES(`note`);
