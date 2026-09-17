-- ============================================================
-- 009_scale_index：为 100 万商品规模补一个分类列表复合索引
--
-- 背景：分类页主查询是
--   SELECT id,name,price FROM sp_goods
--   WHERE is_show=1 AND is_del=2 AND cate_id=? ORDER BY sort DESC, sord DESC LIMIT 20
-- 现有 idx_cate(cate_id) 能定位，但排序要 filesort；
-- idx_sort(sort,sord) 又不含 cate_id。数据量到百万级时 filesort 会明显拖慢首屏。
--
-- 加 idx_cate_sort(cate_id,is_del,is_show,sort,sord) 后可按索引顺序直接取 20 条。
--
-- 代价：每行多一个索引（约 20 字节），写放大可忽略（本表写少读多）。
-- ============================================================

USE `nshop_tp8_v2`;

ALTER TABLE `sp_goods`
  ADD INDEX `idx_cate_sort` (`cate_id`, `is_del`, `is_show`, `sort`, `sord`);

INSERT INTO `schema_migrations` (`version`, `note`) VALUES
  ('009_scale_index', 'sp_goods 补 idx_cate_sort，消除分类列表在百万级下的 filesort')
ON DUPLICATE KEY UPDATE `note` = VALUES(`note`);
