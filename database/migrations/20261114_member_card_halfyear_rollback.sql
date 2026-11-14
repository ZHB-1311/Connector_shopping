-- =====================================================================
-- 回滚:20261114_member_card_halfyear.sql(半年会员卡)
-- 用法:mysql --default-character-set=utf8mb4 nshop_tp8_v2 < 20261114_member_card_halfyear_rollback.sql
-- =====================================================================

DELETE FROM sp_vip_card WHERE title='半年会员';
SELECT COUNT(*) AS remain FROM sp_vip_card;
