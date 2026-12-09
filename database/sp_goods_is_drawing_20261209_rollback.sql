-- sp_goods_is_drawing_20261209_rollback.sql
-- 回滚：删除 sp_goods.is_drawing 字段（先确认没有任何代码再读它）。
-- 执行：[服务器·root]  docker exec -i mysql8-new sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" nshop_tp8_v2' < /tmp/sp_goods_is_drawing_20261209_rollback.sql
-- 如需连数据一起还原：用备份 /www/wwwroot/backups/new.dzyjzj.com/database/tables_20261209_093757.sql.gz
--
-- 与加列同理：带生成列/多值索引的表不支持 INSTANT/INPLACE，DROP COLUMN 也会 COPY 重建（读可用、写等待）。
-- 字段若已开始写入 1，DROP 后这些标记会丢失，重建前请确认可放弃。

ALTER TABLE `sp_goods`
  DROP COLUMN `is_drawing`,
  ALGORITHM=COPY, LOCK=SHARED;
