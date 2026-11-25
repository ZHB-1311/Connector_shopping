-- 只读预检：新增「网站 → 新闻文章」菜单前的三项确认
-- 执行库：nshop_tp8_v2（docker 容器 mysql8-new）
-- 解读：① 应返回 id=66、名称「网站」；② 应返回空；③ 看现有行业新闻的 status 取值（前台只显示 0）
SELECT id, pid, name, path FROM sp_admin_node WHERE id = 66;

SELECT id, pid, name, path, auth, component
FROM sp_admin_node
WHERE component = 'newsArticle/index' OR path = '/newsArticle/index' OR name = '新闻文章';

SELECT status, COUNT(*) AS cnt FROM sp_article WHERE cate_id = 2 GROUP BY status ORDER BY status;
