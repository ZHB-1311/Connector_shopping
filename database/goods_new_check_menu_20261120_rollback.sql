-- +----------------------------------------------------------------------
-- | goods_new_check_menu_20261120.sql 的回滚：删除本次新增的 3 个菜单节点（377 / 378 / 379）。
-- | 安全前提：goods_new_check_menu_20261120_check.sql 已确认 id 377-379 原本空闲。
-- | 若正式脚本因 id 冲突改用过新 id，请把下方 IN 列表同步改成实际插入的 id。
-- | 执行后需后台退出重登，localStorage 里的旧菜单缓存才会刷新。
-- +----------------------------------------------------------------------

SET NAMES utf8mb4;
START TRANSACTION;

DELETE FROM `sp_admin_node`
WHERE id IN (377, 378, 379)
  AND auth IN ('goodsNewCheck/index', 'goodsNewCheck/pass', 'goodsNewCheck/reject');

COMMIT;
