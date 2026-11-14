-- =====================================================================
-- 会员卡初始数据(2026-11-14)
-- 目标库:nshop_tp8_v2(docker mysql8-new:3307)
-- 背景:20261114_member_vip_align.sql 对齐表结构后,插入两张正式会员套餐;
--       权益全部关闭(discount=100 无折扣 / free_postage=2 不包邮 / integral=1 无倍率),
--       会员身份效果 = sp_user.group_id 4(用户)→3(VIP),到期降回,权益后续再开。
-- 注意:必须以 --default-character-set=utf8mb4 连接执行(否则中文卡名会二次编码乱码,
--       2026-11-14 首次插入就因此乱码,已用 UPDATE 修复)。
-- 备份:执行前整表备份 /www/wwwroot/backups/new.dzyjzj.com/database/tables_20261114_160614.sql.gz
-- 回滚:见 20261114_member_cards_rollback.sql
-- =====================================================================

-- 幂等:同名片已存在则跳过(重跑不产生重复行)
INSERT INTO sp_vip_card (title, price, valid_day, free_postage, discount, integral, status, create_time)
SELECT '季度会员', 39.00, 90, 2, 100.00, 1.00, 1, NOW() FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM sp_vip_card WHERE title='季度会员');

INSERT INTO sp_vip_card (title, price, valid_day, free_postage, discount, integral, status, create_time)
SELECT '年度会员', 99.00, 365, 2, 100.00, 1.00, 1, NOW() FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM sp_vip_card WHERE title='年度会员');

-- 校验:应恰好 2 行,标题 4 个汉字
SELECT id, title, price, valid_day, free_postage, discount, integral, status, CHAR_LENGTH(title) AS title_len FROM sp_vip_card;
