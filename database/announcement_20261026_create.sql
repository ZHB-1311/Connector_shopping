-- ============================================================
-- 商城公告模块（2026-10-26）
-- 表：sp_announcement + 后台菜单节点
-- 执行库：nshop_tp8_v2（docker mysql8-new:3307）
-- 回滚：database/announcement_20261026_rollback.sql
-- ============================================================

CREATE TABLE IF NOT EXISTS `sp_announcement` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '公告ID',
  `title` text NOT NULL COMMENT '公告标题',
  `content` longtext COMMENT '富文本正文（已做白名单清洗）',
  `is_top` tinyint unsigned NOT NULL DEFAULT '0' COMMENT '置顶：0否 1是',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '首次发布时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '最近更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_top_time` (`is_top`, `create_time`, `id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='商城公告表';

INSERT INTO `sp_admin_node`
  (`pid`, `type`, `name`, `path`, `icon`, `auth`, `component`, `is_menu`, `hidden`, `sort`, `status`, `create_time`, `update_time`)
SELECT 66, 'system', '商城公告', '/announcement/index', '', 'announcement/index', 'announcement/index', 2, 2, 3, 1, NOW(), NOW()
FROM DUAL
WHERE NOT EXISTS (
  SELECT 1 FROM `sp_admin_node` WHERE `component` = 'announcement/index'
);
