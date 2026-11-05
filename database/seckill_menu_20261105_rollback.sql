-- 回滚：删除本次补回的秒杀菜单节点（按 auth 精确匹配，不影响其它模块）
-- 执行前已备份整表：admin_node_before_seckill_menu_20261105.sql.gz
DELETE FROM sp_admin_node
WHERE auth LIKE 'addons/seckill/%'
   OR (id = 155 AND pid = 105 AND name = '限时秒杀');
