-- ============================================================
-- 002_structural.sql
-- nshop_tp8_v2 (MySQL 8.0 / utf8mb4_0900_ai_ci) 结构性改造
-- 前置：001 = 由 5.7 全量 dump 经 transform.php 规范化导入
-- 本文件只做「补主键 / 补索引 / 日志分区 / 新增规范化表」
-- 不重命名、不删除任何现有列 —— 保证应用零改动即可切换
-- ============================================================

USE `nshop_tp8_v2`;

-- ------------------------------------------------------------
-- 1. 补主键（原表缺 PK，仅有 UNIQUE KEY 或完全没有）
-- ------------------------------------------------------------
ALTER TABLE `sp_journal`  DROP INDEX `id`, ADD PRIMARY KEY (`id`);
ALTER TABLE `sp_poster`   DROP INDEX `id`, ADD PRIMARY KEY (`id`);
ALTER TABLE `sp_order_overdue`
  ADD COLUMN `id` bigint unsigned NOT NULL AUTO_INCREMENT FIRST,
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uniq_order` (`order_id`);

-- ------------------------------------------------------------
-- 2. sp_goods 二级索引（原表除主键外 index_length = 0）
-- ------------------------------------------------------------
ALTER TABLE `sp_goods`
  ADD KEY `idx_seller`      (`seller_id`),
  ADD KEY `idx_cate`        (`cate_id`),
  ADD KEY `idx_brand`       (`brand_id`),
  ADD KEY `idx_sku`         (`sku`),
  ADD KEY `idx_spu`         (`spu`),
  ADD KEY `idx_glm`         (`glm`),
  ADD KEY `idx_list_all`    (`is_del`,`is_show`,`is_open`,`status`),
  ADD KEY `idx_seller_list` (`seller_id`,`is_del`,`is_show`,`is_open`),
  ADD KEY `idx_cate_list`   (`cate_id`,`is_del`,`is_show`,`is_open`),
  ADD KEY `idx_sort`        (`sort`,`sord`),
  ADD KEY `idx_sales`       (`sales`),
  ADD KEY `idx_views`       (`views`),
  ADD KEY `idx_price`       (`price`),
  ADD KEY `idx_create`      (`create_time`),
  ADD KEY `idx_update`      (`update_time`),
  ADD FULLTEXT KEY `ft_name_sku` (`name`,`sku`) WITH PARSER ngram;

-- ------------------------------------------------------------
-- 3. 关联表复合索引（原表只有单列索引）
-- ------------------------------------------------------------
ALTER TABLE `sp_goods_cate_relation`
  ADD KEY `idx_goods_cate` (`goods_id`,`cate_id`),
  ADD KEY `idx_cate_goods` (`cate_id`,`goods_id`);
ALTER TABLE `sp_goods_rule_value`
  ADD KEY `idx_goods_item` (`goods_id`,`item_id`);

-- ------------------------------------------------------------
-- 4. 统计/日志表分区（RANGE by id，不改主键、无外键冲突）
--    保留策略：见 docs/db/README.md「日志保留」
-- ------------------------------------------------------------
ALTER TABLE `sp_user_pv` PARTITION BY RANGE (`id`) (
  PARTITION p0    VALUES LESS THAN (100000),
  PARTITION p1    VALUES LESS THAN (500000),
  PARTITION p2    VALUES LESS THAN (2000000),
  PARTITION pmax  VALUES LESS THAN MAXVALUE
);
ALTER TABLE `sp_census_goods_detail` PARTITION BY RANGE (`id`) (
  PARTITION p0    VALUES LESS THAN (100000),
  PARTITION p1    VALUES LESS THAN (500000),
  PARTITION p2    VALUES LESS THAN (2000000),
  PARTITION pmax  VALUES LESS THAN MAXVALUE
);

-- ------------------------------------------------------------
-- 5. 新增规范化表（300k 商品时代的基础设施）
-- ------------------------------------------------------------

-- 5.1 商品媒体：取代「实时扫描 storage/public 目录」
CREATE TABLE IF NOT EXISTS `sp_goods_media` (
  `id`           bigint unsigned NOT NULL AUTO_INCREMENT,
  `goods_id`     bigint unsigned NOT NULL DEFAULT 0,
  `seller_id`    bigint unsigned NOT NULL DEFAULT 0,
  `file_type`    enum('image','pdf','cad','doc','archive','other') NOT NULL DEFAULT 'other',
  `source`       enum('db','dir') NOT NULL DEFAULT 'dir',
  `source_field` varchar(32)  NOT NULL DEFAULT ''  COMMENT '来源字段 slider_image/imglist/epdf...',
  `file_name`    varchar(255) NOT NULL DEFAULT '',
  `file_path`    varchar(500) NOT NULL DEFAULT ''  COMMENT '相对 public 的路径',
  `file_url`     varchar(500) NOT NULL DEFAULT '',
  `file_ext`     varchar(16)  NOT NULL DEFAULT '',
  `file_size`    bigint unsigned NOT NULL DEFAULT 0,
  `is_main`      tinyint(1)   NOT NULL DEFAULT 0,
  `sort`         int          NOT NULL DEFAULT 0,
  `created_at`   datetime     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_goods_type` (`goods_id`,`file_type`,`sort`),
  KEY `idx_goods_main` (`goods_id`,`is_main`,`sort`),
  KEY `idx_path`       (`file_path`(191))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='商品媒体文件';

