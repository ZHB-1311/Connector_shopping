-- 后台「商品管理」列表页性能：sp_goods 覆盖索引（4 个，已于 2026-10-15 在线上执行）
--
-- 背景：GET/POST /admin/goods/index（app/admin/service/GoodsService.php::getList）实测 890ms，
--   其中 565~723ms 是分页 count(*)、110~300ms 是页签角标的 9 个 SUM。
--   根因：列表恒定的筛选列 isbrand/isxian/type 不在任何覆盖索引上，优化器只能走 idx_admin_order
--   按 update_time 边扫边回表验证其余条件（EXPLAIN: Using where，扫 6.3 万行）；
--   验证：去掉这三列后同一个 count 走 idx_census（覆盖索引）只要 79ms。
--
-- 设计要点（InnoDB 用索引排序的前提）：
--   等值条件列必须**连续排在最前**，其后紧跟 ORDER BY 的三列（update_time, sort, id），
--   中间不能夹一个「本查询没有约束」的列，否则 MySQL 无法用索引完成排序 → filesort 6.3 万行（~500ms）。
--   各页签的筛选列组合不同（销售中/仓库中带 is_show+status+isc；待审核/曝光/回收站只带 is_open；
--   曝光审核带 isc；批发产品带 is_wholesale），一个索引的列序无法同时满足 → 拆成 4 个。
--   stock 只放进 idx_admin_list 末尾：tab4「预警中」的 count 用到 stock<10，
--   放进等值前缀之后会破坏排序后缀，放末尾则让该 count 变成索引-only。
--
-- 结果（服务器实测，9 个页签的 getList 全量往返）：
--   销售中 890→126ms、批发产品 1155→9ms、预警中 550→120ms、曝光产品/仓库中/待审核/审核未通过 ≤17ms、
--   回收站 17ms、曝光审核 3ms。选择器/分页/角标数值均未改变。
--
-- 回滚：DROP INDEX idx_admin_list, DROP INDEX idx_admin_open, DROP INDEX idx_admin_isc, DROP INDEX idx_admin_wholesale;
-- 改前备份：/www/wwwroot/backups/new.dzyjzj.com/database/sp_goods_before_idx_admin_list_20261015_150729.sql.gz
--          （该表仅 DDL 变更，回滚只需要 DROP 上面 4 个索引；dump 供结构/数据比对）
-- 重复执行会报 Duplicate key name（MySQL 8 的 ADD INDEX 不支持 IF NOT EXISTS）。

-- 1) 主索引：销售中/仓库中/待审核等带 is_show/status/isc 的页签 + 全部页签的 count 走索引-only
ALTER TABLE sp_goods
    ADD INDEX idx_admin_list (type, isbrand, isxian, is_del, is_show, is_open, status, isc,
                              update_time, sort, id, is_wholesale, stock),
    ALGORITHM=INPLACE, LOCK=NONE;

-- 2) 待审核(is_del,is_open,status) / 曝光产品(is_del,is_open) / 回收站(is_del,is_open)
ALTER TABLE sp_goods
    ADD INDEX idx_admin_open (type, isbrand, isxian, is_del, is_open, status, update_time, sort, id),
    ALGORITHM=INPLACE, LOCK=NONE;

-- 3) 曝光审核可见 tab（is_del, isc）
ALTER TABLE sp_goods
    ADD INDEX idx_admin_isc (type, isbrand, isxian, is_del, isc, update_time, sort, id),
    ALGORITHM=INPLACE, LOCK=NONE;

-- 4) 批发产品可见 tab（is_del, is_wholesale）
ALTER TABLE sp_goods
    ADD INDEX idx_admin_wholesale (type, isbrand, isxian, is_del, is_wholesale, update_time, sort, id),
    ALGORITHM=INPLACE, LOCK=NONE;
