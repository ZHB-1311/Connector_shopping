-- ============================================================
-- 2026-09-27 小程序端补全：按 new 库合并风格补建缺失表
-- 原则：不照搬 test(nshop) 旧结构；字段只保留代码实际读写项；
--       多值信息用 JSON 列合并进主表（如订单明细/地址已并入 sp_order）。
-- 回滚：见同目录 mp_20260927_rollback.sql
-- ============================================================

-- ---------- 订单链 ----------
-- 原始订单（合并支付单：一次支付对应多商户子订单，字段与 sp_order 不重叠，保留独立窄表）
CREATE TABLE IF NOT EXISTS `sp_order_original` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '原始订单id',
  `type` tinyint DEFAULT '1' COMMENT '订单类型 1:普通 2:拼团 3:秒杀 4:砍价 6:积分',
  `user_id` int DEFAULT '0' COMMENT '下单用户',
  `order_no` varchar(32) DEFAULT '' COMMENT '订单号',
  `pay_order_no` varchar(32) DEFAULT '' COMMENT '支付订单号',
  `order_price` decimal(10,2) DEFAULT '0.00' COMMENT '订单总金额',
  `pay_way` tinyint DEFAULT '1' COMMENT '支付方式 1:微信 2:支付宝 3:余额',
  `pay_price` decimal(10,2) DEFAULT '0.00' COMMENT '应付金额',
  `pay_status` tinyint DEFAULT '1' COMMENT '支付状态 1:待支付 2:已支付',
  `total_discount` decimal(10,2) DEFAULT '0.00' COMMENT '总优惠',
  `platform_coupon_discount` decimal(10,2) DEFAULT '0.00' COMMENT '平台券优惠',
  `has_vip` tinyint DEFAULT '0' COMMENT '下单时是否付费会员 1:是 0:否',
  `total_vip_discount` decimal(10,2) DEFAULT '0.00' COMMENT '会员优惠合计',
  `total_svip_discount` decimal(10,2) DEFAULT '0.00' COMMENT '付费会员优惠合计',
  `total_integral_discount` decimal(10,2) DEFAULT '0.00' COMMENT '积分抵扣合计',
  `create_time` datetime DEFAULT NULL,
  `update_time` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_pay_order_no` (`pay_order_no`),
  KEY `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='原始订单(合并支付单)';

