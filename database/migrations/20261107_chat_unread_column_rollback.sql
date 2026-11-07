-- =====================================================================
-- 回滚：20261107_chat_unread_column.sql（删除 unread 列）
-- 执行前备份：/www/wwwroot/backups/new.dzyjzj.com/database/chat_nowservice_before_unread_20261107_*.sql.gz
-- =====================================================================

ALTER TABLE `sp_chat_now_service` DROP COLUMN `unread`;
