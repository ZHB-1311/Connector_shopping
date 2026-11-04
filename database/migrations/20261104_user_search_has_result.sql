-- 搜索记录表加「有无结果」标记 + 创建时间索引（幂等，可重复执行）
-- 只加不删：保留 update_time 物理列，代码不再读写它
-- 库：nshop_tp8_v2（docker 容器 mysql8-new，端口 3307）
SET @db = 'nshop_tp8_v2';

SET @sql_col = (
  SELECT IF(COUNT(*) = 0,
    'ALTER TABLE `sp_user_search` ADD COLUMN `has_result` TINYINT(1) NOT NULL DEFAULT 0 COMMENT ''搜索是否有结果:1有 0无'' AFTER `create_time`',
    'SELECT ''skip: has_result already exists''')
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'sp_user_search' AND COLUMN_NAME = 'has_result'
);
PREPARE s1 FROM @sql_col; EXECUTE s1; DEALLOCATE PREPARE s1;

SET @sql_idx = (
  SELECT IF(COUNT(*) = 0,
    'ALTER TABLE `sp_user_search` ADD INDEX `idx_create_time` (`create_time`)',
    'SELECT ''skip: idx_create_time already exists''')
  FROM information_schema.STATISTICS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'sp_user_search' AND INDEX_NAME = 'idx_create_time'
);
PREPARE s2 FROM @sql_idx; EXECUTE s2; DEALLOCATE PREPARE s2;
