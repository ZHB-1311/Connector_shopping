-- 修复：补齐线上 sp_admin_node 缺失的「限时秒杀」后台菜单模块
-- 现象：后台侧边栏没有秒杀模块（营销 → 限时秒杀）；前台 /seckill 永远「暂无秒杀场次/商品」。
-- 原因：sp_admin_node 里秒杀节点（id 155-163、258）被弄丢了，前端 utils/menu.js 拿不到对应菜单，整组不可见。
--        后端功能本身齐全：addons/seckill/controller/admin/{Seckill,SeckillTime}.php 的
--        index/审核(check)/下架(unshelf)/强制关闭(close)/打开(open)/增删改 全部存在。
-- 依据：app/install/install.sql:247-255、341 的权威节点定义；
--        component 对应 frontend/admin/src/screens/customScreens.js:95-97（seckill/index、seckill/time）。
-- 前置备份：先把整表备份到 /www/wwwroot/backups/new.dzyjzj.com/database/admin_node_before_seckill_menu_20261105.sql.gz
-- 回滚：database/seckill_menu_20261105_rollback.sql
-- 幂等：INSERT IGNORE + 显式主键，重复执行不会产生重复行。

SET NAMES utf8mb4;
START TRANSACTION;

-- 第一步（dry-run 可单独执行此段核对）：确认这些 id 当前是否空闲 / 已被其他节点占用
-- SELECT id, name, pid, auth, component FROM sp_admin_node WHERE id IN (155,156,157,158,159,160,161,162,163,258) OR auth LIKE 'addons/seckill/%';
-- 若上面返回空 → 节点确实缺失，可安全执行下方 INSERT；若返回属于秒杀的节点 → 跳过对应行（INSERT IGNORE 也会自动跳过）。
-- 若这些 id 被非秒杀节点占用（极少见），请先手动处理，不要直接 INSERT 覆盖。

INSERT IGNORE INTO sp_admin_node
  (id, pid, type, name, path, icon, auth, component, is_menu, hidden, sort, status, create_time, update_time)
VALUES
  -- 父：营销(105) 下的「限时秒杀」分组
  (155, 105, 'seckill', '限时秒杀', '/seckill',      'el-icon-timer', '',                                  '',               2, 2, 98, 1, '2023-04-25 21:45:37', '2023-04-25 21:45:37'),
  -- 秒杀商品
  (156, 155, 'seckill', '秒杀商品', '/seckill/index', '',               'addons/seckill/admin.seckill/index',  'seckill/index',  2, 2, 98, 1, '2023-04-25 21:45:37', '2023-04-25 21:45:37'),
  (157, 156, 'seckill', '审核',     NULL,             '',               'addons/seckill/admin.seckill/check',  '',               1, 1, 0,  1, '2023-04-25 21:45:37', '2024-05-28 22:41:05'),
  (158, 156, 'seckill', '下架',     NULL,             '',               'addons/seckill/admin.seckill/unshelf','',               1, 1, 0,  1, '2023-04-25 21:45:37', '2024-05-28 22:41:20'),
  (159, 156, 'seckill', '强制关闭', NULL,             '',               'addons/seckill/admin.seckill/close',  '',               1, 1, 0,  1, '2023-04-25 21:45:37', '2024-05-28 22:42:04'),
  (258, 156, 'system',  '打开商品', '',               '',               'addons/seckill/admin.seckill/open',   '',               1, 1, 0,  1, '2024-05-31 23:49:23', NULL),
  -- 秒杀配置（场次时段）
  (160, 155, 'seckill', '秒杀配置', '/seckill/time',  '',               'addons/seckill/admin.seckillTime/index','seckill/time', 2, 2, 98, 1, '2023-04-25 21:45:37', '2023-04-25 21:45:37'),
  (161, 160, 'seckill', '添加',     NULL,             '',               'addons/seckill/admin.seckillTime/add', '',               1, 1, 0,  1, '2023-04-25 21:45:37', '2023-04-25 21:45:37'),
  (162, 160, 'seckill', '编辑',     NULL,             '',               'addons/seckill/admin.seckillTime/edit','',               1, 1, 0,  1, '2023-04-25 21:45:37', '2023-04-25 21:45:37'),
  (163, 160, 'seckill', '删除',     NULL,             '',               'addons/seckill/admin.seckillTime/del', '',               1, 1, 0,  1, '2023-04-25 21:45:37', '2023-04-25 21:45:37');

-- 校验：应返回刚插入的秒杀节点
SELECT id, pid, name, path, component, is_menu, hidden, status
FROM sp_admin_node
WHERE auth LIKE 'addons/seckill/%' OR (pid = 155 AND name = '限时秒杀')
ORDER BY id;

COMMIT;
