-- 2026-10-11 分类页性能优化（配合 app/common.php::cateMemberWhere 与 app/index/service/CateService.php）
--
-- 背景
--   /cate/409 冷请求 TTFB 约 3.3s，全部卡在商品列表 SQL：
--   1) 分类筛选用 JSON_CONTAINS(goods.cate_ids,'409')，走不了索引 → 全表扫描 13.2 万行；
--   2) 默认「综合」排序 = sales*0.3 + views*0.2 + is_wholesale*100 + stock*0.1 是计算表达式
--      → 对命中的 10 万行做 filesort。
--
-- 本文件做两件事（DDL 部分）：
--   A. 新增 composite_score STORED 生成列 + (is_del,is_show,is_open,composite_score) 索引，
--      让「综合」排序变成索引顺序扫描（实测 1.5s → 0.03s 量级），不再 filesort。
--   B. （代码侧，见提交说明）cateMemberWhere 由 JSON_CONTAINS 改为按 pid 判定的
--      cate_pid / cate_id 等值条件，两个列上已有索引，实测主查询 1.49s → 0.53s（一级分类）、
--      1.22s → 0.11s（叶子分类），count(*) 1.18s → 0.44s。
--
-- 前置校验（全库 13.2 万行，均为 0 例外，故 A/B 等价改写安全）：
--   SELECT COUNT(*) FROM sp_goods g JOIN sp_goods_cate c ON g.cate_id = c.id  WHERE c.pid = 0 AND g.cate_pid <> g.cate_id;      -- 0
--   SELECT COUNT(*) FROM sp_goods g JOIN sp_goods_cate c ON g.cate_pid = c.id WHERE c.pid <> 0;                                 -- 0
--   SELECT COUNT(*) FROM sp_goods WHERE JSON_LENGTH(cate_ids) > 0 AND JSON_CONTAINS(cate_ids, CAST(cate_id  AS JSON)) = 0;      -- 0
--   SELECT COUNT(*) FROM sp_goods WHERE JSON_LENGTH(cate_ids) > 0 AND JSON_CONTAINS(cate_ids, CAST(cate_pid AS JSON)) = 0;      -- 0
--   SELECT COUNT(*) FROM sp_goods WHERE JSON_LENGTH(cate_ids) > 0 AND JSON_LENGTH(cate_ids) <> 2;                               -- 0
--   即：cate_ids 的集合恒等于 {cate_id, cate_pid}，且 cate_pid 恒为一级分类（pid=0）。
--
-- 备份：/www/wwwroot/backups/backup_sp_goods_before_composite_idx_<ts>.sql.gz
-- 回滚：
--   ALTER TABLE sp_goods DROP INDEX idx_list_composite, DROP INDEX idx_cate_pid_list, DROP COLUMN composite_score;
--   （随后把 app/common.php / app/index/service/CateService.php 还原到本次提交之前即可，代码对旧结构无依赖）

ALTER TABLE `sp_goods`
  ADD COLUMN `composite_score` DECIMAL(18,4)
    GENERATED ALWAYS AS (`sales` * 0.3 + `views` * 0.2 + `is_wholesale` * 100 + `stock` * 0.1) STORED
    COMMENT '综合排序分（原 ORDER BY 表达式固化，配 idx_list_composite）',
  ADD INDEX `idx_list_composite` (`is_del`, `is_show`, `is_open`, `composite_score`);

-- （分页 count(*) 用）一级分类的覆盖索引：count 变成 index-only 扫描
ALTER TABLE `sp_goods`
  ADD INDEX `idx_cate_pid_list` (`cate_pid`, `is_del`, `is_show`, `is_open`);

-- 实测（分类 409，10.17 万商品，MySQL 8）：
--   主查询（综合排序分页）  1.49s  → 0.001s（走 idx_list_composite，无 filesort）
--   分页 COUNT(*)          1.18s  → 0.059s（走 idx_cate_pid_list，index-only）
--   叶子分类 478 主查询      1.22s  → 0.004s（cate_id + idx_list_composite）
--   /cate/409 冷请求 TTFB    3.3s   → 见提交说明实测
