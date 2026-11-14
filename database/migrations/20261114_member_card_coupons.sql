-- =====================================================================
-- 会员开卡送券包(2026-11-14)
-- 目标库:nshop_tp8_v2(docker mysql8-new:3307)
-- 内容:
--   1) sp_vip_card 加 give_coupon_ids 列(开卡赠送的优惠券 id,逗号分隔)
--   2) 插 3 张示例平台券(coupon_type=1 平台券 / 不限量 / 领取后 30 天有效 / 全场通用):
--      5 元无门槛、满 99 减 10、满 199 减 20
--   3) 用会话变量把券 id 绑到三张卡:季卡=券1;半年卡=券1+2;年卡=券1+2+3
-- 注意:必须 --default-character-set=utf8mb4 连接执行(券名/卡名中文防乱码)
-- 回滚:见 20261114_member_card_coupons_rollback.sql
-- =====================================================================

-- 1. 卡表加列(已存在则本条报错,--force 跳过不影响后续)
ALTER TABLE `sp_vip_card`
  ADD COLUMN `give_coupon_ids` varchar(255) DEFAULT '' COMMENT '开卡赠送优惠券id,逗号分隔' AFTER `integral`;

-- 2. 三张示例平台券(同名已存在则跳过,幂等)
INSERT INTO sp_coupon
  (seller_id, coupon_type, name, type, amount, is_limit_num, total_num, received_num, used_num,
   max_receive_num, is_threshold, threshold_amount, status, validity_type, receive_useful_day,
   join_goods, use_type, share_percent, create_time)
SELECT 0, 1, '5元无门槛会员券', 1, 5.00, 2, 0, 0, 0, 1, 2, 0.00, 1, 2, 30, 1, 1, 100.00, NOW() FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM sp_coupon WHERE name='5元无门槛会员券');

INSERT INTO sp_coupon
  (seller_id, coupon_type, name, type, amount, is_limit_num, total_num, received_num, used_num,
   max_receive_num, is_threshold, threshold_amount, status, validity_type, receive_useful_day,
   join_goods, use_type, share_percent, create_time)
SELECT 0, 1, '满99减10会员券', 1, 10.00, 2, 0, 0, 0, 1, 1, 99.00, 1, 2, 30, 1, 1, 100.00, NOW() FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM sp_coupon WHERE name='满99减10会员券');

INSERT INTO sp_coupon
  (seller_id, coupon_type, name, type, amount, is_limit_num, total_num, received_num, used_num,
   max_receive_num, is_threshold, threshold_amount, status, validity_type, receive_useful_day,
   join_goods, use_type, share_percent, create_time)
SELECT 0, 1, '满199减20会员券', 1, 20.00, 2, 0, 0, 0, 1, 1, 199.00, 1, 2, 30, 1, 1, 100.00, NOW() FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM sp_coupon WHERE name='满199减20会员券');

-- 3. 用会话变量取券 id 并配置到三张卡(卡不存在则该条 UPDATE 空匹配,无副作用)
SELECT @c1 := id FROM sp_coupon WHERE name='5元无门槛会员券' LIMIT 1;
SELECT @c2 := id FROM sp_coupon WHERE name='满99减10会员券' LIMIT 1;
SELECT @c3 := id FROM sp_coupon WHERE name='满199减20会员券' LIMIT 1;

UPDATE sp_vip_card SET give_coupon_ids = @c1              WHERE title='季度会员';
UPDATE sp_vip_card SET give_coupon_ids = CONCAT_WS(',', @c1, @c2)      WHERE title='半年会员';
UPDATE sp_vip_card SET give_coupon_ids = CONCAT_WS(',', @c1, @c2, @c3) WHERE title='年度会员';

-- 校验
SELECT id, title, price, valid_day, give_coupon_ids FROM sp_vip_card ORDER BY id;
SELECT id, coupon_type, name, type, amount, is_threshold, threshold_amount, status, validity_type, receive_useful_day FROM sp_coupon ORDER BY id;
