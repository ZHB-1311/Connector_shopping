-- 2026-10-12 后台商品列表提速
--
-- 背景：/admin/goods/index 单次响应 1.71-1.82s，远慢于其它后台列表页（0.07-0.17s）。
-- 实测拆分（sp_goods 132,012 行，表 400MB / 数据 267MB）：
--   paginate 的 COUNT(*)              0.288s  → 全表扫描（isbrand/isxian/type 无索引，
--                                                且三个默认筛选条件命中全部行，等于不筛选）
--   列表查询 ORDER BY ... LIMIT 20    0.313s  → 需要 filesort
--   GoodsService::censusNum() 9 个 SUM 0.510s  → 全表扫描
--
-- 处置：加两个二级索引，均走 InnoDB 在线 DDL（ALGORITHM=INPLACE, LOCK=NONE），不锁表。
--
--   idx_admin_order：前 3 列覆盖后台列表默认 WHERE，后面 3 列正好是
--                    `ORDER BY update_time DESC, sort DESC, id DESC`，
--                    因前导列都是等值条件，MySQL 可沿索引顺序扫描并提前 LIMIT 停止
--                    → 去掉 filesort。同时其前缀 (isbrand,isxian,type) 可做覆盖扫描，
--                    让 COUNT(*) 变为 index-only scan。
--   idx_census    ：覆盖 censusNum() 用到的全部列，使该全表聚合可走覆盖索引。
--
-- 效果（复测）：COUNT 0.288→0.063s；列表 0.313→0.0006s；censusNum 0.510→0.251s；
--              接口端到端 1.71-1.82s → 0.46-0.54s（响应体大小不变，无行为变化）。
--
-- 注：曾试过用 FORCE INDEX(idx_census) 判断该索引是否有用，测得反而更慢（0.309s），
--     据此误删过一次；删后 censusNum 回到 0.503s，证明该索引确实有效，已恢复。
--     结论以「加/删索引后的实测」为准，不要用 FORCE INDEX 的耗时来推断。
--
-- 备份：/www/wwwroot/backups/sp_goods_schema_before_idx_20261012_120608.sql（仅表结构）
--
-- 执行：docker exec -i mysql8-new mysql -uroot -p*** nshop_tp8_v2 < database/20261012_goods_admin_list_index.sql
-- 回滚：见文件末尾 ROLLBACK 段。

ALTER TABLE sp_goods
  ADD INDEX idx_admin_order (isbrand, isxian, type, update_time, sort, id),
  ALGORITHM=INPLACE, LOCK=NONE;

ALTER TABLE sp_goods
  ADD INDEX idx_census (is_del, is_show, status, is_open, isc, is_wholesale, stock),
  ALGORITHM=INPLACE, LOCK=NONE;

-- ROLLBACK
-- ALTER TABLE sp_goods DROP INDEX idx_admin_order, ALGORITHM=INPLACE, LOCK=NONE;
-- ALTER TABLE sp_goods DROP INDEX idx_census,      ALGORITHM=INPLACE, LOCK=NONE;
