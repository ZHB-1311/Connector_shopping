-- ---------------------------------------------------------------------------
-- 二手市场（求购需求 + 商城自营清仓）数据库迁移
-- 文档：docs/prd/二手市场-PRD.md V1.3
-- 执行：docker exec -i mysql8-new mysql -uroot -p"$P" nshop_tp8_v2 < market_20261017.sql
-- 回滚：market_20261017_rollback.sql（先备份 sp_purchase / sp_clearance）
-- 说明：sp_purchase 线上为 MyISAM，新增列均可空或带默认值，向后兼容旧代码。
-- ---------------------------------------------------------------------------

-- 1. sp_purchase 新增列 -----------------------------------------------------
ALTER TABLE `sp_purchase`
  ADD COLUMN `product_name` varchar(255) NOT NULL DEFAULT '' COMMENT '目标商品名' AFTER `title`,
  ADD COLUMN `brand` varchar(100) NOT NULL DEFAULT '' COMMENT '品牌' AFTER `product_name`,
  ADD COLUMN `model` varchar(255) NOT NULL DEFAULT '' COMMENT '型号/规格' AFTER `brand`,
  ADD COLUMN `condition_require` tinyint NOT NULL DEFAULT 3 COMMENT '成色要求 1全新/2二手/3不限' AFTER `model`,
  ADD COLUMN `qty` int unsigned NOT NULL DEFAULT 0 COMMENT '需求数量' AFTER `condition_require`,
  ADD COLUMN `budget_min` decimal(12,2) DEFAULT NULL COMMENT '预算下限' AFTER `qty`,
  ADD COLUMN `budget_max` decimal(12,2) DEFAULT NULL COMMENT '预算上限' AFTER `budget_min`,
  ADD COLUMN `content` text NULL COMMENT '需求描述（与 note 同值）' AFTER `note`,
  ADD COLUMN `prev_status` tinyint NOT NULL DEFAULT 0 COMMENT '进回收站前状态' AFTER `status`,
  ADD COLUMN `closed_time` datetime DEFAULT NULL COMMENT '关闭时间' AFTER `prev_status`,
  ADD COLUMN `recycle_time` datetime DEFAULT NULL COMMENT '移入回收站时间' AFTER `closed_time`;

ALTER TABLE `sp_purchase`
  ADD KEY `idx_public` (`status`, `creat_time`),
  ADD KEY `idx_uid_status` (`uid`, `status`, `creat_time`),
  ADD KEY `idx_filter` (`cate_id`, `brand`, `condition_require`),
  ADD KEY `idx_budget` (`budget_min`, `budget_max`);

