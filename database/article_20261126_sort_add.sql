-- 文章表新增排序列：pos 继续做 0/1 置顶徽标，sort 专用于拖动排序
-- 全 0 默认值下 ORDER BY 退化为原顺序，不需要任何数据回写
ALTER TABLE `sp_article`
  ADD COLUMN `sort` int NOT NULL DEFAULT 0 COMMENT '排序，越大越靠前' AFTER `pos`,
  ADD KEY `idx_cate_sort` (`cate_id`, `sort`);
