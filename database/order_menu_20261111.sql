-- +----------------------------------------------------------------------
-- | 修复：补齐线上 sp_admin_node 缺失的「订单管理」模块
-- | 现象：后台侧边栏没有「订单」分组与「订单管理」入口，动态路由未注册，无法进入订单页。
-- | 原因：sp_admin_node 里订单系列节点（原 app/install/install.sql:209-219 的 id 87-97）丢失，
-- |       而后端 app/admin/controller/Order.php 与前端 views/order/index.vue
-- |       （frontend/admin/src/screens/customScreens.js:67 已登记）均齐全。
-- | 依据：app/install/install.sql:209-219 权威定义；
-- |       component 对应 frontend/admin/src/screens/customScreens.js:67。
-- | 前置：先跑 order_menu_20261111_check.sql 确认 id 87-97 空闲，并备份（见下）。
-- | 备份：docker exec mysql8-new mysqldump -uroot -p nshop_tp8_v2 sp_admin_node
-- |       | gzip > /www/wwwroot/backups/new.dzyjzj.com/database/admin_node_before_order_menu_20261111.sql.gz
-- | 回滚：order_menu_20261111_rollback.sql
-- | 幂等：INSERT IGNORE + 显式主键，重复执行不会产生重复行（已存在的 id 会跳过）。
-- | 生效：后台退出重登（菜单缓存在 localStorage admin_menu）。
-- +----------------------------------------------------------------------

SET NAMES utf8mb4;
START TRANSACTION;

INSERT IGNORE INTO `sp_admin_node`
  (id, pid, type, name, path, icon, auth, component, is_menu, hidden, sort, status, create_time, update_time)
VALUES
  -- 父：订单分组（侧边栏一级）
  (87, 0,  'system', '订单',        '/order',       'el-icon-WalletFilled', '',            '',               2, 2, 98, 1, NOW(), NULL),
  -- 订单管理（定制页，component=order/index 命中 customScreens）
  (88, 87, 'system', '订单管理',     '/order/index', 'el-icon-WalletFilled', 'order/index', 'order/index',    2, 2, 99, 1, NOW(), NULL),
  -- 以下为 hidden=1 的子操作节点（仅权限/接口声明，侧边栏不显示，避免 utils/menu.js 把容器过滤掉）
  (89, 88, 'system', '订单发货',     NULL,           NULL,                  'order/express',    '',            1, 1, 0,  1, NOW(), NULL),
  (90, 88, 'system', '订单详情',     NULL,           NULL,                  'order/detail',     '',            1, 1, 0,  1, NOW(), NULL),
  (91, 88, 'system', '订单记录',     NULL,           NULL,                  'order/log',        '',            1, 1, 0,  1, NOW(), NULL),
  (92, 88, 'system', '删除订单',     NULL,           NULL,                  'order/del',        '',            1, 1, 0,  1, NOW(), NULL),
  (93, 88, 'system', '订单物流',     NULL,           NULL,                  'order/showExpress','',            1, 1, 0,  1, NOW(), NULL),
  (94, 88, 'system', '订单导出',     NULL,           NULL,                  'order/export',     '',            1, 1, 0,  1, NOW(), NULL),
  (97, 88, 'system', '完成订单',     NULL,           NULL,                  'order/complete',   '',            1, 1, 0,  1, NOW(), NULL);

-- 校验：应返回刚插入的 9 个订单节点；若 id=87 未出现，说明该 id 被占用，请立即 ROLLBACK 并联系我
SELECT id, pid, name, path, component, is_menu, hidden, status
FROM sp_admin_node
WHERE id IN (87,88,89,90,91,92,93,94,97)
ORDER BY id;

COMMIT;
