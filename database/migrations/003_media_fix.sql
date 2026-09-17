-- ============================================================
-- 003_media_fix.sql
-- 修正 sp_goods_media.is_main 唯一性（每个商品至多一张主图）
-- 优先级：历史字段 slider_image > 目录首图
-- ============================================================
USE `nshop_tp8_v2`;

UPDATE `sp_goods_media` SET `is_main` = 0;

UPDATE `sp_goods_media` m
JOIN (
  SELECT id FROM (
    SELECT id,
           ROW_NUMBER() OVER (
             PARTITION BY goods_id
             ORDER BY CASE WHEN source='db' AND source_field='slider_image' THEN 0 ELSE 1 END,
                      sort, id
           ) AS rn
    FROM sp_goods_media
    WHERE file_type = 'image'
  ) t WHERE t.rn = 1
) x ON m.id = x.id
SET m.is_main = 1;

INSERT INTO `schema_migrations` (`version`,`note`)
VALUES ('001_normalized_import','5.7 全量 dump 经 transform.php 规范化导入：157 表 / InnoDB / utf8mb4_0900_ai_ci')
ON DUPLICATE KEY UPDATE `note`=VALUES(`note`);

INSERT INTO `schema_migrations` (`version`,`note`)
VALUES ('003_media_fix','sp_goods_media.is_main 唯一化 + 记录 001')
ON DUPLICATE KEY UPDATE `note`=VALUES(`note`);
