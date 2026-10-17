-- ---------------------------------------------------------------------------
-- 2026-10-17 后台菜单/功能精简
--   1) 清仓管理并入「交易信息管理」（market/content 第三个 Tab），删除独立清仓页
--   2) 删除后台「供应管理」（仅后台页面，保留 sp_supply 表：新二手市场「用户出售」仍在用）
--   3) 删除「交易处罚记录」「交易操作日志」及其数据表
--
-- 执行（服务器，docker mysql8-new / 库 nshop_tp8_v2）：
--   docker exec -i mysql8-new mysql -uroot -p"$P" nshop_tp8_v2 < market_20261017_remove_penalty_log_supply_admin.sql
--
-- 执行前备份（本次实际备份）：
--   /www/wwwroot/backups/new.dzyjzj.com/database/backup_market_log_penalty_20261017_155429.sql.gz
--   /www/wwwroot/backups/new.dzyjzj.com/database/backup_market_admin_nodes_20261017_155429.txt
-- 回滚：
--   zcat backup_market_log_penalty_*.sql.gz | docker exec -i mysql8-new mysql -uroot -p"$P" nshop_tp8_v2
--   并按 backup_market_admin_nodes_*.txt 重新插入 sp_admin_node 行。
-- ---------------------------------------------------------------------------
SET NAMES utf8mb4;

-- 1. 删除不再使用的后台菜单节点（含操作节点）
DELETE FROM `sp_admin_node`
 WHERE `auth` IN (
   'supply/index', 'supply/add', 'supply/edit', 'supply/del',
   'clearance/index', 'clearance/save', 'clearance/toggle', 'clearance/delete',
   'market/penalty', 'market/log', 'market/penaltySave'
 );

-- 2. 删除处罚 / 操作日志表（代码已不再读写）
DROP TABLE IF EXISTS `sp_market_log`;
DROP TABLE IF EXISTS `sp_market_penalty`;

-- 注意：`sp_supply` 保留（用户出售数据源），不要随「供应管理」一起删除。
