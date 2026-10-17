-- ---------------------------------------------------------------------------
-- 2026-10-17 求购管理并入「交易信息管理 > 用户求购」
--   1) 求购状态筛选（全部/待审/开放中/已关闭/已成交/违规下架/回收站）与
--      关闭/开放/回收站/恢复/永久删除操作已合并到 market/content 的用户求购 Tab
--   2) 删除独立后台页面、菜单、控制器/服务
--   3) 删除仅被独立页面使用的残留表 sp_purchase_log、sp_purchase_contact
--      （联系方式已全量迁移到 sp_market_contact；sp_purchase 保留，是求购数据源）
--
-- 执行（服务器，docker mysql8-new / 库 nshop_tp8_v2）：
--   docker exec -i mysql8-new mysql -uroot -p"$P" nshop_tp8_v2 < market_20261017_remove_purchase_standalone.sql
--
-- 执行前备份（本次实际备份）：
--   /www/wwwroot/backups/new.dzyjzj.com/database/backup_purchase_log_contact_20261017_161946.sql.gz
--   /www/wwwroot/backups/new.dzyjzj.com/database/backup_purchase_admin_nodes_20261017_161946.txt
-- 回滚：
--   zcat backup_purchase_log_contact_*.sql.gz | docker exec -i mysql8-new mysql -uroot -p"$P" nshop_tp8_v2
--   并按 backup_purchase_admin_nodes_*.txt 重新插入 sp_admin_node 行。
-- ---------------------------------------------------------------------------
SET NAMES utf8mb4;

DELETE FROM `sp_admin_node`
 WHERE `auth` IN ('purchase/index', 'purchase/add', 'purchase/edit', 'purchase/del', 'purchase/recycle');

DROP TABLE IF EXISTS `sp_purchase_log`;
DROP TABLE IF EXISTS `sp_purchase_contact`;

-- 注意：`sp_purchase` 保留（「用户求购」Tab 的数据源），不要删除。
