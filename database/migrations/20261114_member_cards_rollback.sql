-- =====================================================================
-- 回滚:20261114_member_cards.sql(两张会员卡初始数据)
-- 用法:mysql --default-character-set=utf8mb4 nshop_tp8_v2 < 20261114_member_cards_rollback.sql
-- 说明:只删这两张初始卡;若已有用户按这两张卡开卡(sp_vip_card_user 有引用),
--       先处理完会员再回滚,否则卡失效后用户身份不受影响(到期降级逻辑会处理)。
-- =====================================================================

DELETE FROM sp_vip_card WHERE title IN ('季度会员', '年度会员');
SELECT COUNT(*) AS remain FROM sp_vip_card;
