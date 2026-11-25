-- 新增后台「网站 → 新闻文章」菜单：只加一条可见叶子，复用 /admin/article/* 接口
-- 前置：先跑 news_article_menu_check.sql；备份：[本地·Git Bash] bash scripts/backup_db.sh sp_admin_node
-- 幂等：NOT EXISTS 防重复；回滚：database/news_article_menu_rollback.sql
-- 生效：后台退出重新登录（菜单缓存 localStorage admin_menu）
SET NAMES utf8mb4;
START TRANSACTION;

INSERT INTO `sp_admin_node`
  (`pid`, `type`, `name`, `path`, `icon`, `auth`, `component`, `is_menu`, `hidden`, `sort`, `status`, `create_time`, `update_time`)
SELECT 66, 'system', '新闻文章', '/newsArticle/index', 'el-icon-Notebook', 'newsArticle/index', 'newsArticle/index', 2, 2, 3, 1, NOW(), NOW()
FROM DUAL
WHERE NOT EXISTS (
  SELECT 1 FROM `sp_admin_node` WHERE `component` = 'newsArticle/index' OR `path` = '/newsArticle/index'
);

SELECT ROW_COUNT() AS inserted_rows;
COMMIT;

-- 提交后复核：应返回 1 行；返回 0 行说明节点已存在（INSERT 被 NOT EXISTS 跳过），属幂等正常情况
SELECT id, pid, name, path, auth, component, is_menu, hidden, sort, status
FROM sp_admin_node WHERE component = 'newsArticle/index';
