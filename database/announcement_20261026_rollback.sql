-- ============================================================
-- 商城公告模块回滚（2026-10-26）
-- 删除后台菜单节点与公告表；公告数据先按需导出备份
-- ============================================================

DELETE FROM `sp_admin_node` WHERE `component` = 'announcement/index';

DROP TABLE IF EXISTS `sp_announcement`;
