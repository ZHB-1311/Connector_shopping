-- ---------------------------------------------------------------------------
-- 电子元件交易模块 V1.2.1（用户出售 + 收藏/屏蔽/统计/后台治理）
-- 文档：docs/prd/电子元件交易模块-PRD.md
--
-- 执行（服务器，docker mysql8-new / 库 nshop_tp8_v2）：
--   docker exec -i mysql8-new mysql -uroot -p"$P" nshop_tp8_v2 < market_20261017_v12.sql
-- 执行前备份：
--   docker exec mysql8-new mysqldump -uroot -p"$P" nshop_tp8_v2 \
--     sp_supply sp_purchase sp_purchase_contact sp_goods_cate sp_user_collection \
--     | gzip > /www/wwwroot/backups/new.dzyjzj.com/database/market_v12_before_$(date +%Y%m%d_%H%M%S).sql.gz
-- 回滚：market_20261017_v12_rollback.sql（删新表/新列/新菜单）
--
-- 说明：线上 sp_supply 仅 22 行、sp_purchase 23 行、sp_purchase_contact 44 行，
--       新增列全部可空或带默认值，向后兼容旧代码。
-- ---------------------------------------------------------------------------

-- 强制按 utf8mb4 解释脚本内容（否则 mysql 客户端默认 latin1 会把中文菜单名写坏）
SET NAMES utf8mb4;

-- 1. 用户出售：sp_supply 新增列 ---------------------------------------------
ALTER TABLE `sp_supply`
  ADD COLUMN `quote_type` tinyint NOT NULL DEFAULT 1 COMMENT '报价方式 1单价/2整批总价/3面议' AFTER `price`,
  ADD COLUMN `price_unit` varchar(10) NOT NULL DEFAULT '' COMMENT '计价单位（单价方式）' AFTER `quote_type`,
  ADD COLUMN `partial_trade` tinyint NOT NULL DEFAULT 0 COMMENT '是否接受部分交易 0整批/1可部分' AFTER `num`,
  ADD COLUMN `min_qty` int unsigned NOT NULL DEFAULT 0 COMMENT '最低起订量（可部分时有效）' AFTER `partial_trade`,
  ADD COLUMN `tech_files` text NULL COMMENT '技术资料 JSON [{url,name}]' AFTER `pics`,
  ADD COLUMN `ref_goods_id` int NOT NULL DEFAULT 0 COMMENT '参考商品 sp_goods.id' AFTER `tech_files`,
  ADD COLUMN `views` int unsigned NOT NULL DEFAULT 0 COMMENT '浏览量（累计，不去重）' AFTER `status`,
  ADD COLUMN `collect_count` int unsigned NOT NULL DEFAULT 0 COMMENT '收藏数' AFTER `views`,
  ADD COLUMN `sold_time` datetime DEFAULT NULL COMMENT '标记售出时间' AFTER `collect_count`,
  ADD COLUMN `off_time` datetime DEFAULT NULL COMMENT '下架时间' AFTER `sold_time`,
  ADD COLUMN `off_by` tinyint NOT NULL DEFAULT 0 COMMENT '下架人 1用户/2管理员' AFTER `off_time`,
  ADD COLUMN `off_reason` varchar(255) NOT NULL DEFAULT '' COMMENT '下架原因' AFTER `off_by`;

ALTER TABLE `sp_supply`
  ADD KEY `idx_market` (`status`, `cate_id`, `id`),
  ADD KEY `idx_uid_status` (`uid`, `status`, `id`),
  ADD KEY `idx_views` (`views`),
  ADD KEY `idx_sku` (`sku`);

-- 2. 用户求购：sp_purchase 新增列 -------------------------------------------
ALTER TABLE `sp_purchase`
  ADD COLUMN `unit` varchar(10) NOT NULL DEFAULT '个' COMMENT '数量单位' AFTER `qty`,
  ADD COLUMN `tech_files` text NULL COMMENT '技术资料 JSON [{url,name}]' AFTER `pics`,
  ADD COLUMN `views` int unsigned NOT NULL DEFAULT 0 COMMENT '浏览量（累计，不去重）' AFTER `status`,
  ADD COLUMN `collect_count` int unsigned NOT NULL DEFAULT 0 COMMENT '收藏数' AFTER `views`,
  ADD COLUMN `off_time` datetime DEFAULT NULL COMMENT '下架时间' AFTER `recycle_time`,
  ADD COLUMN `off_by` tinyint NOT NULL DEFAULT 0 COMMENT '下架人 1用户/2管理员' AFTER `off_time`,
  ADD COLUMN `off_reason` varchar(255) NOT NULL DEFAULT '' COMMENT '下架原因' AFTER `off_by`;

