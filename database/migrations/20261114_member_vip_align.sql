-- =====================================================================
-- 会员链路对齐迁移(2026-11-14)
-- 目标库:nshop_tp8_v2(docker mysql8-new:3307)
-- 背景:线上 vip 系表是老站旧结构(sp_vip_card 有 days/original_price,sp_vip_card_user 缺
--       username/order_id 等列),且缺 sp_vip_order / sp_vip_save_log / sp_vip_goods 三张表,
--       与仓库 addons/vip 代码及 docs/db/schema.sql 基线不一致,购买链路无法工作。
-- 性质:三张新表全部为空表新建;两个 ALTER 只加列不改旧列数据(两表均 0 行,零数据风险);
--       discount 列语义在注释中明确为「100=无折扣」口径(与代码一致),两表当前无数据,无兼容问题。
-- 回滚:见 20261114_member_vip_align_rollback.sql
-- 执行后需清 runtime/cache(TP 模型字段缓存)并 chown www:www
-- =====================================================================

-- 1. vip 商品价格表(基线 docs/db/schema.sql,新建空表,去掉 AUTO_INCREMENT 起始值)
CREATE TABLE IF NOT EXISTS `sp_vip_goods` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'id',
  `seller_id` int DEFAULT '0' COMMENT '所属商户id',
  `goods_id` int DEFAULT '0' COMMENT '商品id',
  `rule_id` int DEFAULT '0' COMMENT '规格id',
  `sku` varchar(191) DEFAULT '' COMMENT 'sku',
  `price` decimal(10,2) DEFAULT NULL COMMENT 'vip价格',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_goods` (`goods_id`,`sku`,`price`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci ROW_FORMAT=DYNAMIC COMMENT='vip商品价格';

-- 2. 会员购买订单表(基线 docs/db/schema.sql)
CREATE TABLE IF NOT EXISTS `sp_vip_order` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'id',
  `card_id` int DEFAULT '0' COMMENT '会员卡id',
  `order_no` varchar(32) DEFAULT '' COMMENT '订单号',
  `price` decimal(10,2) DEFAULT '0.00' COMMENT '订单价格',
  `pay_way` tinyint DEFAULT '1' COMMENT '支付方式 1:微信 2:支付宝 3:余额',
  `third_code` varchar(255) DEFAULT '' COMMENT '三方单号',
  `user_id` int DEFAULT '0' COMMENT '下单人id',
  `username` varchar(155) DEFAULT '' COMMENT '下单人名',
  `status` tinyint DEFAULT NULL COMMENT '状态 1:待支付 2:已支付 3:支付失败',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_order_no` (`order_no`,`status`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci ROW_FORMAT=DYNAMIC COMMENT='会员购买订单表';

-- 3. vip 省钱日志表(基线 docs/db/schema.sql)
CREATE TABLE IF NOT EXISTS `sp_vip_save_log` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'id',
  `order_id` int DEFAULT '0' COMMENT '关联的订单id',
  `user_id` int DEFAULT '0' COMMENT '用户id',
  `amount` decimal(10,2) DEFAULT '0.00' COMMENT '节省金额',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  KEY `save_amount` (`user_id`,`amount`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci ROW_FORMAT=DYNAMIC COMMENT='vip省钱日志';

-- 4. sp_vip_card 补齐代码所需列(旧列 days/original_price/give_points 等保留不动,代码已不使用)
ALTER TABLE `sp_vip_card`
  ADD COLUMN `valid_day` int DEFAULT '0' COMMENT '有效天数' AFTER `price`,
  ADD COLUMN `free_postage` tinyint DEFAULT '2' COMMENT '1:包邮 2:不包邮' AFTER `valid_day`,
  ADD COLUMN `integral` decimal(5,2) DEFAULT '1.00' COMMENT '积分赠送倍数' AFTER `free_postage`,
  MODIFY COLUMN `discount` decimal(5,2) DEFAULT '100.00' COMMENT '折扣:100=无折扣,95=95折(下单按此百分比减价)';

-- 5. sp_vip_card_user 补齐发卡写入所需列(代码 completeOrder/VipNotifyImpl 会写这些列)
ALTER TABLE `sp_vip_card_user`
  ADD COLUMN `username` varchar(155) DEFAULT '' COMMENT '用户名' AFTER `user_id`,
  ADD COLUMN `order_id` int DEFAULT '0' COMMENT '关联订单id' AFTER `card_id`,
  ADD COLUMN `free_postage` tinyint DEFAULT '2' COMMENT '1:包邮 2:不包邮' AFTER `order_id`,
  ADD COLUMN `discount` decimal(5,2) DEFAULT '100.00' COMMENT '折扣:100=无折扣' AFTER `free_postage`,
  ADD COLUMN `integral` decimal(5,2) DEFAULT '1.00' COMMENT '积分倍数' AFTER `discount`;
