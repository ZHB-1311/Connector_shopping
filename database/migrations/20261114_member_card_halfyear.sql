-- =====================================================================
-- 会员卡新增「半年会员」(2026-11-14)
-- 目标库:nshop_tp8_v2(docker mysql8-new:3307)
-- 内容:半年会员 69 元 / 180 天,权益全关(与 39/季、99/年 口径一致)
-- 注意:必须 --default-character-set=utf8mb4 连接执行(中文卡名防乱码)
-- 回滚:见 20261114_member_card_halfyear_rollback.sql
-- =====================================================================

-- 幂等:同名卡已存在则跳过
INSERT INTO sp_vip_card (title, price, valid_day, free_postage, discount, integral, status, create_time)
SELECT '半年会员', 69.00, 180, 2, 100.00, 1.00, 1, NOW() FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM sp_vip_card WHERE title='半年会员');

-- 校验:标题应为 4 个汉字
SELECT id, title, price, valid_day, free_postage, discount, integral, status, CHAR_LENGTH(title) AS title_len FROM sp_vip_card;