ALTER TABLE `sp_purchase`
  ADD KEY `idx_views` (`views`);

-- 3. 分类：交易模块开关 ------------------------------------------------------
ALTER TABLE `sp_goods_cate`
  ADD COLUMN `market_enabled` tinyint NOT NULL DEFAULT 1 COMMENT '可用于交易模块分类 1是/0否' AFTER `status`,
  ADD COLUMN `market_pic_required` tinyint NOT NULL DEFAULT 0 COMMENT '该分类发布出售/求购时图片必填' AFTER `market_enabled`;

-- 4. 统一联系方式 ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `sp_market_contact` (
  `id` int NOT NULL AUTO_INCREMENT,
  `biz_type` tinyint NOT NULL DEFAULT 2 COMMENT '1求购/2出售',
  `biz_id` int NOT NULL DEFAULT 0,
  `type` tinyint NOT NULL DEFAULT 1 COMMENT '1手机/2微信/3QQ/4邮箱',
  `value` varchar(100) NOT NULL DEFAULT '',
  `is_public` tinyint NOT NULL DEFAULT 0 COMMENT '0不公开/1公开',
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_biz_type` (`biz_type`, `biz_id`, `type`),
  KEY `idx_biz` (`biz_type`, `biz_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='交易模块统一联系方式';

-- 5. 收藏（出售/求购；清仓复用 sp_user_collection）--------------------------
CREATE TABLE IF NOT EXISTS `sp_market_favorite` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL DEFAULT 0,
  `biz_type` tinyint NOT NULL DEFAULT 2 COMMENT '2出售/3求购',
  `biz_id` int NOT NULL DEFAULT 0,
  `created_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_biz` (`user_id`, `biz_type`, `biz_id`),
  KEY `idx_biz` (`biz_type`, `biz_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='交易模块收藏';

-- 6. 用户屏蔽 ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `sp_market_block` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL DEFAULT 0 COMMENT '执行屏蔽的用户',
  `blocked_user_id` int NOT NULL DEFAULT 0 COMMENT '被屏蔽用户',
  `created_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_blocked` (`user_id`, `blocked_user_id`),
  KEY `idx_blocked` (`blocked_user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='交易模块用户屏蔽';

-- 7. 账号处罚 ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `sp_market_penalty` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL DEFAULT 0,
  `type` tinyint NOT NULL DEFAULT 1 COMMENT '1限制发布/2封禁',
  `reason` varchar(255) NOT NULL DEFAULT '',
  `start_at` datetime DEFAULT NULL,
  `end_at` datetime DEFAULT NULL COMMENT 'NULL=永久',
  `operator_id` int NOT NULL DEFAULT 0,
  `revoked_at` datetime DEFAULT NULL,
  `revoke_reason` varchar(255) NOT NULL DEFAULT '',
  `created_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_user_type` (`user_id`, `type`, `revoked_at`),
  KEY `idx_end` (`end_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='交易模块账号处罚';

-- 8. 操作日志 ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `sp_market_log` (
  `id` int NOT NULL AUTO_INCREMENT,
  `operator_id` int NOT NULL DEFAULT 0,
  `operator_type` tinyint NOT NULL DEFAULT 1 COMMENT '1用户/2管理员',
  `biz_type` tinyint NOT NULL DEFAULT 1 COMMENT '1出售/2求购/3用户/4分类/5清仓',
  `biz_id` int NOT NULL DEFAULT 0,
  `action` varchar(32) NOT NULL DEFAULT '',
  `reason` varchar(255) NOT NULL DEFAULT '',
  `result` varchar(255) NOT NULL DEFAULT '',
  `created_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_operator` (`operator_id`, `created_at`),
  KEY `idx_biz` (`biz_type`, `biz_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='交易模块操作日志';

-- 9. 存量数据回填 ------------------------------------------------------------
-- 9.1 出售报价方式：price>0 → 单价；price=0 → 面议；单位空 → 个
UPDATE `sp_supply`
SET `unit` = IF(`unit` = '', '个', `unit`),
    `quote_type` = IF(`price` > 0, 1, 3),
    `price_unit` = IF(`price` > 0, IF(`unit` = '', '个', `unit`), ''),
    `partial_trade` = 0,
    `min_qty` = 0,
    `views` = 0,
    `collect_count` = 0;

-- 9.2 求购单位
UPDATE `sp_purchase` SET `unit` = '个' WHERE `unit` = '';

-- 9.3 求购联系方式 → 统一表（存量一律不公开）
INSERT IGNORE INTO `sp_market_contact` (`biz_type`,`biz_id`,`type`,`value`,`is_public`,`created_at`,`updated_at`)
SELECT 1, `request_id`, `type`, `value`, 0, NOW(), NOW() FROM `sp_purchase_contact` WHERE `value` <> '';

-- 9.4 出售联系方式 → 统一表（tel=1/wechat=2/qq=3，存量一律不公开）
INSERT IGNORE INTO `sp_market_contact` (`biz_type`,`biz_id`,`type`,`value`,`is_public`,`created_at`,`updated_at`)
SELECT 2, `id`, 1, `tel`, 0, NOW(), NOW() FROM `sp_supply` WHERE `tel` <> '';
INSERT IGNORE INTO `sp_market_contact` (`biz_type`,`biz_id`,`type`,`value`,`is_public`,`created_at`,`updated_at`)
SELECT 2, `id`, 2, `wechat`, 0, NOW(), NOW() FROM `sp_supply` WHERE `wechat` <> '';
INSERT IGNORE INTO `sp_market_contact` (`biz_type`,`biz_id`,`type`,`value`,`is_public`,`created_at`,`updated_at`)
SELECT 2, `id`, 3, `qq`, 0, NOW(), NOW() FROM `sp_supply` WHERE `qq` <> '';

-- 10. 后台菜单（挂在「供应求购」pid=293 下）---------------------------------
INSERT INTO `sp_admin_node` (`pid`,`type`,`name`,`path`,`icon`,`auth`,`component`,`is_menu`,`hidden`,`sort`,`status`,`create_time`,`update_time`)
SELECT 293,'system','交易信息管理','/market/content','','market/content','market/content',2,2,40,1,NOW(),NOW()
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sp_admin_node` WHERE `auth`='market/content' AND `pid`=293);

INSERT INTO `sp_admin_node` (`pid`,`type`,`name`,`path`,`icon`,`auth`,`component`,`is_menu`,`hidden`,`sort`,`status`,`create_time`,`update_time`)
SELECT 293,'system','交易处罚记录','/market/penalty','','market/penalty','market/penalty',2,2,41,1,NOW(),NOW()
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sp_admin_node` WHERE `auth`='market/penalty' AND `pid`=293);

INSERT INTO `sp_admin_node` (`pid`,`type`,`name`,`path`,`icon`,`auth`,`component`,`is_menu`,`hidden`,`sort`,`status`,`create_time`,`update_time`)
SELECT 293,'system','交易操作日志','/market/log','','market/log','market/log',2,2,42,1,NOW(),NOW()
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sp_admin_node` WHERE `auth`='market/log' AND `pid`=293);

INSERT INTO `sp_admin_node` (`pid`,`type`,`name`,`path`,`icon`,`auth`,`component`,`is_menu`,`hidden`,`sort`,`status`,`create_time`,`update_time`)
SELECT 293,'system','交易信息编辑','/market/edit','','market/edit','market/edit',1,1,43,1,NOW(),NOW()
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sp_admin_node` WHERE `auth`='market/edit' AND `pid`=293);

INSERT INTO `sp_admin_node` (`pid`,`type`,`name`,`path`,`icon`,`auth`,`component`,`is_menu`,`hidden`,`sort`,`status`,`create_time`,`update_time`)
SELECT 293,'system','交易信息下架/恢复','/market/off','','market/off','market/off',1,1,44,1,NOW(),NOW()
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sp_admin_node` WHERE `auth`='market/off' AND `pid`=293);

INSERT INTO `sp_admin_node` (`pid`,`type`,`name`,`path`,`icon`,`auth`,`component`,`is_menu`,`hidden`,`sort`,`status`,`create_time`,`update_time`)
SELECT 293,'system','交易信息标记售出/成交','/market/mark','','market/mark','market/mark',1,1,45,1,NOW(),NOW()
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sp_admin_node` WHERE `auth`='market/mark' AND `pid`=293);

INSERT INTO `sp_admin_node` (`pid`,`type`,`name`,`path`,`icon`,`auth`,`component`,`is_menu`,`hidden`,`sort`,`status`,`create_time`,`update_time`)
SELECT 293,'system','交易处罚保存/解除/封禁','/market/penaltySave','','market/penaltySave','market/penaltySave',1,1,46,1,NOW(),NOW()
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sp_admin_node` WHERE `auth`='market/penaltySave' AND `pid`=293);
