-- 回滚：删除本次新增的「新闻文章」菜单节点
-- 安全前提：news_article_menu_check.sql 已确认该节点原本不存在
-- 执行后需后台退出重登，localStorage 里的旧菜单缓存才会刷新
SET NAMES utf8mb4;
START TRANSACTION;

DELETE FROM `sp_admin_node`
WHERE `component` = 'newsArticle/index' AND `path` = '/newsArticle/index' AND `name` = '新闻文章';

SELECT ROW_COUNT() AS deleted_rows;
COMMIT;
