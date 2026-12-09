-- +----------------------------------------------------------------------
-- | 新增后台「用户 → 用户日志」菜单节点（nshop_tp8_v2）
-- | 前端：frontend/admin/src/views/userLog/index.vue + customScreens.js
-- | 后端：app/admin/controller/UserLog.php（只读 index）
-- | 前置：先跑 ① dry-run，确认「已存在」查询为 0 行
-- | 备份：bash scripts/backup_db.sh sp_admin_node
-- | 回滚：见文件末尾，执行 DELETE 前先 SELECT 核对命中 1 行
-- | 幂等：NOT EXISTS 保证重复执行不产生重复菜单
-- | 生效：后台退出重新登录（菜单在登录时写入 localStorage admin_menu）
-- +----------------------------------------------------------------------

SET NAMES utf8mb4;

-- ① dry-run：父节点应为 1 行（id=10 / 用户）；已存在查询应为 0 行
SELECT id, pid, name, component FROM sp_admin_node WHERE id = 10;
SELECT id, pid, name, path, component FROM sp_admin_node
WHERE component = 'userLog/index' OR path = '/userLog/index';

START TRANSACTION;

-- ② 插入可见叶子：挂 pid=10（用户），sort=6 排在「用户等级」之后
INSERT INTO `sp_admin_node`
  (`pid`, `type`, `name`, `path`, `icon`, `auth`, `component`, `is_menu`, `hidden`, `sort`, `status`, `create_time`, `update_time`)
SELECT 10, 'system', '用户日志', '/userLog/index', 'el-icon-Memo',
       'userLog/index', 'userLog/index', 2, 2, 6, 1, NOW(), NOW()
FROM DUAL
WHERE NOT EXISTS (
  SELECT 1 FROM (SELECT id FROM `sp_admin_node`
                 WHERE component = 'userLog/index' OR path = '/userLog/index') t
);

-- ③ 图标修正：icon 必须在 utils/icon.js 白名单内，Tickets 不生效，Memo 才渲染
UPDATE `sp_admin_node` SET `icon` = 'el-icon-Memo', `update_time` = NOW()
WHERE `component` = 'userLog/index' AND `icon` <> 'el-icon-Memo';

-- ④ 校验：应返回 1 行且 icon=el-icon-Memo；0 行说明父节点没找到，立即 ROLLBACK
SELECT id, pid, name, path, auth, component, icon, is_menu, hidden, sort, status
FROM sp_admin_node WHERE component = 'userLog/index';

COMMIT;

-- ⑤ 非超管角色授权（role_id=1 跳过）：把上面查到的 id 数字填进下面两处再执行
-- UPDATE sp_admin_role SET role_node = CONCAT(role_node, ',', 上面查到的id)
-- WHERE id = 2 AND FIND_IN_SET(上面查到的id, role_node) = 0;

-- 回滚（先执行 ④ 的 SELECT 核对命中 1 行，再执行 DELETE）：
-- DELETE FROM sp_admin_node WHERE component = 'userLog/index' AND auth = 'userLog/index';
