-- =====================================================================
-- 客服聊天 7 张表（2026-11-07）
-- 目标库：nshop_tp8_v2（docker mysql8-new:3307）
-- 来源：旧库 nshop 的 SHOW CREATE TABLE 原样复制，仅去掉 AUTO_INCREMENT=N 起始值
-- 性质：全部为新建空表，无存量数据改动；回滚见 20261107_chat_tables_rollback.sql
-- 执行后需清 runtime/cache（TP 模型字段缓存）
-- =====================================================================

CREATE TABLE IF NOT EXISTS `sp_chat_customer` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `customer_id` varchar(200) CHARACTER SET utf8 DEFAULT NULL COMMENT '访客id',
  `customer_name` varchar(55) CHARACTER SET utf8 DEFAULT NULL COMMENT '访客名称',
  `customer_avatar` varchar(155) CHARACTER SET utf8 DEFAULT NULL COMMENT '访客头像',
  `customer_ip` varchar(15) CHARACTER SET utf8 DEFAULT NULL COMMENT '访客ip',
  `pre_kefu_id` int(11) DEFAULT NULL COMMENT '上次服务的客服id',
  `client_id` varchar(32) CHARACTER SET utf8 DEFAULT NULL COMMENT '客户端标识',
  `online_status` tinyint(1) DEFAULT '1' COMMENT '0 离线 1 在线',
  `province` varchar(55) CHARACTER SET utf8 DEFAULT NULL COMMENT '访客所在省份',
  `city` varchar(55) CHARACTER SET utf8 DEFAULT NULL COMMENT '访客所在城市',
  `create_time` datetime DEFAULT NULL COMMENT '访问时间',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  KEY `visiter` (`customer_id`) USING BTREE,
  KEY `time` (`create_time`) USING BTREE,
  KEY `idx_customer_list` (`customer_id`,`customer_name`,`customer_avatar`,`online_status`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='访客表';

CREATE TABLE IF NOT EXISTS `sp_chat_distribution` (
  `distribute_id` int(11) NOT NULL AUTO_INCREMENT,
  `kefu_map` longtext CHARACTER SET utf8 COMMENT '待分配的客服数组',
  `seller_id` int(11) DEFAULT '0' COMMENT '所属商户',
  PRIMARY KEY (`distribute_id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='客服分配表';

CREATE TABLE IF NOT EXISTS `sp_chat_log` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '日志id',
  `seller_id` int(11) DEFAULT '0' COMMENT '商户id',
  `from_id` varchar(200) CHARACTER SET utf8 DEFAULT NULL COMMENT '发送方标识（访客id或客服code）',
  `from_name` varchar(55) CHARACTER SET utf8 DEFAULT NULL COMMENT '发送者名称',
  `from_avatar` varchar(155) CHARACTER SET utf8 DEFAULT NULL COMMENT '发送者头像',
  `to_id` varchar(55) CHARACTER SET utf8 DEFAULT NULL COMMENT '接收方',
  `to_name` varchar(55) CHARACTER SET utf8 DEFAULT NULL COMMENT '接收者名称',
  `to_avatar` varchar(155) COLLATE utf8mb4_bin DEFAULT NULL COMMENT '接收者头像',
  `content` text CHARACTER SET utf8mb4 COMMENT '发送的内容',
  `msg_type` varchar(55) CHARACTER SET utf8mb4 DEFAULT 'text' COMMENT '消息类型',
  `create_time` datetime DEFAULT NULL COMMENT '记录时间',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  KEY `from_id` (`from_id`) USING BTREE,
  KEY `to_id` (`to_id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='聊天记录表';

CREATE TABLE IF NOT EXISTS `sp_chat_now_service` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT 'id',
  `kefu_id` varchar(32) CHARACTER SET utf8 DEFAULT NULL COMMENT '客服标识（管理员id字符串）',
  `customer_id` varchar(200) CHARACTER SET utf8 DEFAULT NULL COMMENT '访客id',
  `client_id` varchar(32) CHARACTER SET utf8 DEFAULT NULL COMMENT '访客的客户端id',
  `create_time` int(10) DEFAULT NULL COMMENT '记录添加时间',
  `seller_id` int(11) DEFAULT '0' COMMENT '所属商户id',
  `service_log_id` int(11) DEFAULT '0' COMMENT '当前服务的日志id',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='当前服务信息表';

CREATE TABLE IF NOT EXISTS `sp_chat_service_log` (
  `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '服务编号',
  `seller_id` int(11) DEFAULT '0' COMMENT '商户id',
  `customer_id` varchar(200) CHARACTER SET utf8 DEFAULT NULL COMMENT '访客id',
  `client_id` varchar(32) CHARACTER SET utf8 DEFAULT NULL COMMENT '访客的客户端标识',
  `customer_name` varchar(55) CHARACTER SET utf8 DEFAULT NULL COMMENT '访客名称',
  `customer_avatar` varchar(155) CHARACTER SET utf8 DEFAULT NULL COMMENT '访客头像',
  `customer_ip` varchar(15) CHARACTER SET utf8 DEFAULT NULL COMMENT '访客的ip',
  `kefu_code` varchar(32) CHARACTER SET utf8 DEFAULT '0' COMMENT '接待的客服标识',
  `kefu_name` varchar(155) CHARACTER SET utf8 DEFAULT NULL COMMENT '接待客服名称',
  `start_time` datetime DEFAULT NULL COMMENT '开始服务时间',
  `end_time` datetime DEFAULT NULL COMMENT '结束服务时间',
  `chat_time` int(11) DEFAULT NULL COMMENT '对话时长（秒数）',
  `status` tinyint(2) DEFAULT '1' COMMENT '1 接待中 2 已结束',
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_chat_time` (`chat_time`) USING BTREE,
  KEY `idx_start_time` (`start_time`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='访客历史接待记录表';

CREATE TABLE IF NOT EXISTS `sp_chat_word` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `seller_id` int(11) DEFAULT '0' COMMENT '所属商户id',
  `title` varchar(155) CHARACTER SET utf8 DEFAULT NULL COMMENT '简略标题',
  `word` text CHARACTER SET utf8 COMMENT '常用语内容',
  `cate_id` int(11) DEFAULT NULL COMMENT '所属分类id',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='常用语表';

CREATE TABLE IF NOT EXISTS `sp_chat_word_cate` (
  `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '问题分类id',
  `seller_id` int(11) DEFAULT '0' COMMENT '所属商户',
  `cate_name` varchar(55) CHARACTER SET utf8mb4 DEFAULT NULL COMMENT '问题分类名称',
  `status` tinyint(1) DEFAULT '1' COMMENT '1 启用 2 禁用',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='常用语分类表';
