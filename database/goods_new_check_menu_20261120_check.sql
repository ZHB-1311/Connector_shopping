-- +----------------------------------------------------------------------
-- | 探查：线上 sp_admin_node 是否可安全新增「商户管理 → 新商品审核」菜单
-- | 仅 SELECT，不改任何数据。请在服务器 mysql（docker 容器 mysql8-new）中执行。
-- | 前置条件：下面两段查询的结果必须都符合「解读」中的要求，否则停止，不要执行正式脚本。
-- +----------------------------------------------------------------------

-- ① 确认父节点「商户管理」存在且 id=240（install.sql:324 权威定义）
SELECT id, pid, name, path FROM sp_admin_node WHERE id IN (239, 240);

-- ② 确认目标 id 377-379 空闲，且同名 auth/component 尚未存在
SELECT id, pid, name, path, icon, auth, component, is_menu, hidden, sort, status
FROM sp_admin_node
WHERE id BETWEEN 377 AND 379
   OR auth IN ('goodsNewCheck/index', 'goodsNewCheck/pass', 'goodsNewCheck/reject')
   OR component = 'goodsNewCheck/index'
   OR name = '新商品审核'
ORDER BY id;

-- 解读：
--   ① 应返回两行：239 商户(/seller)、240 商户管理(/sellerIndex)；
--      若 240 不是「商户管理」，把正式脚本里 pid=240 改成实际 id。
--   ② 应返回空 → id 377-379 空闲且无同名节点，可安全执行 goods_new_check_menu_20261120.sql。
--      若返回了非本模块的节点占用 377-379 → id 冲突，停止，联系我改用新 id（正式脚本与回滚脚本的 IN 列表要同步改）。
--      若返回的是同名 goodsNewCheck 节点 → 说明已部署过，无需重复执行。
