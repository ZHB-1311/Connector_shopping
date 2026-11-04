-- 回滚 20261104_user_search_has_result.sql：删掉本次新增的索引与列
-- 历史行不受影响；但迁移后新写入的 1/0 标记会随之丢失
-- 执行前先确认已回滚依赖 has_result 的代码，否则接口会报 Unknown column
SET @db = 'nshop_tp8_v2';

SET @sql_idx = (
  SELECT IF(COUNT(*) > 0,
    'ALTER TABLE `sp_user_search` DROP INDEX `idx_create_time`',
    'SELECT ''skip: idx_create_time not exists''')
  FROM information_schema.STATISTICS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'sp_user_search' AND INDEX_NAME = 'idx_create_time'
);
PREPARE s1 FROM @sql_idx; EXECUTE s1; DEALLOCATE PREPARE s1;

SET @sql_col = (
  SELECT IF(COUNT(*) > 0,
    'ALTER TABLE `sp_user_search` DROP COLUMN `has_result`',
    'SELECT ''skip: has_result not exists''')
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'sp_user_search' AND COLUMN_NAME = 'has_result'
);
PREPARE s2 FROM @sql_col; EXECUTE s2; DEALLOCATE PREPARE s2;
