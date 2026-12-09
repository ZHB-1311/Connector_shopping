-- sp_goods_is_drawing_20261209.sql
-- 为 sp_goods 增加「是否存在图纸」标记字段（0:无 1:有），供后台筛选与前台展示使用。
-- 执行：[服务器·root]  docker exec -i mysql8-new sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" nshop_tp8_v2' < /tmp/sp_goods_is_drawing_20261209.sql
-- 回滚：同目录 sp_goods_is_drawing_20261209_rollback.sql
-- 前置备份：/www/wwwroot/backups/new.dzyjzj.com/database/tables_20261209_093757.sql.gz
--
-- 为什么用 COPY 而不是 INSTANT：
--   sp_goods 带 STORED 生成列（综合排序分 / search_text / search_norm）与多值索引隐藏虚拟列，
--   MySQL 8.0.46 对 INSTANT 与 INPLACE 加列均报
--   ERROR 1846 "INPLACE ADD or DROP of virtual columns cannot be combined with other ALTER TABLE actions"，
--   只能 COPY 重建。实测 16.3 万行 / 362MB 耗时 68 秒。
--   LOCK=SHARED：重建期间读不阻塞、写入等待（select 正常），需在低峰执行。
--   执行前确认 14 天前有生产调度；执行后核对行数与样本值。

ALTER TABLE `sp_goods`
  ADD COLUMN `is_drawing` int NOT NULL DEFAULT '0' COMMENT '是否存在图纸 0:无 1:有' AFTER `epdf`,
  ALGORITHM=COPY, LOCK=SHARED;
