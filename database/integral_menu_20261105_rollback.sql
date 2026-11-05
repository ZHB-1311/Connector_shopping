-- 回滚：撤销 2026-11-05 补齐的积分商城后台菜单节点
-- 对应修复脚本：database/integral_menu_20261105_fix.sql
-- 逐行显式 id 删除，不使用范围条件，避免误伤其它菜单节点
SET NAMES utf8mb4;
START TRANSACTION;
DELETE FROM sp_admin_node WHERE id = 192;
DELETE FROM sp_admin_node WHERE id = 193;
DELETE FROM sp_admin_node WHERE id = 194;
DELETE FROM sp_admin_node WHERE id = 198;
COMMIT;
-- 兜底：整表备份 /www/wwwroot/backups/new.dzyjzj.com/database/admin_node_before_integral_menu_20261105.sql.gz（238 行）
