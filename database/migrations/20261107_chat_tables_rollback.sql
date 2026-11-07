-- =====================================================================
-- 回滚：20261107_chat_tables.sql（客服聊天 7 张新建表）
-- 用法：mysql nshop_tp8_v2 < 20261107_chat_tables_rollback.sql
-- 注意：会删掉这些表里的全部数据（本批为新建表，若已有聊天数据请先确认）
-- =====================================================================

DROP TABLE IF EXISTS `sp_chat_word_cate`;
DROP TABLE IF EXISTS `sp_chat_word`;
DROP TABLE IF EXISTS `sp_chat_service_log`;
DROP TABLE IF EXISTS `sp_chat_now_service`;
DROP TABLE IF EXISTS `sp_chat_log`;
DROP TABLE IF EXISTS `sp_chat_distribution`;
DROP TABLE IF EXISTS `sp_chat_customer`;
