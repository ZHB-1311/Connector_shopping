-- =====================================================================
-- 回滚:20261114_member_card_coupons.sql(开卡送券包)
-- 用法:mysql --default-character-set=utf8mb4 nshop_tp8_v2 < 20261114_member_card_coupons_rollback.sql
-- 说明:清空三张卡的券包配置、删除三张示例券(若已有人领过券则 receive_log 留存,
--       不删记录只删券主档;若需彻底清理再手动处理 sp_coupon_receive_log)。
-- =====================================================================

UPDATE sp_vip_card SET give_coupon_ids = '' WHERE title IN ('季度会员', '半年会员', '年度会员');
DELETE FROM sp_coupon WHERE name IN ('5元无门槛会员券', '满99减10会员券', '满199减20会员券');
SELECT id, title, give_coupon_ids FROM sp_vip_card ORDER BY id;
SELECT COUNT(*) AS coupon_remain FROM sp_coupon;
