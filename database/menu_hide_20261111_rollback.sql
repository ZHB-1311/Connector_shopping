-- +----------------------------------------------------------------------
-- | menu_hide_20261111.sql 的回滚：把两个菜单节点恢复为显示
-- |   id=67  网站轮播
-- |   id=313 品牌&伙伴管理
-- | 改前两行的 hidden 均为 2（见备份
-- | sp_admin_node_slider_partner_before_hide_20261111_085210.sql.gz），逐行还原：
-- +----------------------------------------------------------------------

UPDATE `sp_admin_node` SET `hidden` = 2, `update_time` = NOW() WHERE `id` = 67;
UPDATE `sp_admin_node` SET `hidden` = 2, `update_time` = NOW() WHERE `id` = 313;

-- 恢复后同样需要退出后台重登才可见
