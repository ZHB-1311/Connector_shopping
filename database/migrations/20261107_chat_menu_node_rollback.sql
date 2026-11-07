-- =====================================================================
-- 回滚：客服工作台菜单节点（sp_admin_node id=375，2026-11-07 插入）
-- 执行前备份：/www/wwwroot/backups/new.dzyjzj.com/database/sp_admin_node_before_chatmenu_20261107_100208.sql.gz
-- =====================================================================

DELETE FROM `sp_admin_node` WHERE `path` = '/chat/index' AND `name` = '客服工作台' AND `pid` = 122;
