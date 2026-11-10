-- +----------------------------------------------------------------------
-- | 装修块统一表 sp_decoration：把「热门店铺 / 热门推荐 / 品牌专区 / 首页轮播图」
-- | 四块前台展示位统一收进一张表管理，用 position 区分：
-- |   1=热门店铺(/store)  2=热门推荐(/store/type)
-- |   3=品牌专区(/partner) 4=首页轮播图(首页 PC 端)
-- | sub_position 仅首页轮播用（1=小程序 2=PC）。
-- +----------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `sp_decoration` (
  `id`           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `position`     TINYINT UNSIGNED NOT NULL DEFAULT 1 COMMENT '1热门店铺 2热门推荐 3品牌专区 4首页轮播',
  `sub_position` TINYINT UNSIGNED NOT NULL DEFAULT 2 COMMENT '仅首页轮播用:1小程序 2PC',
  `name`         VARCHAR(200) NOT NULL DEFAULT '' COMMENT '名称/描述(可选展示)',
  `pic_url`      VARCHAR(500) NOT NULL DEFAULT '' COMMENT '图片/logo地址',
  `target_url`   VARCHAR(500) NOT NULL DEFAULT '' COMMENT '点击跳转链接',
  `sort`         INT NOT NULL DEFAULT 0 COMMENT '排序值,越大越靠前',
  `status`       TINYINT NOT NULL DEFAULT 1 COMMENT '1启用 0停用',
  `create_time`  INT NOT NULL DEFAULT 0,
  `update_time`  INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_position` (`position`,`status`,`sort`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='装修块-Logo墙/轮播统一表';

-- +----------------------------------------------------------------------
-- | 后台菜单：挂在「网站」分组下，与「网站轮播」同级（取其 pid）。
-- | 注意 menuTree 的取数条件是 status=1 且 is_menu=2；hidden=2 才是「可见」。
-- | path 必须带前导斜杠：动态路由会剥掉它注册，但侧边栏是拿 path 直接 router.push，
-- | 少了斜杠会变成相对当前路由跳转（跳到 /xxx/decoration/index）。
-- | 幂等：已存在同 component 的节点就不再插，重复执行安全。
-- +----------------------------------------------------------------------
INSERT INTO `sp_admin_node`
  (`pid`, `name`, `auth`, `path`, `icon`, `component`, `hidden`, `is_menu`, `status`, `sort`)
SELECT
  p.pid,                                  -- 与「网站轮播」同父，即「网站」分组
  'Logo墙管理',
  'decoration/index',                      -- 权限串：与其它节点同口径（不带 admin/ 前缀），
                                           -- 否则 resolveEndpoint 会拼成 /admin/admin/... 且角色鉴权 key 对不上
  '/decoration/index',                    -- 侧边栏直接用它 push，必须有前导斜杠
  'Picture',                              -- 图标
  'decoration/index',                     -- 前端 customScreens 的 key
  2,                                      -- hidden=2 表示菜单可见
  2,                                      -- is_menu=2 才是菜单项
  1,
  50
FROM `sp_admin_node` p
WHERE p.component = 'slider/index'
  AND (SELECT COUNT(*) FROM (SELECT id FROM `sp_admin_node` WHERE component = 'decoration/index') t) = 0
LIMIT 1;
