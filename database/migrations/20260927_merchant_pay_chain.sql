-- ============================================================
-- 2026-09-27 商户链路 + 支付链路补全（按 new 库合并风格，不照搬 test 旧结构）
-- 原则：
--   1) 订单明细/收货地址已合并进 sp_order.details / sp_order.address JSON 列，
--      不再建 sp_order_detail / sp_order_address；
--   2) 运费模板区域价格合并进 sp_shipping_templates.regions JSON 列，
--      不再建 sp_shipping_templates_region（PostageTrait/ShippingService 已适配）；
--   3) 商户评分聚合由 sp_order_comment 实时 AVG 得出，不建 sp_seller_appraise；
--   4) 其余为工作流/账务实体，保留窄表（退款、结算、提现、日志、角色等）。
-- 执行：mysql -h127.0.0.1 -P3307 -uroot -p nshop_tp8_v2 < 本文件
-- 回滚：见同文件末尾注释（仅 DROP 新建空表，不影响既有数据）
-- 同步代码：见 git 提交「商户链路与支付链路改造」（app/traits/OrderItemsHelper.php 等）
-- ============================================================

-- ---------- 支付链路 ----------

-- 原始聚合订单（一次支付拆多商户子订单的父单）
CREATE TABLE IF NOT EXISTS `sp_order_original` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'id',
  `type` tinyint DEFAULT '1' COMMENT '订单类型 1:普通订单 2:拼团订单 3:秒杀订单 4:砍价订单',
  `user_id` int DEFAULT '0' COMMENT '下单用户id',
  `order_no` varchar(32) DEFAULT '' COMMENT '订单号',
  `pay_order_no` varchar(32) DEFAULT '' COMMENT '支付单号',
  `order_price` decimal(10,2) DEFAULT '0.00' COMMENT '订单金额',
  `pay_way` tinyint DEFAULT '1' COMMENT '支付方式 1:微信 2:支付宝 3:余额',
  `pay_price` decimal(10,2) DEFAULT '0.00' COMMENT '实际支付金额',
  `pay_status` tinyint DEFAULT '1' COMMENT '支付状态 1:待支付 2:已支付',
  `total_discount` decimal(10,2) DEFAULT '0.00' COMMENT '累计抵扣',
  `platform_coupon_discount` decimal(10,2) DEFAULT '0.00' COMMENT '平台优惠券抵扣',
  `has_vip` tinyint DEFAULT '2' COMMENT '是否拥有超级vip 1:有 2:没有',
  `total_vip_discount` decimal(10,2) DEFAULT '0.00' COMMENT '普通vip的抵扣金额',
  `total_svip_discount` decimal(10,2) DEFAULT '0.00' COMMENT 'svip抵扣金额',
  `total_integral_discount` decimal(10,2) DEFAULT '0.00' COMMENT '积分抵扣金额',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `uniq_pay_order_no` (`pay_order_no`),
  KEY `idx_status` (`user_id`,`pay_status`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci ROW_FORMAT=DYNAMIC COMMENT='原始聚合订单';

-- 订单支付记录（创建/重新支付/支付成功/退款 流水）
CREATE TABLE IF NOT EXISTS `sp_order_pay_log` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '日志id',
  `order_id` int DEFAULT '0' COMMENT '订单id',
  `seller_id` int DEFAULT '0' COMMENT '所属商户id',
  `pay_way` tinyint DEFAULT '1' COMMENT '1:微信 2:支付宝 3:余额',
  `pay_order_no` varchar(64) DEFAULT '' COMMENT '支付订单号',
  `status` tinyint DEFAULT '1' COMMENT '1:待支付 2:已支付 3:已退款 4:部分退款 5:部分支付 6:支付异常 7:重新支付',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_order_id` (`order_id`) USING BTREE,
  KEY `idx_pay_no` (`pay_order_no`) USING BTREE,
  KEY `idx_status` (`status`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci ROW_FORMAT=DYNAMIC COMMENT='订单支付记录';

-- 订单状态变更历史
CREATE TABLE IF NOT EXISTS `sp_order_status_change` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '自增id',
  `order_id` int unsigned DEFAULT '0' COMMENT '订单id',
  `seller_id` int DEFAULT '0' COMMENT '所属商户id',
  `original_status` int DEFAULT '0' COMMENT '原始状态',
  `new_status` int DEFAULT '0' COMMENT '最新状态',
  `msg` text COMMENT '操作描述',
  `operator_id` int unsigned DEFAULT '0' COMMENT '操作人id 0:系统',
  `operator_name` varchar(60) DEFAULT '' COMMENT '操作人姓名',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_order_id` (`order_id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci ROW_FORMAT=DYNAMIC COMMENT='订单状态历史记录';

-- 订单超时快检表（定时取消未支付；注意 order_id 在订单/充值两个 id 空间复用，不可加唯一键）
CREATE TABLE IF NOT EXISTS `sp_order_overdue` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `order_id` int NOT NULL COMMENT '订单id(普通订单=original_id, 余额充值=充值单id)',
  `seller_id` int DEFAULT '0' COMMENT '所属商户的id',
  `type` tinyint DEFAULT '1' COMMENT '1:普通 2:拼团 3:秒杀 4:砍价 5:余额充值 6:积分支付',
  `overdue_time` datetime DEFAULT NULL COMMENT '过期时间',
  PRIMARY KEY (`id`),
  KEY `idx_order` (`order_id`,`type`),
  KEY `idx_overdue` (`overdue_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='订单过期快检表';

-- 退款单（退哪些明细/数量存 apply_refund_data JSON，不再关联 order_detail）
CREATE TABLE IF NOT EXISTS `sp_order_refund` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'id',
  `order_id` int DEFAULT '0' COMMENT '订单表ID',
  `seller_id` int DEFAULT '0' COMMENT '所属商户id',
  `order_type` tinyint DEFAULT '1' COMMENT '订单类型 1:普通 2:拼团 3:秒杀 4:砍价',
  `order_no` varchar(32) DEFAULT '' COMMENT '订单号',
  `refund_order_no` varchar(32) DEFAULT '' COMMENT '退款订单号',
  `user_id` int DEFAULT '0' COMMENT '用户UID',
  `user_name` varchar(155) DEFAULT '' COMMENT '用户名',
  `step` tinyint DEFAULT '2' COMMENT '步骤号',
  `refund_type` tinyint DEFAULT '1' COMMENT '退款申请类型 1:仅退款 2:退货退款',
  `refund_way` tinyint DEFAULT '1' COMMENT '退款方式 1:整单退 2:退部分',
  `refund_num` int DEFAULT '0' COMMENT '退款件数',
  `refund_price` decimal(10,2) DEFAULT '0.00' COMMENT '申请退款金额',
  `refunded_price` decimal(10,2) DEFAULT '0.00' COMMENT '已退款金额',
  `refund_integral` int DEFAULT '0' COMMENT '退款返还积分',
  `refund_phone` varchar(32) DEFAULT '' COMMENT '退款电话',
  `refund_express` varchar(100) DEFAULT '' COMMENT '退货快递单号',
  `refund_express_name` varchar(255) DEFAULT '' COMMENT '退货快递名称',
  `apply_refund_reason` varchar(255) DEFAULT '' COMMENT '申请退款原因',
  `refund_img` text COMMENT '退款凭证图片',
  `unrefund_reason` varchar(255) DEFAULT '' COMMENT '不同意退款的原因',
  `remark` varchar(255) DEFAULT '' COMMENT '备注',
  `refunded_time` datetime DEFAULT NULL COMMENT '处理时间',
  `apply_refund_data` text COMMENT '退款商品信息(JSON, 含明细条目id与数量)',
  `status` tinyint DEFAULT '1' COMMENT '状态 1:待审批 2:通过 3:拒绝 4:取消',
  `third_return_msg` text COMMENT '第三方支付返回信息',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_order` (`order_id`,`status`) USING BTREE,
  KEY `idx_user` (`user_id`,`order_id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci ROW_FORMAT=DYNAMIC COMMENT='订单退款表';

-- 订单物流轨迹（发货轨迹 JSON；退货物流走退款单的退货快递字段）
CREATE TABLE IF NOT EXISTS `sp_order_express` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'id',
  `order_id` int DEFAULT '0' COMMENT '订单id',
  `seller_id` int DEFAULT '0' COMMENT '所属商户id',
  `type` tinyint DEFAULT '1' COMMENT '类型1:发货物流 2:退货物流',
  `end_flag` tinyint DEFAULT '2' COMMENT '是否完成 1:是 2:否',
  `express` longtext COMMENT '物流轨迹(JSON)',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_order` (`order_id`,`type`,`end_flag`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci ROW_FORMAT=DYNAMIC COMMENT='订单物流表';

-- 订单评价（商户评分=本表聚合，替代原 sp_seller_appraise 累计表）
CREATE TABLE IF NOT EXISTS `sp_order_comment` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'id',
  `seller_id` int DEFAULT '0' COMMENT '所属商户的id',
  `order_id` int DEFAULT '0' COMMENT '订单id',
  `order_detail_id` int DEFAULT '0' COMMENT '明细条目id(sp_order.details 内的 id)',
  `goods_id` int DEFAULT '0' COMMENT '关联的商品id',
  `goods_name` varchar(155) DEFAULT '' COMMENT '评论的商品名',
  `type` tinyint DEFAULT '1' COMMENT '类型 1:好评 2:中评 3:差评',
  `desc_match` tinyint DEFAULT '5' COMMENT '描述相符 1~5',
  `seller_service` tinyint DEFAULT '5' COMMENT '卖家服务 1~5',
  `express_service` tinyint DEFAULT '5' COMMENT '物流服务 1~5',
  `sku` varchar(190) DEFAULT '' COMMENT 'sku',
  `content` text COMMENT '评价内容',
  `pictures` varchar(1000) DEFAULT '' COMMENT '评价图,逗号分隔',
  `user_id` int DEFAULT '0' COMMENT '评价人id',
  `user_name` varchar(155) DEFAULT '' COMMENT '评价人名',
  `user_avatar` varchar(155) DEFAULT '' COMMENT '评论人头像',
  `create_time` datetime DEFAULT NULL COMMENT '评价时间',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_goods` (`goods_id`) USING BTREE,
  KEY `idx_seller` (`seller_id`) USING BTREE,
  KEY `idx_order` (`order_id`,`order_detail_id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci ROW_FORMAT=DYNAMIC COMMENT='订单评价';

-- 余额充值单
CREATE TABLE IF NOT EXISTS `sp_user_balance_recharge` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'id',
  `recharge_no` varchar(32) DEFAULT '' COMMENT '充值订单号',
  `pay_no` varchar(32) DEFAULT NULL COMMENT '支付订单号',
  `user_id` int DEFAULT '0' COMMENT '充值用户',
  `username` varchar(155) DEFAULT '' COMMENT '充值用户名',
  `amount` decimal(10,2) DEFAULT '0.00' COMMENT '充值金额',
  `pay_way` tinyint DEFAULT '1' COMMENT '支付方式 1:微信 2:支付宝',
  `status` tinyint DEFAULT '1' COMMENT '状态 1:待支付 2:支付成功 3:支付失败 4:超时关闭',
  `third_no` varchar(155) DEFAULT '' COMMENT '三方订单号',
  `return_msg` text COMMENT '三方返回信息',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_order` (`recharge_no`,`user_id`) USING BTREE,
  KEY `idx_notify` (`pay_no`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci ROW_FORMAT=DYNAMIC COMMENT='用户余额充值订单';

-- 用户标签（商品 user_label 引用；当前数据未使用，空表兜底）
CREATE TABLE IF NOT EXISTS `sp_user_label` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '标签id',
  `seller_id` int DEFAULT '0' COMMENT '所属商户id',
  `name` varchar(255) DEFAULT '' COMMENT '标签名',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci ROW_FORMAT=DYNAMIC COMMENT='用户标签表';

CREATE TABLE IF NOT EXISTS `sp_user_label_relation` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'id',
  `seller_id` int DEFAULT '0' COMMENT '所属商户id',
  `user_id` int DEFAULT '0' COMMENT '用户id',
  `label_id` int DEFAULT '0' COMMENT '标签id',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_userlabel` (`user_id`,`label_id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci ROW_FORMAT=DYNAMIC COMMENT='用户和标签关联表';

-- 卡密商品库存（当前无 type=3 商品，空表兜底）
CREATE TABLE IF NOT EXISTS `sp_goods_card` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'id',
  `seller_id` int DEFAULT '0' COMMENT '所属商户id',
  `goods_id` int DEFAULT '0' COMMENT '商品id',
  `card_no` varchar(155) DEFAULT '' COMMENT '卡号',
  `card_secret` varchar(155) DEFAULT '' COMMENT '卡密',
  `status` tinyint DEFAULT '1' COMMENT '1:激活 2:已使用',
  `order_id` int DEFAULT '0' COMMENT '关联的订单id',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_card` (`goods_id`,`status`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci ROW_FORMAT=DYNAMIC COMMENT='卡密商品';

-- ---------- 商户链路 ----------

-- 商户角色（仅商户子账号登录时使用；role_node=菜单节点id逗号串）
CREATE TABLE IF NOT EXISTS `sp_seller_role` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '角色id',
  `seller_id` int DEFAULT '0' COMMENT '所属商户id',
  `name` varchar(55) DEFAULT '' COMMENT '角色名称',
  `role_node` text COMMENT '角色拥有的菜单节点',
  `status` tinyint DEFAULT '1' COMMENT '状态 1:有效 2:无效',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_seller` (`seller_id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci ROW_FORMAT=DYNAMIC COMMENT='商户角色表';

-- 商户预结算（确认收货后写入，7天后由 SellerSettle 命令结入明细）
CREATE TABLE IF NOT EXISTS `sp_seller_pre_settle` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'id',
  `seller_id` int DEFAULT '0' COMMENT '商户id',
  `order_id` int DEFAULT '0' COMMENT '订单id',
  `amount` decimal(10,2) DEFAULT '0.00' COMMENT '结算金额',
  `settle_time` datetime DEFAULT NULL COMMENT '可结算时间',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_seller` (`seller_id`) USING BTREE,
  KEY `idx_settle_time` (`settle_time`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci ROW_FORMAT=DYNAMIC COMMENT='商户待结算表';

-- 商户结算明细
CREATE TABLE IF NOT EXISTS `sp_seller_settle_detail` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'id',
  `seller_id` int DEFAULT '0' COMMENT '关联的商户id',
  `amount` decimal(10,2) DEFAULT '0.00' COMMENT '结算金额',
  `real_amount` decimal(10,2) DEFAULT '0.00' COMMENT '扣除手续费后金额',
  `order_id` int DEFAULT '0' COMMENT '关联的订单id',
  `status` tinyint DEFAULT '1' COMMENT '状态 1:待结算 2:已结算',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_seller` (`seller_id`,`status`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci ROW_FORMAT=DYNAMIC COMMENT='商户结算明细';

-- 商户提现日志
CREATE TABLE IF NOT EXISTS `sp_seller_withdraw_log` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'id',
  `order_no` varchar(32) DEFAULT '' COMMENT '提现单号',
  `seller_id` int DEFAULT '0' COMMENT '商户id',
  `amount` decimal(10,2) DEFAULT '0.00' COMMENT '提现金额',
  `bank_name` varchar(55) DEFAULT '' COMMENT '提现银行',
  `bank_no` varchar(55) DEFAULT '' COMMENT '提现卡号',
  `bank_sub_name` varchar(155) DEFAULT '' COMMENT '开户支行',
  `status` tinyint DEFAULT '1' COMMENT '状态 1:待审核 2:打款中 3:打款完成 4:审核失败',
  `remark` varchar(255) DEFAULT '' COMMENT '拒绝原因',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_seller` (`seller_id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci ROW_FORMAT=DYNAMIC COMMENT='商家提现日志';

-- 商户商品操作日志
CREATE TABLE IF NOT EXISTS `sp_seller_log` (
  `id` int NOT NULL AUTO_INCREMENT,
  `seller_id` int NOT NULL COMMENT '商户id',
  `goods_id` int NOT NULL COMMENT '产品id',
  `sku` varchar(200) NOT NULL DEFAULT '' COMMENT 'SKU',
  `type` int NOT NULL DEFAULT '0' COMMENT '类型',
  `content` text NOT NULL COMMENT '操作内容',
  `ctime` varchar(100) NOT NULL DEFAULT '' COMMENT '操作时间',
  `is_new` int NOT NULL DEFAULT '0' COMMENT '是否已读取',
  `update_time` varchar(100) NOT NULL DEFAULT '' COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_seller` (`seller_id`),
  KEY `idx_goods` (`goods_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='商家操作记录表';

-- 店铺关注
CREATE TABLE IF NOT EXISTS `sp_seller_follow_user` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'id',
  `seller_id` int DEFAULT '0' COMMENT '商户id',
  `user_id` int DEFAULT '0' COMMENT '用户id',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_seller_user` (`seller_id`,`user_id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci ROW_FORMAT=DYNAMIC COMMENT='用户关注商户表';

-- 商户商品分类（商户后台自定义分类）
CREATE TABLE IF NOT EXISTS `sp_seller_goods_cate` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '分类id',
  `pid` int DEFAULT '0' COMMENT '父级id',
  `seller_id` int DEFAULT '0' COMMENT '所属商户id',
  `level` tinyint DEFAULT '1' COMMENT '分类层级',
  `name` varchar(155) DEFAULT '' COMMENT '分类名',
  `sub_name` varchar(155) DEFAULT '' COMMENT '分类副标题',
  `desc` varchar(255) DEFAULT '' COMMENT '分类描述',
  `icon` varchar(155) DEFAULT '' COMMENT 'icon图标',
  `big_pic` varchar(155) DEFAULT '' COMMENT '大图',
  `sort` tinyint DEFAULT '0' COMMENT '排序 0-100 值越大越靠前',
  `is_recommend` tinyint DEFAULT '2' COMMENT '是否推荐 1:是 2:否',
  `status` tinyint DEFAULT '1' COMMENT '是否显示 1:显示 2:不显示',
  `seo_title` varchar(155) DEFAULT '' COMMENT 'seo标题',
  `seo_desc` varchar(255) DEFAULT '' COMMENT 'seo描述',
  `seo_keywords` varchar(255) DEFAULT '' COMMENT 'seo关键词',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_seller` (`seller_id`,`level`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci ROW_FORMAT=DYNAMIC COMMENT='商户商品分类表';

CREATE TABLE IF NOT EXISTS `sp_seller_goods_cate_relation` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'id',
  `goods_id` int DEFAULT '0' COMMENT '关联的商品id',
  `cate_id` int DEFAULT '0' COMMENT '关联的分类id',
  `cate_pid` int DEFAULT '0' COMMENT '分类的父级id',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_goods` (`goods_id`) USING BTREE,
  KEY `idx_cate` (`cate_id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci ROW_FORMAT=DYNAMIC COMMENT='商户商品分类关联表';

-- 商户属性模板（平台属性模板已在 sp_sys_setting KV）
CREATE TABLE IF NOT EXISTS `sp_seller_goods_attr_tpl` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '属性id',
  `seller_id` int DEFAULT '0' COMMENT '所属商户',
  `name` varchar(155) DEFAULT '' COMMENT '属性模板名',
  `value` text COMMENT '属性值(JSON)',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_seller` (`seller_id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci ROW_FORMAT=DYNAMIC COMMENT='商户商品属性模板表';

-- 保障服务目录（商品引用存 sp_goods.ensure_ids JSON 列）
CREATE TABLE IF NOT EXISTS `sp_goods_ensure` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'id',
  `seller_id` int DEFAULT '0' COMMENT '关联商户 0:平台通用',
  `name` varchar(155) DEFAULT '' COMMENT '保障标题',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci ROW_FORMAT=DYNAMIC COMMENT='保障服务';

-- 运费模板（区域价格合并为 regions JSON 列：[{province_id,city_id,first,first_price,continue,continue_price,type,uniqid},...]
-- 不再建 sp_shipping_templates_region；数据由 database/etl/import_shipping_templates.php 从 test 库迁移并保留 id）
CREATE TABLE IF NOT EXISTS `sp_shipping_templates` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '模板id',
  `seller_id` int DEFAULT '0' COMMENT '所属商户 0:平台',
  `name` varchar(155) DEFAULT '' COMMENT '运费模板名',
  `type` tinyint DEFAULT '1' COMMENT '计费方式 1:按重量 2:按件数 3:按体积',
  `sort` int DEFAULT '1' COMMENT '排序值，值越大越靠前',
  `is_del` tinyint DEFAULT '1' COMMENT '1:正常 2:删除',
  `regions` json DEFAULT NULL COMMENT '区域价格(JSON数组)',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci ROW_FORMAT=DYNAMIC COMMENT='运费模板';

-- ============================================================
-- 回滚（仅删除新建表；执行数据迁移前全部为空表时才可安全回滚）
-- DROP TABLE IF EXISTS sp_order_original, sp_order_pay_log, sp_order_status_change,
--   sp_order_overdue, sp_order_refund, sp_order_express, sp_order_comment,
--   sp_user_balance_recharge, sp_user_label, sp_user_label_relation, sp_goods_card,
--   sp_seller_role, sp_seller_pre_settle, sp_seller_settle_detail, sp_seller_withdraw_log,
--   sp_seller_log, sp_seller_follow_user, sp_seller_goods_cate, sp_seller_goods_cate_relation,
--   sp_seller_goods_attr_tpl, sp_goods_ensure, sp_shipping_templates;
-- 配置回滚：
--   UPDATE sp_sys_setting SET value='https://www.dzyjzj.com/'  WHERE type='base' AND key='website_url';
--   UPDATE sp_sys_setting SET value='https://www.dzyjzj.com/h5' WHERE type='base' AND key='h5_domain';