-- 5.2 商品别名/替代型号：取代 rsku / osku 的竖线分隔字符串与 LIKE '%|x|%'
CREATE TABLE IF NOT EXISTS `sp_goods_alias` (
  `id`         bigint unsigned NOT NULL AUTO_INCREMENT,
  `goods_id`   bigint unsigned NOT NULL DEFAULT 0,
  `alias`      varchar(191) NOT NULL DEFAULT '',
  `alias_type` enum('rsku','osku','glm','other') NOT NULL DEFAULT 'other',
  `sort`       int NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_goods_alias` (`goods_id`,`alias`),
  KEY `idx_alias` (`alias`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='商品替代型号/别名';

-- 5.3 商品 SKU（规格组合）：取代 sp_goods_rule.item0~item14 的 EAV 反模式
CREATE TABLE IF NOT EXISTS `sp_goods_sku` (
  `id`              bigint unsigned NOT NULL AUTO_INCREMENT,
  `goods_id`        bigint unsigned NOT NULL DEFAULT 0,
  `seller_id`       bigint unsigned NOT NULL DEFAULT 0,
  `sku_key`         varchar(191) NOT NULL DEFAULT '' COMMENT '规格值id组合，逗号分隔',
  `spec_value_ids`  varchar(255) NOT NULL DEFAULT '',
  `spec_text`       varchar(500) NOT NULL DEFAULT '' COMMENT '规格值文本，如 6PIN/掀盖',
  `price`           decimal(12,3) NOT NULL DEFAULT 0,
  `cost_price`      decimal(12,3) NOT NULL DEFAULT 0,
  `original_price`  decimal(12,3) NOT NULL DEFAULT 0,
  `stock`           int NOT NULL DEFAULT 0,
  `sales`           int NOT NULL DEFAULT 0,
  `weight`          decimal(10,2) NOT NULL DEFAULT 0,
  `volume`          decimal(10,2) NOT NULL DEFAULT 0,
  `bar_code`        varchar(64) NOT NULL DEFAULT '',
  `spu`             varchar(64) NOT NULL DEFAULT '',
  `image`           varchar(255) NOT NULL DEFAULT '',
  `created_at`      datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`      datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_goods_key` (`goods_id`,`sku_key`),
  KEY `idx_goods` (`goods_id`),
  KEY `idx_sku`   (`sku_key`),
  KEY `idx_stock` (`stock`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='商品SKU规格组合';

-- ------------------------------------------------------------
-- 6. 迁移记录
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `schema_migrations` (
  `version`    varchar(64) NOT NULL,
  `applied_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `note`       varchar(255) NOT NULL DEFAULT '',
  PRIMARY KEY (`version`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `schema_migrations` (`version`,`note`)
VALUES ('002_structural','补主键/索引/分区 + 新增 goods_media/goods_alias/goods_sku')
ON DUPLICATE KEY UPDATE `note`=VALUES(`note`);