-- 支付记录（订单支付流水）
CREATE TABLE IF NOT EXISTS `sp_order_pay_log` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_id` int DEFAULT '0' COMMENT '订单id',
  `seller_id` int DEFAULT '0' COMMENT '商户id',
  `pay_way` tinyint DEFAULT '1' COMMENT '支付方式 1:微信 2:支付宝 3:余额',
  `pay_order_no` varchar(32) DEFAULT '' COMMENT '支付订单号',
  `status` tinyint DEFAULT '1' COMMENT '1:待支付 2:已支付 7:已失效(重新发起)',
  `create_time` datetime DEFAULT NULL,
  `update_time` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_order_id` (`order_id`),
  KEY `idx_pay_order_no` (`pay_order_no`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='订单支付记录';

-- 订单状态变更日志
CREATE TABLE IF NOT EXISTS `sp_order_status_change` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_id` int DEFAULT '0' COMMENT '订单id',
  `seller_id` int DEFAULT '0' COMMENT '商户id',
  `original_status` tinyint DEFAULT '0' COMMENT '原状态',
  `new_status` tinyint DEFAULT '0' COMMENT '新状态',
  `msg` varchar(100) DEFAULT '' COMMENT '说明',
  `operator_id` int DEFAULT '0' COMMENT '操作人id 0:系统',
  `operator_name` varchar(55) DEFAULT '' COMMENT '操作人',
  `create_time` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_order_id` (`order_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='订单状态变更日志';

-- 订单快检表（超时未支付扫描）
CREATE TABLE IF NOT EXISTS `sp_order_overdue` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_id` int DEFAULT '0' COMMENT '原始订单id',
  `type` tinyint DEFAULT '1' COMMENT '订单类型',
  `overdue_time` datetime DEFAULT NULL COMMENT '超时时间点',
  `status` tinyint DEFAULT '1' COMMENT '1:待处理 2:已处理',
  `create_time` datetime DEFAULT NULL,
  `update_time` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_order_id` (`order_id`),
  KEY `idx_overdue` (`status`,`overdue_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='订单超时快检表';

-- 退款单（退货物流字段合并进本表，原拆分的退货物流表不再单列）
CREATE TABLE IF NOT EXISTS `sp_order_refund` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_id` int DEFAULT '0' COMMENT '订单id',
  `seller_id` int DEFAULT '0' COMMENT '商户id',
  `order_no` varchar(32) DEFAULT '' COMMENT '订单号',
  `refund_order_no` varchar(32) DEFAULT '' COMMENT '退款单号',
  `user_id` int DEFAULT '0' COMMENT '用户id',
  `user_name` varchar(55) DEFAULT '' COMMENT '用户名',
  `step` tinyint DEFAULT '1' COMMENT '售后步骤 1:申请 2:退货中 3:待收款',
  `refund_type` tinyint DEFAULT '1' COMMENT '退款类型 1:仅退款 2:退款退货',
  `refund_way` tinyint DEFAULT '1' COMMENT '退回方式 1:原路退回',
  `refund_price` decimal(10,2) DEFAULT '0.00' COMMENT '退款金额',
  `refund_num` int DEFAULT '0' COMMENT '退款数量',
  `refund_integral` int DEFAULT '0' COMMENT '退回积分',
  `apply_refund_reason` varchar(255) DEFAULT '' COMMENT '申请原因',
  `refund_img` varchar(1000) DEFAULT '' COMMENT '凭证图片,逗号分隔',
  `apply_refund_data` json DEFAULT NULL COMMENT '申请参数快照(含明细条目与数量)',
  `remark` varchar(255) DEFAULT '' COMMENT '用户备注',
  `status` tinyint DEFAULT '1' COMMENT '1:待审批 2:已同意 3:已拒绝 4:已退款',
  `refund_reason` varchar(255) DEFAULT '' COMMENT '拒绝原因',
  `refund_express_name` varchar(55) DEFAULT '' COMMENT '退货快递名称',
  `refund_express` varchar(55) DEFAULT '' COMMENT '退货快递单号',
  `refund_time` datetime DEFAULT NULL COMMENT '退款完成时间',
  `create_time` datetime DEFAULT NULL,
  `update_time` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_order_id` (`order_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='订单退款单';

-- 订单发货物流（追踪轨迹 JSON；退货物流并入 sp_order_refund，故仅存发货件）
CREATE TABLE IF NOT EXISTS `sp_order_express` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_id` int DEFAULT '0' COMMENT '订单id',
  `type` tinyint DEFAULT '1' COMMENT '1:发货物流 2:退货物流',
  `express` json DEFAULT NULL COMMENT '物流轨迹',
  `end_flag` tinyint DEFAULT '0' COMMENT '1:已签收/结束',
  `create_time` datetime DEFAULT NULL,
  `update_time` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_order_id` (`order_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='订单物流(轨迹)';

-- 订单评价（商户评分由本表聚合，原 sp_seller_appraise 累计表按既定方案不再建）
CREATE TABLE IF NOT EXISTS `sp_order_comment` (
  `id` int NOT NULL AUTO_INCREMENT,
  `seller_id` int DEFAULT '0' COMMENT '商户id',
  `order_id` int DEFAULT '0' COMMENT '订单id',
  `order_detail_id` int DEFAULT '0' COMMENT '明细条目id(spa_order.details 内 id)',
  `goods_id` int DEFAULT '0' COMMENT '商品id',
  `goods_name` varchar(160) DEFAULT '' COMMENT '商品名',
  `type` tinyint DEFAULT '1' COMMENT '评价类型 1:好 2:中 3:差',
  `desc_match` tinyint DEFAULT '5' COMMENT '描述相符 1-5',
  `seller_service` tinyint DEFAULT '5' COMMENT '服务态度 1-5',
  `express_service` tinyint DEFAULT '5' COMMENT '物流服务 1-5',
  `sku` varchar(200) DEFAULT '' COMMENT '规格',
  `content` varchar(500) DEFAULT '' COMMENT '评价内容',
  `pictures` varchar(1000) DEFAULT '' COMMENT '晒图,逗号分隔',
  `user_id` int DEFAULT '0' COMMENT '用户id',
  `user_name` varchar(55) DEFAULT '' COMMENT '用户名',
  `user_avatar` varchar(255) DEFAULT '' COMMENT '头像',
  `create_time` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_goods_id` (`goods_id`),
  KEY `idx_seller_id` (`seller_id`),
  KEY `idx_order_id` (`order_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='订单评价';

-- ---------- 付费会员 ----------
CREATE TABLE IF NOT EXISTS `sp_vip_card` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(55) DEFAULT '' COMMENT '会员卡名',
  `price` decimal(10,2) DEFAULT '0.00' COMMENT '售价',
  `original_price` decimal(10,2) DEFAULT '0.00' COMMENT '原价',
  `days` int DEFAULT '0' COMMENT '有效天数',
  `give_points` decimal(5,2) DEFAULT '0.00' COMMENT '购物赠送经验系数',
  `discount` decimal(5,2) DEFAULT '10.00' COMMENT '折扣(如9.50)',
  `icon` varchar(255) DEFAULT '' COMMENT '图标',
  `bg` varchar(255) DEFAULT '' COMMENT '背景图',
  `sort` int DEFAULT '0',
  `status` tinyint DEFAULT '1' COMMENT '1:启用 2:禁用',
  `is_del` tinyint DEFAULT '1' COMMENT '1:正常 2:删除',
  `create_time` datetime DEFAULT NULL,
  `update_time` datetime DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='付费会员卡配置';

CREATE TABLE IF NOT EXISTS `sp_vip_card_user` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT '0' COMMENT '用户id',
  `card_id` int DEFAULT '0' COMMENT '会员卡id',
  `order_no` varchar(32) DEFAULT '' COMMENT '购买订单号',
  `pay_price` decimal(10,2) DEFAULT '0.00' COMMENT '支付金额',
  `start_time` datetime DEFAULT NULL COMMENT '生效时间',
  `end_time` datetime DEFAULT NULL COMMENT '到期时间',
  `status` tinyint DEFAULT '1' COMMENT '1:有效 2:过期',
  `create_time` datetime DEFAULT NULL,
  `update_time` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`,`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户付费会员持有';

-- ---------- 优惠券（平台/商户券共用，领用实例单独一表） ----------
CREATE TABLE IF NOT EXISTS `sp_coupon` (
  `id` int NOT NULL AUTO_INCREMENT,
  `seller_id` int DEFAULT '0' COMMENT '商户id 0:平台券',
  `name` varchar(100) DEFAULT '' COMMENT '券名',
  `description` varchar(255) DEFAULT '' COMMENT '说明',
  `coupon_type` tinyint DEFAULT '1' COMMENT '1:平台券 2:商户券',
  `type` tinyint DEFAULT '1' COMMENT '1:满减券 2:折扣券',
  `amount` decimal(10,2) DEFAULT '0.00' COMMENT '券面金额(满减)',
  `discount` decimal(5,2) DEFAULT '10.00' COMMENT '折扣(折扣券)',
  `max_discount_amount` decimal(10,2) DEFAULT '0.00' COMMENT '折扣券最高优惠',
  `max_receive_num` int DEFAULT '1' COMMENT '每人限领',
  `is_limit_num` tinyint DEFAULT '2' COMMENT '是否限量 1:是 2:否',
  `total_num` int DEFAULT '0' COMMENT '发放总量',
  `received_num` int DEFAULT '0' COMMENT '已领取',
  `used_num` int DEFAULT '0' COMMENT '已使用',
  `validity_type` tinyint DEFAULT '1' COMMENT '有效期 1:固定区间 2:领后N天',
  `start_time` datetime DEFAULT NULL COMMENT '生效时间',
  `end_time` datetime DEFAULT NULL COMMENT '失效时间',
  `receive_useful_day` int DEFAULT '0' COMMENT '领后有效天数',
  `is_threshold` tinyint DEFAULT '2' COMMENT '是否门槛 1:有 2:无',
  `threshold_amount` decimal(10,2) DEFAULT '0.00' COMMENT '门槛金额',
  `use_type` tinyint DEFAULT '1' COMMENT '使用范围 1:全部商品 2:限定商品',
  `join_goods` tinyint DEFAULT '1' COMMENT '1:通用券 2:商品券',
  `share_percent` decimal(5,2) DEFAULT '0.00' COMMENT '分享比例',
  `sort` int DEFAULT '0',
  `status` tinyint DEFAULT '1' COMMENT '1:启用 2:停用 3:过期',
  `is_del` tinyint DEFAULT '1' COMMENT '1:正常 2:删除',
  `create_time` datetime DEFAULT NULL,
  `update_time` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_status` (`status`),
  KEY `idx_seller_id` (`seller_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='优惠券';

CREATE TABLE IF NOT EXISTS `sp_coupon_goods` (
  `id` int NOT NULL AUTO_INCREMENT,
  `coupon_id` int DEFAULT '0' COMMENT '券id',
  `seller_id` int DEFAULT '0' COMMENT '商户id',
  `goods_id` int DEFAULT '0' COMMENT '商品id',
  `create_time` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_coupon_id` (`coupon_id`),
  KEY `idx_goods_id` (`goods_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='优惠券限定商品';

CREATE TABLE IF NOT EXISTS `sp_coupon_receive_log` (
  `id` int NOT NULL AUTO_INCREMENT,
  `coupon_id` int DEFAULT '0' COMMENT '券id',
  `coupon_name` varchar(100) DEFAULT '' COMMENT '券名(冗余)',
  `seller_id` int DEFAULT '0' COMMENT '商户id',
  `type` tinyint DEFAULT '1' COMMENT '券类型',
  `user_id` int DEFAULT '0' COMMENT '用户id',
  `user_name` varchar(55) DEFAULT '' COMMENT '用户名',
  `code` varchar(32) DEFAULT '' COMMENT '券码(核销用,每实例唯一)',
  `status` tinyint DEFAULT '1' COMMENT '1:未使用 2:已使用 3:已过期',
  `source` tinyint DEFAULT '1' COMMENT '来源',
  `start_time` datetime DEFAULT NULL COMMENT '可用开始',
  `end_time` datetime DEFAULT NULL COMMENT '可用截止',
  `receive_time` datetime DEFAULT NULL COMMENT '领取时间',
  `use_time` datetime DEFAULT NULL COMMENT '使用时间',
  `used_time` datetime DEFAULT NULL COMMENT '使用时间(旧字段)',
  `order_id` int DEFAULT '0' COMMENT '使用的订单id',
  `create_time` datetime DEFAULT NULL,
  `update_time` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_code` (`code`),
  KEY `idx_user_id` (`user_id`,`status`),
  KEY `idx_coupon_id` (`coupon_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户领券记录';

-- ---------- 用户侧 ----------
CREATE TABLE IF NOT EXISTS `sp_user_balance_recharge` (
  `id` int NOT NULL AUTO_INCREMENT,
  `recharge_no` varchar(32) DEFAULT '' COMMENT '充值单号',
  `pay_no` varchar(32) DEFAULT '' COMMENT '支付单号',
  `user_id` int DEFAULT '0' COMMENT '用户id',
  `username` varchar(55) DEFAULT '' COMMENT '用户名',
  `amount` decimal(10,2) DEFAULT '0.00' COMMENT '充值金额',
  `pay_way` tinyint DEFAULT '1' COMMENT '1:微信 2:支付宝',
  `status` tinyint DEFAULT '1' COMMENT '1:待支付 2:成功 3:取消',
  `create_time` datetime DEFAULT NULL,
  `update_time` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_pay_no` (`pay_no`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='余额充值单';

CREATE TABLE IF NOT EXISTS `sp_user_experience_log` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT '0' COMMENT '用户id',
  `experience` int DEFAULT '0' COMMENT '变更经验值',
  `order_id` int DEFAULT '0' COMMENT '关联订单',
  `order_code` varchar(32) DEFAULT '' COMMENT '订单号',
  `remark` varchar(100) DEFAULT '' COMMENT '说明',
  `create_time` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='经验值日志(付费会员体系)';

CREATE TABLE IF NOT EXISTS `sp_user_footprint` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT '0' COMMENT '用户id',
  `goods_id` int DEFAULT '0' COMMENT '商品id',
  `date` date DEFAULT NULL COMMENT '浏览日期(当日去重)',
  `create_time` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_user_date` (`user_id`,`date`),
  KEY `idx_user_goods` (`user_id`,`goods_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户足迹';

CREATE TABLE IF NOT EXISTS `sp_seller_pre_settle` (
  `id` int NOT NULL AUTO_INCREMENT,
  `seller_id` int DEFAULT '0' COMMENT '商户id',
  `order_id` int DEFAULT '0' COMMENT '订单id',
  `amount` decimal(10,2) DEFAULT '0.00' COMMENT '待结算金额',
  `settle_time` datetime DEFAULT NULL COMMENT '计划结算时间(7天冻结)',
  `status` tinyint DEFAULT '1' COMMENT '1:冻结中 2:已结算',
  `create_time` datetime DEFAULT NULL,
  `update_time` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_seller_id` (`seller_id`,`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='商户预结算';

-- ---------- 运费模板（空表即可：无模板数据时按 0 运费处理） ----------
CREATE TABLE IF NOT EXISTS `sp_shipping_templates` (
  `id` int NOT NULL AUTO_INCREMENT,
  `seller_id` int DEFAULT '0' COMMENT '商户id 0:平台',
  `name` varchar(100) DEFAULT '' COMMENT '模板名',
  `type` tinyint DEFAULT '1' COMMENT '计价 1:按件 2:按重 3:按体积',
  `is_del` tinyint DEFAULT '1' COMMENT '1:正常 2:删除',
  `create_time` datetime DEFAULT NULL,
  `update_time` datetime DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='运费模板';

CREATE TABLE IF NOT EXISTS `sp_shipping_templates_region` (
  `id` int NOT NULL AUTO_INCREMENT,
  `tpl_id` int DEFAULT '0' COMMENT '模板id',
  `province_id` int DEFAULT '0' COMMENT '省id 0:全国',
  `city_id` int DEFAULT '0' COMMENT '市id 0:全省',
  `first_num` decimal(10,2) DEFAULT '1.00' COMMENT '首件/重/体积',
  `first_price` decimal(10,2) DEFAULT '0.00' COMMENT '首费',
  `add_num` decimal(10,2) DEFAULT '1.00' COMMENT '续件/重/体积步长',
  `add_price` decimal(10,2) DEFAULT '0.00' COMMENT '续费',
  `create_time` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_tpl_id` (`tpl_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='运费模板区域价格';

-- ---------- 秒杀插件（空表即优雅降级为空列表；分销(agent)未启用故不建） ----------
CREATE TABLE IF NOT EXISTS `sp_seckill_time` (
  `id` int NOT NULL AUTO_INCREMENT,
  `start_hour` tinyint DEFAULT '0' COMMENT '开始小时(0-23)',
  `continue_hour` tinyint DEFAULT '1' COMMENT '持续小时',
  `sort` int DEFAULT '0' COMMENT '排序',
  `status` tinyint DEFAULT '1' COMMENT '1:启用 2:禁用',
  `is_del` tinyint DEFAULT '1' COMMENT '1:正常 2:删除',
  `create_time` datetime DEFAULT NULL,
  `update_time` datetime DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='秒杀场次';

CREATE TABLE IF NOT EXISTS `sp_seckill_activity` (
  `id` int NOT NULL AUTO_INCREMENT,
  `seller_id` int DEFAULT '0' COMMENT '商户id',
  `goods_id` int DEFAULT '0' COMMENT '商品id',
  `goods_rule` tinyint DEFAULT '1' COMMENT '参与规格 1:全部 2:部分',
  `seckill_goods_rule` json DEFAULT NULL COMMENT '参与规格明细',
  `pic` varchar(255) DEFAULT '' COMMENT '活动图',
  `name` varchar(160) DEFAULT '' COMMENT '活动名(默认商品名)',
  `original_price` decimal(10,2) DEFAULT '0.00' COMMENT '原价',
  `seckill_price` decimal(10,2) DEFAULT '0.00' COMMENT '秒杀价',
  `once_buy_num` int DEFAULT '1' COMMENT '每人限购',
  `sort` int DEFAULT '0' COMMENT '排序',
  `stock` int DEFAULT '0' COMMENT '活动库存',
  `sales` int DEFAULT '0' COMMENT '已售',
  `seckill_time_id` int DEFAULT '0' COMMENT '场次id',
  `start_time` datetime DEFAULT NULL,
  `end_time` datetime DEFAULT NULL,
  `check_status` tinyint DEFAULT '1' COMMENT '审核 1:待审 2:通过 3:拒绝',
  `status` tinyint DEFAULT '1' COMMENT '1:未开始 2:进行中 3:已结束 4:手动结束',
  `is_show` tinyint DEFAULT '1' COMMENT '1:显示 2:隐藏',
  `is_del` tinyint DEFAULT '1' COMMENT '1:正常 2:删除',
  `create_time` datetime DEFAULT NULL,
  `update_time` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_goods_id` (`goods_id`),
  KEY `idx_time` (`seckill_time_id`,`check_status`,`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='秒杀活动';

CREATE TABLE IF NOT EXISTS `sp_seckill_activity_goods` (
  `id` int NOT NULL AUTO_INCREMENT,
  `activity_id` int DEFAULT '0' COMMENT '活动id',
  `goods_id` int DEFAULT '0' COMMENT '商品id',
  `goods_price` decimal(10,2) DEFAULT '0.00' COMMENT '原规格价',
  `image` varchar(255) DEFAULT '' COMMENT '规格图',
  `seckill_price` decimal(10,2) DEFAULT '0.00' COMMENT '秒杀价',
  `sku` varchar(200) DEFAULT '' COMMENT '规格key',
  `stock` int DEFAULT '0' COMMENT '规格库存',
  `sales` int DEFAULT '0' COMMENT '已售',
  `create_time` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_activity_id` (`activity_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='秒杀活动规格';

CREATE TABLE IF NOT EXISTS `sp_seckill_order` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_id` int DEFAULT '0' COMMENT '订单id',
  `seller_id` int DEFAULT '0' COMMENT '商户id',
  `user_id` int DEFAULT '0' COMMENT '用户id',
  `seckill_id` int DEFAULT '0' COMMENT '秒杀活动id',
  `create_time` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_order_id` (`order_id`),
  KEY `idx_seckill_id` (`seckill_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='秒杀订单关联';
