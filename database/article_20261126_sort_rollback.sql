-- 回滚：删除排序列与索引（该列是新增列，DROP 不会丢失任何原有数据）
ALTER TABLE `sp_article` DROP KEY `idx_cate_sort`, DROP COLUMN `sort`;
