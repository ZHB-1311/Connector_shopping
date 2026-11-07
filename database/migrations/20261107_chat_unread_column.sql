-- =====================================================================
-- 客服工作台未读角标：sp_chat_now_service 增加 unread 列（2026-11-07）
-- 用途：访客每发一条消息 +1（ChatServer C2S），工作台点开会话清零
-- 回滚：database/migrations/20261107_chat_unread_column_rollback.sql
-- =====================================================================

ALTER TABLE `sp_chat_now_service`
  ADD COLUMN `unread` int(11) NOT NULL DEFAULT 0 COMMENT '客服侧未读数(访客新消息)' AFTER `service_log_id`;
