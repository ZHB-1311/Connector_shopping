-- +----------------------------------------------------------------------
-- | sp_decoration 预填：把「当前线上正在用的」四块展示位数据一次性搬进新表，
-- | 让后台「Logo墙管理」一进来就有内容（否则新表为空、页面显示"暂无数据"）。
-- |
-- | 数据来源与前台原有查询完全一致，顺序也照搬，所以前台观感不变：
-- |   4 首页轮播图  ← sp_website_block (block_type='slider' AND position=2 是 PC)
-- |   1 热门店铺    ← sp_seller  (status=1 且有 shop_logo) 原取 54 家
-- |   2 热门推荐    ← sp_hot_brand (status=1 且有 logo)    原取 90 条
-- |   3 品牌专区    ← sp_partner (type=1 热门品牌)         原取全部
-- |
-- | sort 口径：值越大越靠前。前三个来源本身有 sort，直接沿用；
-- | 热门店铺原本按 isT/is_xn/id 排，这里用 ROW_NUMBER() 折算成 1000-序号。
-- |
-- | 幂等：每个展示位只在「该位当前 0 行」时才导入，重复执行不会翻倍。
-- | 回滚：见 decoration_20261110_prefill_rollback.sql
-- +----------------------------------------------------------------------

-- ① 首页轮播图（PC 端，sub_position=2）
INSERT INTO `sp_decoration`
  (`position`, `sub_position`, `name`, `pic_url`, `target_url`, `sort`, `status`, `create_time`, `update_time`)
SELECT 4, 2, b.name, b.pic_url, IFNULL(b.target_url, ''), b.sort, 1, UNIX_TIMESTAMP(), UNIX_TIMESTAMP()
FROM `sp_website_block` b
WHERE b.block_type = 'slider'
  AND b.position = 2
  AND b.pic_url <> ''
  AND (SELECT COUNT(*) FROM (SELECT id FROM `sp_decoration` WHERE `position` = 4) t0) = 0
ORDER BY b.sort DESC, b.id ASC;

-- ② 热门店铺（54 家，顺序 = 推荐位优先 → 真实商户 → 虚拟商户）
INSERT INTO `sp_decoration`
  (`position`, `sub_position`, `name`, `pic_url`, `target_url`, `sort`, `status`, `create_time`, `update_time`)
SELECT 1, 2, t.name, t.shop_logo, CONCAT('/store/', t.id),
       1000 - ROW_NUMBER() OVER (ORDER BY t.isT DESC, t.is_xn ASC, t.id ASC),
       1, UNIX_TIMESTAMP(), UNIX_TIMESTAMP()
FROM (
  SELECT id, name, shop_logo, isT, is_xn
  FROM `sp_seller`
  WHERE status = 1 AND shop_logo <> ''
  ORDER BY isT DESC, is_xn ASC, id ASC
  LIMIT 54
) t
WHERE (SELECT COUNT(*) FROM (SELECT id FROM `sp_decoration` WHERE `position` = 1) t1) = 0;

-- ③ 热门推荐（90 条，只取有 logo 的）
INSERT INTO `sp_decoration`
  (`position`, `sub_position`, `name`, `pic_url`, `target_url`, `sort`, `status`, `create_time`, `update_time`)
SELECT 2, 2, t.name, t.logo, IFNULL(t.link, ''),
       1000 - ROW_NUMBER() OVER (ORDER BY t.sort DESC, t.id ASC),
       1, UNIX_TIMESTAMP(), UNIX_TIMESTAMP()
FROM (
  SELECT id, name, logo, link, sort
  FROM `sp_hot_brand`
  WHERE status = 1 AND logo <> ''
  ORDER BY sort DESC, id ASC
  LIMIT 90
) t
WHERE (SELECT COUNT(*) FROM (SELECT id FROM `sp_decoration` WHERE `position` = 2) t2) = 0;

-- ④ 品牌专区（sp_partner type=1 热门品牌）
INSERT INTO `sp_decoration`
  (`position`, `sub_position`, `name`, `pic_url`, `target_url`, `sort`, `status`, `create_time`, `update_time`)
SELECT 3, 2, t.name, t.pic, IFNULL(t.url, ''),
       1000 - ROW_NUMBER() OVER (ORDER BY t.sort DESC, t.id ASC),
       1, UNIX_TIMESTAMP(), UNIX_TIMESTAMP()
FROM (
  SELECT id, name, pic, url, sort
  FROM `sp_partner`
  WHERE status = 1 AND type = 1 AND name <> ''
  ORDER BY sort DESC, id ASC
) t
WHERE (SELECT COUNT(*) FROM (SELECT id FROM `sp_decoration` WHERE `position` = 3) t3) = 0;
