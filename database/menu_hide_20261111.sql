-- +----------------------------------------------------------------------
-- | 隐藏两个已被「Logo墙管理」取代的后台菜单（只隐藏，不删节点、不动页面）：
-- |   id=67  网站轮播     component=slider/index  —— 首页轮播已由 sp_decoration(position=4) 接管
-- |   id=313 品牌&伙伴管理 component=partner/index —— 热门品牌已由 sp_decoration(position=3) 接管
-- |
-- | 口径：hidden 2=显示 1=隐藏（与「线材线束」id=312 的隐藏方式一致）；
-- |       is_menu 保持 2、status 保持 1，节点仍在登录菜单数据里，只是侧边栏不渲染。
-- | 生效条件：后台**退出重登**（菜单缓存在 localStorage admin_menu）。
-- | 幂等：带 hidden=2 条件，重复执行为 0 行改动。
-- | 回滚：menu_hide_20261111_rollback.sql
-- | 备份：/www/wwwroot/backups/new.dzyjzj.com/database/sp_admin_node_slider_partner_before_hide_20261111_085210.sql.gz
-- +----------------------------------------------------------------------

START TRANSACTION;

UPDATE `sp_admin_node` SET `hidden` = 1, `update_time` = NOW()
WHERE `id` = 67 AND `hidden` = 2;

UPDATE `sp_admin_node` SET `hidden` = 1, `update_time` = NOW()
WHERE `id` = 313 AND `hidden` = 2;

COMMIT;
