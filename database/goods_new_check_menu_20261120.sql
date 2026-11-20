-- +----------------------------------------------------------------------
-- | 新增：后台「商户管理 → 新商品审核」菜单节点（带图标）及两个隐藏操作权限
-- | 背景：商户新增商品已改为 status=1 待审核，需要运营入口审核是否违规。
-- | 前端：frontend/admin/src/views/goodsNewCheck/index.vue
-- |       frontend/admin/src/screens/customScreens.js 已登记 component=goodsNewCheck/index
-- | 后端：复用现成 /admin/goods/index?tab_type=6 与 /admin/goods/examine，无需新接口。
-- | 前置：必须先跑 goods_new_check_menu_20261120_check.sql 确认 id 377-379 空闲、pid=240 是商户管理。
-- | 备份：本地 Git Bash 执行 bash scripts/backup_db.sh sp_admin_node
-- | 回滚：goods_new_check_menu_20261120_rollback.sql
-- | 幂等：INSERT IGNORE + 显式主键；重复执行不会产生重复行。
-- | 生效：后台退出重新登录（菜单缓存在 localStorage admin_menu）。
-- +----------------------------------------------------------------------

SET NAMES utf8mb4;
START TRANSACTION;

INSERT IGNORE INTO `sp_admin_node`
  (id, pid, type, name, path, icon, auth, component, is_menu, hidden, sort, status, create_time, update_time)
VALUES
  -- 可见页：挂在「商户管理」pid=240 下，图标用 Element Plus 的 GoodsFilled
  (377, 240, 'system', '新商品审核', '/goodsNewCheck/index', 'el-icon-GoodsFilled',
   'goodsNewCheck/index', 'goodsNewCheck/index', 2, 2, 95, 1, NOW(), NULL),
  -- 隐藏操作权限：通过 / 拒绝（当前 node_enforce=false 为影子模式，登记以便日后开强控）
  (378, 377, 'system', '审核通过', '', '', 'goodsNewCheck/pass', '', 1, 1, 0, 1, NOW(), NULL),
  (379, 377, 'system', '审核拒绝', '', '', 'goodsNewCheck/reject', '', 1, 1, 0, 1, NOW(), NULL);

-- 校验：应返回 3 行（377 可见页 + 378/379 隐藏权限）；若少行说明 id 被占用（线上 376 已被「Logo墙管理」占用，故从 377 起用），请立即 ROLLBACK
SELECT id, pid, name, path, component, auth, is_menu, hidden, status
FROM sp_admin_node
WHERE id IN (377, 378, 379)
ORDER BY id;

COMMIT;
