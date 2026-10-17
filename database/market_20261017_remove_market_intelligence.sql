-- ---------------------------------------------------------------------------
-- 2026-10-17 菜单改名 + 删除「市场情报」
--   1) 菜单 367「交易信息管理」改名为「信息管理」
--   2) 删除市场情报后台页面/菜单节点（350 及其子节点 351-353）
--   3) 删除数据表 sp_market_intelligence
--
-- 执行（服务器，docker mysql8-new / 库 nshop_tp8_v2）：
--   docker exec -i mysql8-new mysql -uroot -p"$P" nshop_tp8_v2 < market_20261017_remove_market_intelligence.sql
--
-- 执行前备份（本次实际备份）：
--   /www/wwwroot/backups/new.dzyjzj.com/database/backup_market_intelligence_20261017_164045.sql.gz
--   /www/wwwroot/backups/new.dzyjzj.com/database/backup_market_intelligence_nodes_20261017_164045.txt
-- 回滚：
--   zcat backup_market_intelligence_*.sql.gz | docker exec -i mysql8-new mysql -uroot -p"$P" nshop_tp8_v2
--   并按 backup_market_intelligence_nodes_*.txt 回插菜单节点、把 367 名字改回「交易信息管理」。
-- ---------------------------------------------------------------------------
SET NAMES utf8mb4;

UPDATE `sp_admin_node` SET `name` = '信息管理' WHERE `id` = 367 AND `auth` = 'market/content';

DELETE FROM `sp_admin_node` WHERE `id` = 350 OR `pid` = 350;

DROP TABLE IF EXISTS `sp_market_intelligence`;