-- 2. 求购联系方式（公开接口永不 JOIN） --------------------------------------
CREATE TABLE IF NOT EXISTS `sp_purchase_contact` (
  `id` int NOT NULL AUTO_INCREMENT,
  `request_id` int NOT NULL DEFAULT 0 COMMENT '关联 sp_purchase.id',
  `type` tinyint NOT NULL DEFAULT 1 COMMENT '1电话/2微信/3QQ',
  `value` varchar(100) NOT NULL DEFAULT '',
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_request` (`request_id`),
  UNIQUE KEY `uk_request_type` (`request_id`, `type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='求购联系方式';

-- 3. 求购操作日志 -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `sp_purchase_log` (
  `id` int NOT NULL AUTO_INCREMENT,
  `request_id` int NOT NULL DEFAULT 0,
  `operator_id` int NOT NULL DEFAULT 0,
  `operator_role` tinyint NOT NULL DEFAULT 1 COMMENT '1用户/2管理员',
  `action` varchar(32) NOT NULL DEFAULT '' COMMENT 'create/edit/close/reopen/recycle/restore/force_delete/admin_review',
  `summary` varchar(500) NOT NULL DEFAULT '',
  `ip` varchar(50) NOT NULL DEFAULT '',
  `created_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_request` (`request_id`),
  KEY `idx_action` (`action`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='求购操作日志';

-- 4. 清仓配置 ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `sp_clearance` (
  `id` int NOT NULL AUTO_INCREMENT,
  `goods_id` int NOT NULL DEFAULT 0 COMMENT '关联 sp_goods.id',
  `discount_rate` decimal(5,4) NOT NULL DEFAULT '1.0000' COMMENT '成交价占原价比例 0.01-1',
  `reason` varchar(255) NOT NULL DEFAULT '' COMMENT '清仓原因',
  `condition_desc` varchar(255) NOT NULL DEFAULT '' COMMENT '成色说明',
  `defect_desc` varchar(500) NOT NULL DEFAULT '' COMMENT '瑕疵说明',
  `after_sales` json DEFAULT NULL COMMENT '售后规则 {return,exchange,warranty,extra}',
  `is_featured` tinyint NOT NULL DEFAULT 0 COMMENT '精选',
  `is_enabled` tinyint NOT NULL DEFAULT 1 COMMENT '启用',
  `is_show` tinyint NOT NULL DEFAULT 1 COMMENT '展示',
  `allow_purchase` tinyint NOT NULL DEFAULT 1 COMMENT '允许购买',
  `created_by` int NOT NULL DEFAULT 0,
  `updated_by` int NOT NULL DEFAULT 0,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  `deleted_at` datetime DEFAULT NULL COMMENT '解除关联（软删除）',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_goods` (`goods_id`),
  KEY `idx_list` (`is_enabled`, `is_show`, `is_featured`, `created_at`),
  KEY `idx_discount` (`discount_rate`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='自营清仓配置';

-- 5. 后台菜单节点（挂在「供应求购」pid=293 下） -----------------------------
INSERT INTO `sp_admin_node` (`pid`,`type`,`name`,`path`,`icon`,`auth`,`component`,`is_menu`,`hidden`,`sort`,`status`,`create_time`,`update_time`)
SELECT 293,'system','求购管理','/purchase/index','','purchase/index','purchase/index',2,2,10,1,NOW(),NOW()
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sp_admin_node` WHERE `auth`='purchase/index' AND `pid`=293);

INSERT INTO `sp_admin_node` (`pid`,`type`,`name`,`path`,`icon`,`auth`,`component`,`is_menu`,`hidden`,`sort`,`status`,`create_time`,`update_time`)
SELECT 293,'system','清仓管理','/clearance/index','','clearance/index','clearance/index',2,2,20,1,NOW(),NOW()
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sp_admin_node` WHERE `auth`='clearance/index' AND `pid`=293);

INSERT INTO `sp_admin_node` (`pid`,`type`,`name`,`path`,`icon`,`auth`,`component`,`is_menu`,`hidden`,`sort`,`status`,`create_time`,`update_time`)
SELECT 293,'system','清仓保存','/clearance/save','','clearance/save','clearance/save',1,1,21,1,NOW(),NOW()
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sp_admin_node` WHERE `auth`='clearance/save' AND `pid`=293);

INSERT INTO `sp_admin_node` (`pid`,`type`,`name`,`path`,`icon`,`auth`,`component`,`is_menu`,`hidden`,`sort`,`status`,`create_time`,`update_time`)
SELECT 293,'system','清仓开关','/clearance/toggle','','clearance/toggle','clearance/toggle',1,1,22,1,NOW(),NOW()
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sp_admin_node` WHERE `auth`='clearance/toggle' AND `pid`=293);

INSERT INTO `sp_admin_node` (`pid`,`type`,`name`,`path`,`icon`,`auth`,`component`,`is_menu`,`hidden`,`sort`,`status`,`create_time`,`update_time`)
SELECT 293,'system','清仓删除','/clearance/delete','','clearance/delete','clearance/delete',1,1,23,1,NOW(),NOW()
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sp_admin_node` WHERE `auth`='clearance/delete' AND `pid`=293);

INSERT INTO `sp_admin_node` (`pid`,`type`,`name`,`path`,`icon`,`auth`,`component`,`is_menu`,`hidden`,`sort`,`status`,`create_time`,`update_time`)
SELECT 293,'system','求购关闭/开放/回收/恢复/永久删除','/purchase/recycle','','purchase/recycle','purchase/recycle',1,1,30,1,NOW(),NOW()
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sp_admin_node` WHERE `auth`='purchase/recycle' AND `pid`=293);

-- 6. 存量联系方式回填（tel/qq/wechat → sp_purchase_contact）
INSERT IGNORE INTO `sp_purchase_contact` (`request_id`,`type`,`value`,`created_at`,`updated_at`)
SELECT `id`,1,`tel`,NOW(),NOW() FROM `sp_purchase` WHERE `tel` <> '';

INSERT IGNORE INTO `sp_purchase_contact` (`request_id`,`type`,`value`,`created_at`,`updated_at`)
SELECT `id`,2,`wechat`,NOW(),NOW() FROM `sp_purchase` WHERE `wechat` <> '';

INSERT IGNORE INTO `sp_purchase_contact` (`request_id`,`type`,`value`,`created_at`,`updated_at`)
SELECT `id`,3,`qq`,NOW(),NOW() FROM `sp_purchase` WHERE `qq` <> '';

-- 7. content 与 note 对齐（历史数据）
UPDATE `sp_purchase` SET `content` = `note` WHERE (`content` IS NULL OR `content` = '') AND `note` <> '';

-- 8. 清仓列表卡片字段默认配置（sp_sys_setting，type=purchase_card）
INSERT INTO `sp_sys_setting` (`type`,`text`,`key`,`value`)
SELECT 'purchase_card','求购列表卡片字段','purchase_card_fields','["image","title","category","brand_model","qty","budget","publish_time"]'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sp_sys_setting` WHERE `type`='purchase_card' AND `key`='purchase_card_fields');

-- 9. 存量求购从 product JSON 回填新列（幂等：只填空值）
UPDATE `sp_purchase` SET
  `product_name` = COALESCE(NULLIF(`product_name`, ''), NULLIF(JSON_UNQUOTE(JSON_EXTRACT(`product`, '$[0].productname')), ''), ''),
  `brand` = COALESCE(NULLIF(`brand`, ''), NULLIF(JSON_UNQUOTE(JSON_EXTRACT(`product`, '$[0].brand')), ''), ''),
  `model` = COALESCE(NULLIF(`model`, ''), NULLIF(JSON_UNQUOTE(JSON_EXTRACT(`product`, '$[0].model')), ''), ''),
  `qty` = IF(`qty` = 0, GREATEST(0, COALESCE(CAST(JSON_EXTRACT(`product`, '$[0].buynum') AS UNSIGNED), 0)), `qty`)
WHERE `product` LIKE '[%' AND JSON_VALID(`product`);
