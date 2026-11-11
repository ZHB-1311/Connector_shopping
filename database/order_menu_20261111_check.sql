-- +----------------------------------------------------------------------
-- | 探查：线上 sp_admin_node 是否已存在「订单」系列节点 / id 87-97 是否被占用
-- | 仅 SELECT，不改任何数据。请在服务器 mysql（docker 容器 mysql8-new）中执行。
-- +----------------------------------------------------------------------

SELECT id, pid, name, path, component, auth, is_menu, hidden, status
FROM sp_admin_node
WHERE id BETWEEN 87 AND 97
   OR auth LIKE 'order/%'
   OR component = 'order/index'
   OR (name = '订单' AND pid = 0)
ORDER BY id;

-- 解读：
--   返回空                       → 订单节点确实缺失且 id 87-97 空闲，可安全执行 order_menu_20261111.sql
--   返回 order 相关节点          → 节点可能仅被 hidden 隐藏，按结果改方案（可能只需 UPDATE hidden=2）
--   返回非订单节点占用 87-97     → id 冲突，停止，联系我改用新 id
