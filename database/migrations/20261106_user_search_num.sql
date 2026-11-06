-- 搜索记录加「搜索次数」列 + 历史同词合并 + word 唯一索引（幂等，可重复执行）
-- 库：nshop_tp8_v2（docker 容器 mysql8-new，端口 3307）
-- 语义：一行 = 一个搜索词；num = 累计被搜次数；user_id / create_time / has_result = 最近一次搜索
SET @db = 'nshop_tp8_v2';

-- 1) 加列 num：旧数据一行代表一次搜索，默认值 1 即「搜过 1 次」
SET @sql_col = (
  SELECT IF(COUNT(*) = 0,
    'ALTER TABLE `sp_user_search` ADD COLUMN `num` INT NOT NULL DEFAULT 1 COMMENT ''搜索次数(同词累加)'' AFTER `has_result`',
    'SELECT ''skip: num already exists''')
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'sp_user_search' AND COLUMN_NAME = 'num'
);
PREPARE s1 FROM @sql_col; EXECUTE s1; DEALLOCATE PREPARE s1;

-- 2) 历史同词合并：每组重复词的总次数并入该词最大 id 的行，创建时间取组内最新
--    不合并的话同一个词会永远残留多条 num=1 的旧明细行
UPDATE `sp_user_search` t
JOIN (
  SELECT word, MAX(id) AS max_id, SUM(num) AS total, MAX(create_time) AS last_time
  FROM `sp_user_search` GROUP BY word HAVING COUNT(*) > 1
) g ON t.id = g.max_id
SET t.num = g.total, t.create_time = g.last_time;

-- 3) 删除每组里除保留行外的旧明细行（次数已并入保留行，搜索事件总数不丢）
DELETE t FROM `sp_user_search` t
JOIN (
  SELECT word, MAX(id) AS max_id
  FROM `sp_user_search` GROUP BY word HAVING COUNT(*) > 1
) g ON t.word = g.word AND t.id < g.max_id;

-- 4) word 唯一索引：PHP 侧靠它做「同词 +1」原子更新（INSERT ... ON DUPLICATE KEY），这步不能跳过
--    注意：MySQL 唯一索引在 ci 排序规则下大小写不敏感，fpc 与 FPC 会累计到同一条
SET @sql_idx = (
  SELECT IF(COUNT(*) = 0,
    'ALTER TABLE `sp_user_search` ADD UNIQUE KEY `uk_word` (`word`)',
    'SELECT ''skip: uk_word already exists''')
  FROM information_schema.STATISTICS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'sp_user_search' AND INDEX_NAME = 'uk_word'
);
PREPARE s3 FROM @sql_idx; EXECUTE s3; DEALLOCATE PREPARE s3;
