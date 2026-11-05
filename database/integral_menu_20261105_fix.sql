-- 修复：补齐线上 sp_admin_node 缺失的积分商城可操作子菜单
-- 现象：仅有 id=191「积分商城」空壳（无 component、无子节点），前端 utils/menu.js:83 会把该容器过滤掉，后台侧边栏整个模块不可见
-- 依据：app/install/install.sql:281-288 的权威节点定义；component 对应 frontend/admin/src/screens/customScreens.js:111-115
-- 前置备份：/www/wwwroot/backups/new.dzyjzj.com/database/admin_node_before_integral_menu_20261105.sql.gz（238 行）
-- 回滚：database/integral_menu_20261105_rollback.sql
-- 幂等：INSERT IGNORE + 显式主键，重复执行不会产生重复行
SET NAMES utf8mb4;
START TRANSACTION;
INSERT IGNORE INTO sp_admin_node
  (id, pid, type, name, path, icon, auth, component, is_menu, hidden, sort, status, create_time, update_time)
VALUES
  (192, 191, 'integral', '积分设置', '/integral/set',   '', 'addons/integral/admin.index/set',    'integral/set',    2, 2, 98, 1, NOW(), NULL),
  (193, 191, 'integral', '签到奖励', '/integral/sign',  '', 'addons/integral/admin.index/sign',   'integral/sign',   2, 2, 97, 1, NOW(), NULL),
  (194, 191, 'integral', '积分商品', '/integral/goods', '', 'addons/integral/admin.goods/index',  'integral/goods',  2, 2, 90, 1, NOW(), NULL),
  (198, 191, 'integral', '积分订单', '/integral/order', '', 'addons/integral/admin.order/index',  'integral/order',  2, 2,  0, 1, NOW(), NULL);
SELECT id, pid, name, path, component, is_menu, hidden, status FROM sp_admin_node WHERE id IN (192,193,194,198) ORDER BY id;
COMMIT;
