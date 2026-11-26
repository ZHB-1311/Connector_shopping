-- +----------------------------------------------------------------------
-- | 新增：后台「网站 → 热销品牌」菜单节点，管理 sp_hot_brand（nshop_tp8_v2）
-- | 前端：frontend/admin/src/views/hotBrand/index.vue
-- |       frontend/admin/src/screens/customScreens.js 登记 component=hotBrand/index
-- | 后端：app/admin/controller/HotBrand.php（index/add/edit/del）
-- | 前置：先跑 SELECT 查重，确认 component='hotBrand/index' 为 0 行
-- | 备份：bash scripts/backup_db.sh sp_admin_node
-- | 回滚：见文件末尾；执行 DELETE 前先 SELECT 核对命中 1 行
-- | 幂等：NOT EXISTS 保证重复执行不产生重复菜单
-- | 生效：后台退出重新登录（菜单在登录时写入 localStorage admin_menu）
-- +----------------------------------------------------------------------

SET NAMES utf8mb4;
START TRANSACTION;

-- 挂在「网站」分组下，与「网站轮播」同级；path 必须有前导斜杠，侧边栏直接 push 它
INSERT INTO `sp_admin_node`
  (`pid`, `type`, `name`, `path`, `icon`, `auth`, `component`, `is_menu`, `hidden`, `sort`, `status`, `create_time`, `update_time`)
SELECT
  p.pid, 'system', '热销品牌', '/hotBrand/index', 'Star',
  'hotBrand/index', 'hotBrand/index', 2, 2, 49, 1, NOW(), NULL
FROM `sp_admin_node` p
WHERE p.component = 'slider/index'
  AND NOT EXISTS (
    SELECT 1 FROM (SELECT id FROM `sp_admin_node` WHERE component = 'hotBrand/index') t
  )
LIMIT 1;

-- 校验：应返回 1 行；0 行说明父节点没找到或节点已存在，请立即 ROLLBACK
SELECT id, pid, name, path, component, auth, is_menu, hidden, status
FROM sp_admin_node WHERE component = 'hotBrand/index';
COMMIT;

-- 回滚（需要撤菜单时执行，先把下面 SELECT 换成上面同款 SELECT 核对命中 1 行）：
-- DELETE FROM sp_admin_node WHERE component = 'hotBrand/index' AND auth = 'hotBrand/index';
