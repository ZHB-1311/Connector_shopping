/*
 Navicat Premium Data Transfer

 Source Server         : localhost
 Source Server Type    : MySQL
 Source Server Version : 50739 (5.7.39)
 Source Host           : localhost:3306
 Source Schema         : sparkshop_seller

 Target Server Type    : MySQL
 Target Server Version : 50739 (5.7.39)
 File Encoding         : 65001

 Date: 25/07/2024 23:29:37
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for crontab_task
-- ----------------------------
DROP TABLE IF EXISTS `crontab_task`;
CREATE TABLE `crontab_task` (
    `id` int(11) unsigned NOT NULL AUTO_INCREMENT,
    `title` varchar(60) NOT NULL COMMENT '任务标题',
    `type` tinyint(4) NOT NULL DEFAULT '0' COMMENT '任务类型[0请求url,1执行sql,2执行shell]',
    `frequency` varchar(100) NOT NULL COMMENT '任务频率',
    `shell` varchar(150) NOT NULL DEFAULT '' COMMENT '任务脚本',
    `running_times` int(11) NOT NULL DEFAULT '0' COMMENT '已运行次数',
    `last_running_time` int(11) NOT NULL DEFAULT '0' COMMENT '最近运行时间',
    `remark` varchar(255) NOT NULL COMMENT '任务备注',
    `sort` int(11) NOT NULL DEFAULT '0' COMMENT '排序，越大越前',
    `status` tinyint(4) NOT NULL DEFAULT '0' COMMENT '任务状态状态[0:禁用;1启用]',
    `create_time` int(11) NOT NULL DEFAULT '0' COMMENT '创建时间',
    `update_time` int(11) NOT NULL DEFAULT '0' COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `title` (`title`) USING BTREE,
    KEY `type` (`type`) USING BTREE,
    KEY `create_time` (`create_time`) USING BTREE,
    KEY `status` (`status`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 ROW_FORMAT=DYNAMIC COMMENT='定时器任务表';

-- ----------------------------
-- Records of crontab_task
-- ----------------------------
BEGIN;
INSERT INTO `crontab_task` VALUES (1, '订单超时检测', 2, '0 */10 * * * *', 'php think orderTimer', 1, 1705069800, '', 0, 1, 1682430020, 1682430020);
INSERT INTO `crontab_task` VALUES (2, '自动收货', 2, '0 */10 * * * *', 'php think autoReceive', 1, 1705069800, '', 0, 1, 1682430048, 1682430048);
INSERT INTO `crontab_task` VALUES (3, '自动好评', 2, '0 */10 * * * *', 'php think autoAppraise', 1, 1705069801, '', 0, 1, 1682430067, 1682430067);
INSERT INTO `crontab_task` VALUES (4, '分销结算检测', 2, '0 */10 * * * *', 'php think autoSettlement', 3, 1705069860, '', 0, 1, 1686052012, 1686052012);
INSERT INTO `crontab_task` VALUES (5, '拼团超时检测', 2, '0 */10 * * * *', 'php think grouponOverTime', 1, 1705069801, '', 0, 1, 1686052012, 1686052012);
INSERT INTO `crontab_task` VALUES (6, '秒杀开启关闭', 2, '0 */10 * * * *', 'php think seckillActivity', 0, 0, '', 0, 0, 0, 0);
INSERT INTO `crontab_task` VALUES (7, '商户结算', 2, '0 */10 * * * *', 'php think sellerSettle', 0, 0, '', 0, 0, 0, 0);
COMMIT;

-- ----------------------------
-- Table structure for crontab_task_lock
-- ----------------------------
DROP TABLE IF EXISTS `crontab_task_lock`;
CREATE TABLE `crontab_task_lock` (
     `id` int(11) unsigned NOT NULL AUTO_INCREMENT,
     `sid` int(60) NOT NULL COMMENT '任务id',
     `is_lock` tinyint(4) NOT NULL DEFAULT '0' COMMENT '是否锁定(0:否,1是)',
     `create_time` int(11) NOT NULL DEFAULT '0' COMMENT '创建时间',
     `update_time` int(11) NOT NULL DEFAULT '0' COMMENT '更新时间',
     PRIMARY KEY (`id`) USING BTREE,
     KEY `sid` (`sid`) USING BTREE,
     KEY `create_time` (`create_time`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 ROW_FORMAT=DYNAMIC COMMENT='定时器任务锁表';

-- ----------------------------
-- Records of crontab_task_lock
-- ----------------------------
BEGIN;
INSERT INTO `crontab_task_lock` VALUES (1, 4, 0, 1705069740, 1705069860);
INSERT INTO `crontab_task_lock` VALUES (2, 1, 0, 1705069800, 1705069800);
INSERT INTO `crontab_task_lock` VALUES (3, 2, 0, 1705069800, 1705069801);
INSERT INTO `crontab_task_lock` VALUES (4, 3, 0, 1705069801, 1705069801);
INSERT INTO `crontab_task_lock` VALUES (5, 5, 0, 1705069801, 1705069801);
COMMIT;

-- ----------------------------
-- Table structure for crontab_task_log_202401
-- ----------------------------
DROP TABLE IF EXISTS `crontab_task_log_202401`;
CREATE TABLE `crontab_task_log_202401` (
    `id` int(11) unsigned NOT NULL AUTO_INCREMENT,
    `sid` int(60) NOT NULL COMMENT '任务id',
    `command` varchar(255) NOT NULL COMMENT '执行命令',
    `output` text NOT NULL COMMENT '执行输出',
    `return_var` tinyint(4) NOT NULL COMMENT '执行返回状态[0成功; 1失败]',
    `running_time` varchar(10) NOT NULL COMMENT '执行所用时间',
    `create_time` int(11) NOT NULL DEFAULT '0' COMMENT '创建时间',
    `update_time` int(11) NOT NULL DEFAULT '0' COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `sid` (`sid`) USING BTREE,
    KEY `create_time` (`create_time`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 ROW_FORMAT=DYNAMIC COMMENT='定时器任务流水表202401';

-- ----------------------------
-- Table structure for {PREFIX}admin_node
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}admin_node`;
CREATE TABLE `{PREFIX}admin_node` (
     `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '节点id',
     `pid` int(11) DEFAULT '0' COMMENT '所属节点',
     `type` varchar(55) COLLATE utf8mb4_bin DEFAULT 'system' COMMENT '菜单类型',
     `name` varchar(155) CHARACTER SET utf8 DEFAULT '' COMMENT '节点名称',
     `path` varchar(155) CHARACTER SET utf8 DEFAULT '' COMMENT '节点路径',
     `icon` varchar(55) CHARACTER SET utf8 DEFAULT '' COMMENT '节点图标',
     `auth` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '权限',
     `component` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '组件地址',
     `is_menu` tinyint(1) DEFAULT '1' COMMENT '是否是菜单项 1 不是 2 是',
     `hidden` tinyint(2) DEFAULT '1' COMMENT '是否隐藏 1:隐藏 2:不隐藏',
     `sort` int(4) DEFAULT '0' COMMENT '排序，值越大越靠前',
     `status` tinyint(2) DEFAULT '1' COMMENT '节点状态 1:正常 2:禁用',
     `create_time` datetime DEFAULT NULL COMMENT '添加时间',
     `update_time` datetime DEFAULT NULL COMMENT '更新时间',
     PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=273 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='节点表';

-- ----------------------------
-- Records of {PREFIX}admin_node
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}admin_node` VALUES (2, 66, 'system', '管理员管理', '/admin/index', 'el-icon-user', 'admin/index', 'admin/index', 2, 2, 90, 1, '2022-06-25 20:43:29', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (3, 2, 'system', '添加', NULL, NULL, 'admin/add', '', 1, 1, 0, 1, '2022-06-25 20:44:00', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (4, 2, 'system', '编辑', NULL, NULL, 'admin/edit', '', 1, 1, 0, 1, '2022-06-25 20:44:25', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (5, 2, 'system', '删除', NULL, NULL, 'admin/del', '', 1, 1, 0, 1, '2022-06-25 20:44:43', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (6, 66, 'system', '角色管理', '/role/index', 'el-icon-headset', 'role/index', 'role/index', 2, 2, 89, 1, '2022-06-25 20:44:54', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (7, 6, 'system', '新增', NULL, NULL, 'role/add', '', 1, 1, 0, 1, '2022-06-25 20:44:54', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (8, 6, 'system', '编辑', NULL, NULL, 'role/edit', '', 1, 1, 0, 1, '2022-06-25 20:44:54', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (9, 6, 'system', '删除', NULL, NULL, 'role/del', '', 1, 1, 0, 1, '2022-06-25 20:44:54', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (10, 0, 'system', '用户', '/user', 'el-icon-UserFilled', '', '', 2, 2, 90, 1, '2022-06-26 08:35:08', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (11, 10, 'system', '用户分组', '/userGroup/index', 'el-icon-Avatar', 'userGroup/index', 'userGroup/index', 2, 2, 9, 1, '2022-06-26 08:42:57', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (12, 11, 'system', '新增', NULL, NULL, 'userGroup/add', '', 1, 1, 0, 1, '2022-06-26 08:42:57', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (13, 11, 'system', '编辑', NULL, NULL, 'userGroup/edit', '', 1, 1, 0, 1, '2022-06-26 08:42:57', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (14, 11, 'system', '删除', NULL, NULL, 'userGroup/del', '', 1, 1, 0, 1, '2022-06-26 08:42:57', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (15, 10, 'system', '用户标签', '/label/index', 'el-icon-postcard', 'label/index', 'label/index', 2, 2, 8, 1, '2022-06-26 11:34:18', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (16, 15, 'system', '新增', NULL, NULL, 'label/add', '', 1, 1, 0, 1, '2022-06-26 11:34:18', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (17, 15, 'system', '编辑', NULL, NULL, 'label/edit', '', 1, 1, 0, 1, '2022-06-26 11:34:18', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (18, 15, 'system', '删除', NULL, NULL, 'label/del', '', 1, 1, 0, 1, '2022-06-26 11:34:18', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (19, 10, 'system', '用户等级', '/userLevel/index', 'el-icon-medal', 'userLevel/index', 'userLevel/index', 2, 2, 7, 1, '2022-06-26 14:58:28', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (20, 19, 'system', '新增', NULL, NULL, 'userLevel/add', '', 1, 1, 0, 1, '2022-06-26 14:58:28', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (21, 19, 'system', '编辑', NULL, NULL, 'userLevel/edit', '', 1, 1, 0, 1, '2022-06-26 14:58:28', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (22, 19, 'system', '删除', NULL, NULL, 'userLevel/del', '', 1, 1, 0, 1, '2022-06-26 14:58:28', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (23, 10, 'system', '用户管理', '/user/index', 'el-icon-user', 'user/index', 'user/index', 2, 2, 10, 1, '2022-06-26 17:33:33', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (24, 23, 'system', '新增', NULL, NULL, 'user/add', '', 1, 1, 0, 1, '2022-06-26 17:33:33', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (25, 23, 'system', '编辑', NULL, NULL, 'user/edit', '', 1, 1, 0, 1, '2022-06-26 17:33:33', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (26, 23, 'system', '删除', NULL, NULL, 'user/del', '', 1, 1, 0, 1, '2022-06-26 17:33:33', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (27, 0, 'system', '商品', '/goods', 'el-icon-GoodsFilled', '', '', 2, 2, 99, 1, '2022-06-28 22:08:52', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (28, 27, 'system', '商品分类', '/goodsCate/index', 'el-icon-GoodsFilled', 'goodsCate/index', 'goodsCate/index', 2, 2, 80, 1, '2022-06-28 22:11:24', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (29, 28, 'system', '新增分类', '/goodsCate/add', NULL, 'goodsCate/add', 'goodsCate/save', 2, 1, 0, 1, '2022-06-28 22:11:24', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (30, 28, 'system', '编辑分类', '/goodsCate/edit', NULL, 'goodsCate/edit', 'goodsCate/save', 2, 1, 0, 1, '2022-06-28 22:11:24', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (31, 28, 'system', '删除', NULL, NULL, 'goodsCate/del', '', 1, 1, 0, 1, '2022-06-28 22:11:24', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (32, 36, 'system', '资源分类', NULL, '', 'comImageCate/index', '', 1, 1, 0, 1, '2022-06-29 23:03:19', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (33, 32, 'system', '新增', NULL, NULL, 'comImageCate/add', '', 1, 1, 0, 1, '2022-06-29 23:03:19', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (34, 32, 'system', '编辑', NULL, NULL, 'comImageCate/edit', '', 1, 1, 0, 1, '2022-06-29 23:03:19', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (35, 32, 'system', '删除', NULL, NULL, 'comImageCate/del', '', 1, 1, 0, 1, '2022-06-29 23:03:19', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (36, 66, 'system', '资源管理', '/comImages/index', 'el-icon-picture', 'comImages/index', 'comImages/index', 2, 2, 0, 1, '2022-06-29 23:06:44', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (37, 36, 'system', '删除', NULL, NULL, 'comImages/del', '', 1, 1, 0, 1, '2022-06-29 23:06:44', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (38, 36, 'system', '移动', NULL, NULL, 'comImages/edit', '', 1, 1, 0, 1, '2022-07-02 15:40:01', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (39, 27, 'system', '商品规格', '/goodsRule/index', 'el-icon-HelpFilled', 'goodsRule/index', 'goodsRule/index', 2, 2, 0, 1, '2022-07-04 20:20:30', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (40, 39, 'system', '新增', NULL, NULL, 'goodsRule/add', '', 1, 1, 0, 1, '2022-07-04 20:20:30', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (41, 39, 'system', '编辑', NULL, NULL, 'goodsRule/edit', '', 1, 1, 0, 1, '2022-07-04 20:20:30', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (42, 39, 'system', '删除', NULL, NULL, 'goodsRule/del', '', 1, 1, 0, 1, '2022-07-04 20:20:30', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (43, 27, 'system', '商品参数', '', 'el-icon-Checked', '', '', 2, 2, 0, 1, '2022-07-05 20:31:25', '2024-03-06 20:33:18');
INSERT INTO `{PREFIX}admin_node` VALUES (44, 251, 'system', '新增', NULL, NULL, 'goodsAttr/add', '', 1, 1, 0, 1, '2022-07-05 20:31:25', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (45, 251, 'system', '编辑', NULL, NULL, 'goodsAttr/edit', '', 1, 1, 0, 1, '2022-07-05 20:31:25', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (46, 251, 'system', '删除', NULL, NULL, 'goodsAttr/del', '', 1, 1, 0, 1, '2022-07-05 20:31:25', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (47, 27, 'system', '商品管理', '/goods/index', 'el-icon-Briefcase', 'goods/index', 'goods/index', 2, 2, 90, 1, '2022-07-07 21:16:12', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (49, 47, 'system', '编辑商品', '/goods/edit', NULL, 'goods/edit', 'goods/save', 2, 1, 0, 1, '2022-07-07 21:16:12', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (50, 47, 'system', '批量上下架', NULL, NULL, 'goods/shelf', '', 1, 1, 0, 1, '2022-07-07 21:16:12', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (51, 0, 'system', '设置', '/set', 'el-icon-Tools', '', '', 2, 2, 50, 1, '2022-07-10 17:31:21', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (52, 51, 'system', '物流公司', '/express/index', 'el-icon-Van', 'express/index', 'express/index', 2, 2, 89, 1, '2022-07-10 19:56:14', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (53, 52, 'system', '新增', NULL, NULL, 'express/add', '', 1, 1, 0, 1, '2022-07-10 19:56:14', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (54, 52, 'system', '编辑', NULL, NULL, 'express/edit', '', 1, 1, 0, 1, '2022-07-10 19:56:14', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (55, 52, 'system', '删除', NULL, NULL, 'express/del', '', 1, 1, 0, 1, '2022-07-10 19:56:14', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (56, 51, 'system', '城市数据', '/city/index', 'el-icon-school', 'city/index', 'city/index', 2, 2, 0, 1, '2022-07-10 20:18:21', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (57, 56, 'system', '新增', NULL, NULL, 'city/add', '', 1, 1, 0, 1, '2022-07-10 20:18:21', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (58, 56, 'system', '编辑', NULL, NULL, 'city/edit', '', 1, 1, 0, 1, '2022-07-10 20:18:21', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (59, 56, 'system', '删除', NULL, NULL, 'city/del', '', 1, 1, 0, 1, '2022-07-10 20:18:21', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (60, 51, 'system', '运费模板', '/shipping/index', 'el-icon-reading', 'shipping/index', 'shipping/index', 2, 2, 86, 1, '2022-07-12 21:06:30', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (61, 60, 'system', '新增', NULL, NULL, 'shipping/add', '', 1, 1, 0, 1, '2022-07-12 21:06:30', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (62, 60, 'system', '编辑', NULL, NULL, 'shipping/edit', '', 1, 1, 0, 1, '2022-07-12 21:06:30', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (63, 60, 'system', '删除', NULL, NULL, 'shipping/del', '', 1, 1, 0, 1, '2022-07-12 21:06:30', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (65, 47, 'system', '恢复', NULL, NULL, 'goods/recover', '', 1, 1, 0, 1, '2022-07-18 22:34:19', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (66, 0, 'system', '网站', '/web', 'el-icon-Shop', '', '', 2, 2, 70, 1, '2022-07-30 08:34:01', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (67, 66, 'system', '网站轮播', '/slider/index', 'el-icon-film', 'slider/index', 'slider/index', 2, 2, 0, 1, '2022-07-30 09:14:46', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (68, 67, 'system', '新增', NULL, NULL, 'slider/add', '', 1, 1, 0, 1, '2022-07-30 09:14:46', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (69, 67, 'system', '编辑', NULL, NULL, 'slider/edit', '', 1, 1, 0, 1, '2022-07-30 09:14:46', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (70, 67, 'system', '删除', NULL, NULL, 'slider/del', '', 1, 1, 0, 1, '2022-07-30 09:14:46', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (71, 66, 'system', '友链管理', '/links/index', 'el-icon-position', 'links/index', 'links/index', 2, 2, 0, 1, '2022-07-30 11:50:33', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (72, 71, 'system', '新增', NULL, NULL, 'links/add', '', 1, 1, 0, 1, '2022-07-30 11:50:33', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (73, 71, 'system', '编辑', NULL, NULL, 'links/edit', '', 1, 1, 0, 1, '2022-07-30 11:50:33', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (74, 71, 'system', '删除', NULL, NULL, 'links/del', '', 1, 1, 0, 1, '2022-07-30 11:50:33', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (76, 66, 'system', '文章分类', '/articleCate/index', 'el-icon-Memo', 'articleCate/index', 'articleCate/index', 2, 2, 2, 1, '2022-07-30 16:09:02', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (77, 76, 'system', '新增', NULL, NULL, 'articleCate/add', '', 1, 1, 0, 1, '2022-07-30 16:09:02', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (78, 76, 'system', '编辑', NULL, NULL, 'articleCate/edit', '', 1, 1, 0, 1, '2022-07-30 16:09:02', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (79, 76, 'system', '删除', NULL, NULL, 'articleCate/del', '', 1, 1, 0, 1, '2022-07-30 16:09:02', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (80, 66, 'system', '文章内容', '/article/index', 'el-icon-Notebook', 'article/index', 'article/index', 2, 2, 1, 1, '2022-07-30 16:20:02', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (81, 80, 'system', '新增文章', '/article/add', NULL, 'article/add', 'article/save', 2, 1, 0, 1, '2022-07-30 16:20:02', '2024-07-10 22:45:53');
INSERT INTO `{PREFIX}admin_node` VALUES (82, 80, 'system', '编辑文章', '/article/edit', NULL, 'article/edit', 'article/save', 2, 1, 0, 1, '2022-07-30 16:20:02', '2024-07-10 22:46:33');
INSERT INTO `{PREFIX}admin_node` VALUES (83, 80, 'system', '删除', NULL, NULL, 'article/del', '', 1, 1, 0, 1, '2022-07-30 16:20:02', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (84, 51, 'system', '系统设置', '/system/index', 'el-icon-setting', 'system/index', 'system/index', 2, 2, 97, 1, '2022-07-31 16:31:07', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (85, 51, 'system', '短信设置', '/system/sms', 'el-icon-chat-line-round', 'system/sms', 'system/sms', 2, 2, 90, 1, '2022-08-03 20:43:11', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (86, 51, 'system', '支付配置', '/system/pay', 'el-icon-money', 'system/pay', 'system/pay', 2, 2, 96, 1, '2022-08-17 22:55:04', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (87, 0, 'system', '订单', '/order', 'el-icon-WalletFilled', '', '', 2, 2, 98, 1, '2022-08-19 15:08:49', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (88, 87, 'system', '订单管理', '/order/index', 'el-icon-WalletFilled', 'order/index', 'order/index', 2, 2, 99, 1, '2022-08-19 15:09:45', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (89, 88, 'system', '订单发货', NULL, NULL, 'order/express', '', 1, 1, 0, 1, '2022-08-19 15:10:43', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (90, 88, 'system', '订单详情', NULL, NULL, 'order/detail', '', 1, 1, 0, 1, '2022-08-19 15:11:06', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (91, 88, 'system', '订单记录', NULL, NULL, 'order/log', '', 1, 1, 0, 1, '2022-08-19 15:11:24', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (92, 88, 'system', '删除订单', NULL, NULL, 'order/del', '', 1, 1, 0, 1, '2022-08-19 15:11:39', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (93, 88, 'system', '订单物流', NULL, NULL, 'order/showExpress', '', 1, 1, 0, 1, '2022-08-20 19:02:14', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (94, 88, 'system', '订单导出', NULL, NULL, 'order/export', '', 1, 1, 0, 1, '2022-08-21 16:59:13', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (95, 87, 'system', '售后订单', '/refund/index', 'el-icon-List', 'refund/index', 'refund/index', 2, 2, 90, 1, '2022-09-02 21:49:02', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (96, 95, 'system', '订单详情', NULL, NULL, 'refund/detail', '', 1, 1, 0, 1, '2022-09-03 09:20:55', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (97, 88, 'system', '完成订单', NULL, NULL, 'order/complete', '', 1, 1, 0, 1, '2022-09-03 17:35:29', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (98, 51, 'system', '物流查询配置', '/system/express', 'el-icon-Bicycle', 'system/express', 'system/express', 2, 2, 95, 1, '2022-09-04 10:51:37', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (99, 95, 'system', '审核退款', NULL, NULL, 'refund/checkRefundMoney', '', 1, 1, 0, 1, '2022-09-04 23:01:54', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (100, 95, 'system', '审核退货', NULL, NULL, 'refund/checkRefundGoods', '', 1, 1, 0, 1, '2022-09-04 23:02:21', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (101, 27, 'system', '商品评价', '/appraise/index', 'el-icon-Comment', 'appraise/index', 'appraise/index', 2, 2, 0, 1, '2022-09-17 10:54:19', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (102, 101, 'system', '删除商品评价', NULL, NULL, 'appraise/del', '', 1, 1, 0, 1, '2022-09-17 10:54:47', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (103, 51, 'system', '用户协议', '/system/agreement', 'el-icon-collection', 'system/agreement', 'system/agreement', 2, 2, 80, 1, '2022-09-20 17:29:39', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (104, 51, 'system', '存储配置', '/system/store', 'el-icon-cloudy', 'system/store', 'system/store', 2, 2, 86, 1, '2022-09-20 22:30:56', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (105, 0, 'system', '营销', '/sell', 'el-icon-Ticket', '', '', 2, 2, 89, 1, '2022-09-22 15:50:17', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (121, 51, 'system', '小程序设置', '/system/miniapp', 'el-icon-Iphone', 'system/miniapp', 'system/miniapp', 2, 2, 96, 1, '2022-11-11 23:05:12', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (122, 0, 'system', '首页', '/home', 'el-icon-HomeFilled', '', '', 2, 2, 100, 1, '2022-12-31 18:27:55', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (123, 122, 'system', '首页概览', '/index/home', 'el-icon-Histogram', 'index/home', 'index/home', 2, 2, 99, 1, '2022-12-31 18:28:28', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (127, 66, 'system', '菜单管理', '/menu/index', 'el-icon-Menu', 'menu/index', 'menu/index', 2, 2, 88, 1, '2023-01-22 15:45:47', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (128, 127, 'system', '新增', NULL, NULL, 'menu/add', '', 1, 1, 0, 1, '2023-01-22 15:52:16', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (129, 127, 'system', '编辑', NULL, NULL, 'menu/edit', '', 1, 1, 0, 1, '2023-01-22 15:52:45', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (130, 127, 'system', '删除', NULL, NULL, 'menu/del', '', 1, 1, 0, 1, '2023-01-22 15:53:07', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (142, 51, 'system', '定时任务', '/crontabApi/index', 'el-icon-AlarmClock', 'crontabApi/index', 'crontabApi/index', 2, 2, 0, 1, '2023-04-11 21:35:31', '2023-04-11 21:55:34');
INSERT INTO `{PREFIX}admin_node` VALUES (143, 142, 'system', '创建', NULL, '', 'crontabApi/add', '', 1, 1, 0, 1, '2023-04-11 21:55:28', '2023-04-11 21:57:19');
INSERT INTO `{PREFIX}admin_node` VALUES (144, 142, 'system', '编辑', NULL, '', 'crontabApi/edit', '', 1, 1, 0, 1, '2023-04-11 21:56:08', '2023-04-11 21:57:24');
INSERT INTO `{PREFIX}admin_node` VALUES (145, 142, 'system', '删除', NULL, '', 'crontabApi/del', '', 1, 1, 0, 1, '2023-04-11 21:56:31', '2023-04-11 21:57:29');
INSERT INTO `{PREFIX}admin_node` VALUES (146, 142, 'system', '重启', NULL, '', 'crontabApi/reload', '', 1, 1, 0, 1, '2023-04-11 21:56:59', '2023-04-11 21:57:34');
INSERT INTO `{PREFIX}admin_node` VALUES (147, 142, 'system', '日志', NULL, '', 'crontabApi/flow', '', 1, 1, 0, 1, '2023-04-11 21:58:11', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (148, 23, 'system', '修改余额', NULL, '', 'user/balance', '', 1, 1, 0, 1, '2023-04-12 22:26:04', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (149, 105, 'coupon', '商家优惠券', '/coupon', 'el-icon-Ticket', '', '', 2, 2, 98, 1, '2023-04-25 21:45:25', '2024-06-10 09:35:05');
INSERT INTO `{PREFIX}admin_node` VALUES (150, 149, 'coupon', '优惠券列表', '/coupon/index', '', 'addons/coupon/admin.index/index', 'coupon/index', 2, 2, 98, 1, '2023-04-25 21:45:25', '2023-04-25 21:45:25');
INSERT INTO `{PREFIX}admin_node` VALUES (152, 150, 'coupon', '作废', NULL, '', 'addons/coupon/admin.index/close', '', 1, 1, 0, 1, '2023-04-25 21:45:25', '2023-04-25 21:45:25');
INSERT INTO `{PREFIX}admin_node` VALUES (153, 150, 'coupon', '用户领取记录', NULL, '', 'addons/coupon/admin.index/log', '', 1, 1, 0, 1, '2023-04-25 21:45:25', '2023-04-25 21:45:25');
INSERT INTO `{PREFIX}admin_node` VALUES (154, 149, 'coupon', '领取记录', '/coupon/receive', '', 'addons/coupon/admin.receiveLog/index', 'coupon/receive', 2, 2, 90, 1, '2023-04-25 21:45:25', '2023-04-25 21:45:25');
INSERT INTO `{PREFIX}admin_node` VALUES (155, 105, 'seckill', '限时秒杀', '/seckill', 'el-icon-timer', '', '', 2, 2, 98, 1, '2023-04-25 21:45:37', '2023-04-25 21:45:37');
INSERT INTO `{PREFIX}admin_node` VALUES (156, 155, 'seckill', '秒杀商品', '/seckill/index', '', 'addons/seckill/admin.seckill/index', 'seckill/index', 2, 2, 98, 1, '2023-04-25 21:45:37', '2023-04-25 21:45:37');
INSERT INTO `{PREFIX}admin_node` VALUES (157, 156, 'seckill', '审核', NULL, '', 'addons/seckill/admin.seckill/check', '', 1, 1, 0, 1, '2023-04-25 21:45:37', '2024-05-28 22:41:05');
INSERT INTO `{PREFIX}admin_node` VALUES (158, 156, 'seckill', '下架', NULL, '', 'addons/seckill/admin.seckill/unshelf', '', 1, 1, 0, 1, '2023-04-25 21:45:37', '2024-05-28 22:41:20');
INSERT INTO `{PREFIX}admin_node` VALUES (159, 156, 'seckill', '强制关闭', NULL, '', 'addons/seckill/admin.seckill/close', '', 1, 1, 0, 1, '2023-04-25 21:45:37', '2024-05-28 22:42:04');
INSERT INTO `{PREFIX}admin_node` VALUES (160, 155, 'seckill', '秒杀配置', '/seckill/time', '', 'addons/seckill/admin.seckillTime/index', 'seckill/time', 2, 2, 98, 1, '2023-04-25 21:45:37', '2023-04-25 21:45:37');
INSERT INTO `{PREFIX}admin_node` VALUES (161, 160, 'seckill', '添加', NULL, '', 'addons/seckill/admin.seckillTime/add', '', 1, 1, 0, 1, '2023-04-25 21:45:37', '2023-04-25 21:45:37');
INSERT INTO `{PREFIX}admin_node` VALUES (162, 160, 'seckill', '编辑', NULL, '', 'addons/seckill/admin.seckillTime/edit', '', 1, 1, 0, 1, '2023-04-25 21:45:37', '2023-04-25 21:45:37');
INSERT INTO `{PREFIX}admin_node` VALUES (163, 160, 'seckill', '删除', NULL, '', 'addons/seckill/admin.seckillTime/del', '', 1, 1, 0, 1, '2023-04-25 21:45:37', '2023-04-25 21:45:37');
INSERT INTO `{PREFIX}admin_node` VALUES (164, 0, 'agent', '分销', '/agent', 'el-icon-Promotion', '', '', 2, 2, 88, 1, '2023-05-21 22:36:00', '2023-05-21 22:36:00');
INSERT INTO `{PREFIX}admin_node` VALUES (166, 164, 'agent', '分销员', '/agent/user', 'el-icon-user', 'addons/agent/admin.agentUser/index', 'agent/user', 2, 2, 99, 1, '2023-05-21 22:36:00', '2023-05-21 22:36:00');
INSERT INTO `{PREFIX}admin_node` VALUES (167, 166, 'agent', '推广人详情', NULL, '', 'addons/agent/admin.agentUser/detail', '', 1, 1, 0, 1, '2023-05-21 22:36:00', '2023-05-21 22:36:00');
INSERT INTO `{PREFIX}admin_node` VALUES (168, 166, 'agent', '取消资格', NULL, '', 'addons/agent/admin.agentUser/del', '', 1, 1, 0, 1, '2023-05-21 22:36:00', '2023-05-21 22:36:00');
INSERT INTO `{PREFIX}admin_node` VALUES (169, 164, 'agent', '分销商品', '/agent/goods', 'el-icon-Goods', 'addons/agent/admin.agentGoods/index', 'agent/goods', 2, 2, 70, 1, '2023-05-21 22:36:00', '2023-05-21 22:36:00');
INSERT INTO `{PREFIX}admin_node` VALUES (170, 169, 'agent', '删除', NULL, '', 'addons/agent/admin.agentGoods/del', '', 1, 1, 0, 1, '2023-05-21 22:36:00', '2023-05-21 22:36:00');
INSERT INTO `{PREFIX}admin_node` VALUES (172, 169, 'agent', '添加', NULL, '', 'addons/agent/admin.agentGoods/add', '', 1, 1, 0, 1, '2023-05-21 22:36:00', '2023-05-21 22:36:00');
INSERT INTO `{PREFIX}admin_node` VALUES (173, 164, 'agent', '分销等级', '/agent/level', 'el-icon-TrendCharts', 'addons/agent/admin.agentLevel/index', 'agent/level', 2, 2, 80, 1, '2023-05-21 22:36:00', '2023-05-21 22:36:00');
INSERT INTO `{PREFIX}admin_node` VALUES (174, 173, 'agent', '删除', NULL, '', 'addons/agent/admin.agentLevel/del', '', 1, 1, 0, 1, '2023-05-21 22:36:00', '2023-05-21 22:36:00');
INSERT INTO `{PREFIX}admin_node` VALUES (175, 173, 'agent', '编辑', NULL, '', 'addons/agent/admin.agentLevel/edit', '', 1, 1, 0, 1, '2023-05-21 22:36:00', '2023-05-21 22:36:00');
INSERT INTO `{PREFIX}admin_node` VALUES (176, 173, 'agent', '新增', NULL, '', 'addons/agent/admin.agentLevel/add', '', 1, 1, 0, 1, '2023-05-21 22:36:00', '2023-05-21 22:36:00');
INSERT INTO `{PREFIX}admin_node` VALUES (177, 164, 'agent', '分销设置', '/agent/setting', 'el-icon-setting', 'addons/agent/admin.agent/setting', 'agent/setting', 2, 2, 90, 1, '2023-05-21 22:36:00', '2023-05-21 22:36:00');
INSERT INTO `{PREFIX}admin_node` VALUES (178, 0, 'system', '财务', '/finance', 'el-icon-Money', '', '', 2, 2, 80, 1, '2023-05-27 18:27:31', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (179, 178, 'system', '财务记录', '/financeLog', 'el-icon-Reading', '', '', 2, 2, 99, 1, '2023-05-27 18:29:52', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (180, 179, 'system', '余额充值', '/financeLog/index', '', 'financeLog/index', 'financeLog/index', 2, 2, 99, 1, '2023-05-27 18:31:58', '2023-05-27 18:32:43');
INSERT INTO `{PREFIX}admin_node` VALUES (181, 178, 'agent', '佣金记录', '/applyLog', 'el-icon-WalletFilled', '', '', 2, 2, 98, 1, '2023-05-27 18:34:52', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (182, 181, 'agent', '佣金提现', '/agent/applyLog', '', 'addons/agent/admin.agent/applyLog', 'financeLog/applyLog', 2, 2, 0, 1, '2023-05-27 18:36:47', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (183, 166, 'agent', '分销订单', NULL, '', 'addons/agent/admin.agentUser/order', '', 1, 1, 0, 1, '2023-05-27 18:42:05', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (184, 166, 'agent', '修改等级', NULL, '', 'addons/agent/admin.agentUser/level', '', 1, 1, 0, 1, '2023-06-03 11:28:33', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (185, 166, 'agent', '指定分销员', NULL, '', 'addons/agent/admin.agentUser/set', '', 1, 1, 0, 1, '2023-06-03 15:20:44', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (186, 122, 'system', '修改密码', NULL, '', 'index/password', '', 1, 1, 0, 1, '2023-06-09 23:09:27', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (187, 0, 'diy', '装修', '/diy', 'el-icon-BrushFilled', '', '', 2, 2, 80, 1, '2023-06-11 09:10:24', '2023-06-11 09:13:12');
INSERT INTO `{PREFIX}admin_node` VALUES (188, 187, 'diy', '手机端', '/diy/mobile', 'el-icon-Cellphone', 'addons/diy/admin.diy/index', 'diy/edit', 2, 2, 99, 1, '2023-06-11 09:14:47', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (189, 188, 'diy', '装修', NULL, '', '', '', 1, 1, 0, 1, '2023-06-11 09:22:13', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (190, 187, 'diy', '分类风格', '/diy/cate', 'el-icon-Menu', 'addons/diy/admin.diy/cate', 'diy/cate', 2, 2, 80, 1, '2023-06-11 09:22:49', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (191, 105, 'integral', '积分商城', '/integral', 'el-icon-Coin', '', '', 2, 2, 97, 1, '2023-07-18 21:17:58', '2023-07-18 21:25:47');
INSERT INTO `{PREFIX}admin_node` VALUES (192, 191, 'integral', '积分设置', '/integral/set', '', 'addons/integral/admin.index/set', 'integral/set', 2, 2, 98, 1, '2023-07-18 21:26:53', '2023-07-18 21:28:14');
INSERT INTO `{PREFIX}admin_node` VALUES (193, 191, 'integral', '签到奖励', '/integral/sign', '', 'addons/integral/admin.index/sign', 'integral/sign', 2, 2, 97, 1, '2023-07-18 22:42:15', '2023-07-18 22:42:27');
INSERT INTO `{PREFIX}admin_node` VALUES (194, 191, 'integral', '积分商品', '/integral/goods', '', 'addons/integral/admin.goods/index', 'integral/goods', 2, 2, 90, 1, '2023-07-19 21:28:57', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (195, 194, 'integral', '审核', NULL, '', 'addons/integral/admin.goods/check', '', 1, 1, 0, 1, '2023-07-21 11:12:37', '2024-06-02 23:05:19');
INSERT INTO `{PREFIX}admin_node` VALUES (196, 194, 'integral', '下架', NULL, '', 'addons/integral/admin.goods/unshelf', '', 1, 1, 0, 1, '2023-07-21 11:14:30', '2024-06-02 23:06:01');
INSERT INTO `{PREFIX}admin_node` VALUES (198, 191, 'integral', '积分订单', '/integral/order', '', 'addons/integral/admin.order/index', 'integral/order', 2, 2, 0, 1, '2023-07-30 15:17:13', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (201, 198, 'integral', '订单详情', NULL, '', 'addons/integral/admin.order/detail', '', 1, 1, 0, 1, '2023-07-30 15:56:38', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (202, 105, 'groupon', '拼团活动', '/groupon', 'el-icon-Goods', '', '', 2, 2, 96, 1, '2023-08-02 09:05:01', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (203, 202, 'groupon', '拼团商品', '/groupon/goods', '', 'addons/groupon/admin.goods/index', 'groupon/goods', 2, 2, 99, 1, '2023-07-31 21:38:31', '2023-07-31 21:39:44');
INSERT INTO `{PREFIX}admin_node` VALUES (204, 203, 'groupon', '审核', NULL, '', 'addons/groupon/admin.goods/check', '', 1, 1, 0, 1, '2023-07-31 21:39:21', '2024-06-03 23:30:16');
INSERT INTO `{PREFIX}admin_node` VALUES (205, 203, 'groupon', '强制下架', NULL, '', 'addons/groupon/admin.goods/unshelf', '', 1, 1, 0, 1, '2023-07-31 21:40:03', '2024-06-03 23:30:48');
INSERT INTO `{PREFIX}admin_node` VALUES (207, 202, 'groupon', '拼团列表', '/groupon/order', '', 'addons/groupon/admin.order/index', 'groupon/order', 2, 2, 0, 1, '2023-08-09 22:20:07', '2023-08-09 22:20:12');
INSERT INTO `{PREFIX}admin_node` VALUES (208, 207, 'groupon', '拼团详情', NULL, '', 'addons/groupon/admin.order/detail', '', 1, 1, 0, 1, '2023-08-09 22:20:37', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (209, 122, 'census', '商品统计', '/census/goods', 'el-icon-Goods', 'addons/census/admin.census/goods', 'census/goods', 2, 2, 80, 1, '2023-08-10 22:20:14', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (210, 209, 'census', '商品排行', NULL, '', 'addons/census/admin.census/goodsRank', '', 1, 1, 0, 1, '2023-08-14 22:13:56', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (212, 105, 'wechat', '微信公众号', '/wechat', 'el-icon-Monitor', '', '', 2, 2, 95, 1, '2023-09-04 21:31:00', '2023-09-04 21:31:09');
INSERT INTO `{PREFIX}admin_node` VALUES (213, 212, 'wechat', '基础配置', '/wechat/index', '', 'addons/wechat/admin.index/index', 'wechat/index', 2, 2, 0, 1, '2023-09-04 21:31:54', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (214, 212, 'wechat', '公众号菜单', '/wechat/menu', '', 'addons/wechat/admin.index/menu', 'wechat/menu', 2, 2, 0, 1, '2023-09-04 21:32:49', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (215, 212, 'wechat', '自动回复', '/wechat/reply', '', 'addons/wechat/admin.reply/index', 'wechat/reply', 2, 2, 0, 1, '2023-09-04 21:34:02', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (216, 212, 'wechat', '图文管理', '/wechat/imageText', '', 'addons/wechat/admin.imageText/index', 'wechat/imageText', 2, 2, 70, 1, '2023-09-10 23:17:13', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (217, 216, 'wechat', '添加', NULL, '', 'addons/wechat/admin.imageText/add', '', 1, 1, 0, 1, '2023-09-11 22:41:43', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (218, 216, 'wechat', '编辑', NULL, '', 'addons/wechat/admin.imageText/edit', '', 1, 1, 0, 1, '2023-09-11 22:42:14', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (219, 216, 'wechat', '删除', NULL, '', 'addons/wechat/admin.imageText/del', '', 1, 1, 0, 1, '2023-09-11 22:42:37', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (220, 215, 'wechat', '关键字列表', NULL, '', 'addons/wechat/admin.reply/keyword', '', 1, 1, 0, 1, '2023-09-14 23:42:50', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (221, 215, 'wechat', '添加关键字', NULL, '', 'addons/wechat/admin.reply/add', '', 1, 1, 0, 1, '2023-09-14 23:43:33', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (222, 215, 'wechat', '编辑关键字', NULL, '', 'addons/wechat/admin.reply/edit', '', 1, 1, 0, 1, '2023-09-14 23:43:48', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (223, 215, 'wechat', '删除关键字', NULL, '', 'addons/wechat/admin.reply/del', '', 1, 1, 0, 1, '2023-09-14 23:44:03', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (225, 105, 'bargain', '砍价活动', '/bargain', 'el-icon-Scissor', '', '', 2, 2, 0, 1, '2023-09-26 22:46:44', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (226, 225, 'bargain', '砍价商品', '/bargain/goods', '', 'addons/bargain/admin.goods/index', 'bargain/goods', 2, 2, 0, 1, '2023-09-26 22:47:11', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (227, 226, 'bargain', '添加', NULL, '', 'addons/bargain/admin.goods/add', '', 1, 1, 0, 1, '2023-09-26 22:48:09', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (228, 226, 'bargain', '编辑', NULL, '', 'addons/bargain/admin.goods/edit', '', 1, 1, 0, 1, '2023-09-26 22:49:31', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (229, 226, 'bargain', '删除', NULL, '', 'addons/bargain/admin.goods/del', '', 1, 1, 0, 1, '2023-09-26 22:49:51', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (230, 225, 'bargain', '砍价订单', '/bargain/order', '', 'addons/bargain/admin.order/index', 'bargain/order', 2, 2, 0, 1, '2023-10-21 12:47:55', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (231, 230, 'bargain', '详情', NULL, '', 'addons/bargain/admin.goods/info', '', 1, 1, 0, 1, '2023-10-21 12:48:37', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (232, 105, 'vip', '超级会员', '/vip', 'el-icon-odometer', '', '', 2, 2, 0, 1, '2023-10-23 22:02:29', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (233, 232, 'vip', '会员卡管理', '/vip/index', '', 'addons/vip/admin.index/index', 'vip/index', 2, 2, 0, 1, '2023-10-23 22:11:04', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (234, 233, 'vip', '新增', NULL, '', 'addons/vip/admin.index/add', '', 1, 1, 0, 1, '2023-10-23 22:11:48', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (235, 233, 'vip', '编辑', NULL, '', 'addons/vip/admin.index/edit', '', 1, 1, 0, 1, '2023-10-23 22:12:06', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (236, 233, 'vip', '删除', NULL, '', 'addons/vip/admin.index/del', '', 1, 1, 0, 1, '2023-10-23 22:12:33', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (237, 232, 'vip', '会员记录', '/vip/order', '', 'addons/vip/admin.order/index', 'vip/order', 2, 2, 0, 1, '2023-12-14 15:54:52', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (238, 187, 'diy', '主题风格', '/diy/theme', 'el-icon-brush', 'addons/diy/admin.diy/theme', 'diy/theme', 2, 2, 90, 1, '2024-01-07 19:30:59', '2024-01-07 19:31:20');
INSERT INTO `{PREFIX}admin_node` VALUES (239, 0, 'system', '商户', '/seller', 'el-icon-Shop', '', '', 2, 2, 90, 1, '2024-03-01 23:51:29', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (240, 239, 'system', '商户管理', '/sellerIndex', 'el-icon-Shop', '', '', 2, 2, 99, 1, '2024-03-01 23:54:33', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (241, 240, 'system', '入驻申请', '/seller/apply', '', 'seller/apply', 'seller/apply', 2, 2, 99, 1, '2024-03-01 23:56:43', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (242, 240, 'system', '商户列表', '/seller/index', '', 'seller/index', 'seller/index', 2, 2, 90, 1, '2024-03-01 23:57:50', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (243, 239, 'system', '经营类目', '/sellerCate/index', 'el-icon-List', 'sellerCate/index', 'sellerCate/index', 2, 2, 80, 1, '2024-03-01 23:59:44', '2024-03-02 08:30:52');
INSERT INTO `{PREFIX}admin_node` VALUES (244, 239, 'system', '商户类型', '/sellerType/index', 'el-icon-Checked', 'sellerType/index', 'sellerType/index', 2, 2, 0, 1, '2024-03-02 00:07:19', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (246, 241, 'system', '入驻审核', '', '', 'seller/pass', '', 1, 1, 0, 1, '2024-03-02 22:19:39', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (247, 241, 'system', '删除申请', '', '', 'seller/selApply', '', 1, 1, 0, 1, '2024-03-03 10:43:59', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (248, 242, 'system', '编辑商户', '', '', 'seller/edit', '', 1, 1, 0, 1, '2024-03-04 22:36:26', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (249, 242, 'system', '添加商户', '', '', 'seller/add', '', 1, 1, 0, 1, '2024-03-04 22:36:39', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (250, 242, 'system', '商户详情', '', '', 'seller/detail', '', 1, 1, 0, 1, '2024-03-05 22:03:10', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (251, 43, 'system', '平台参数', '/goodsAttr/index', '', 'goodsAttr/index', 'goodsAttr/index', 2, 2, 0, 1, '2024-03-06 20:22:22', '2024-03-06 20:34:03');
INSERT INTO `{PREFIX}admin_node` VALUES (252, 43, 'system', '商户参数', '/goodsAttr/seller', '', 'goodsAttr/seller', 'goodsAttr/seller', 2, 2, 0, 1, '2024-03-06 20:23:13', '2024-03-06 21:26:02');
INSERT INTO `{PREFIX}admin_node` VALUES (253, 47, 'system', '审核', '', '', 'goods/examine', '', 1, 1, 0, 1, '2024-03-07 22:36:34', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (254, 27, 'system', '保障服务', '/goodsEnsure/index', 'el-icon-Notebook', 'goodsEnsure/index', 'goodsEnsure/index', 2, 2, 0, 1, '2024-03-10 22:24:33', '2024-03-10 22:26:50');
INSERT INTO `{PREFIX}admin_node` VALUES (255, 254, 'system', '添加', '', '', 'goodsEnsure/add', '', 1, 1, 0, 1, '2024-03-10 22:24:58', '2024-03-10 22:27:08');
INSERT INTO `{PREFIX}admin_node` VALUES (256, 254, 'system', '编辑', '', '', 'goodsEnsure/edit', '', 1, 1, 0, 1, '2024-03-10 22:25:13', '2024-03-10 22:26:57');
INSERT INTO `{PREFIX}admin_node` VALUES (257, 254, 'system', '删除', '', '', 'goodsEnsure/del', '', 1, 1, 0, 1, '2024-03-10 22:25:23', '2024-03-10 22:27:03');
INSERT INTO `{PREFIX}admin_node` VALUES (258, 156, 'system', '打开商品', '', '', 'addons/seckill/admin.seckill/open', '', 1, 1, 0, 1, '2024-05-31 23:49:23', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (259, 105, 'system', '平台优惠券', '/sellerCoupon', 'el-icon-Ticket', '', '', 2, 2, 99, 1, '2024-06-10 09:36:03', '2024-06-10 09:36:19');
INSERT INTO `{PREFIX}admin_node` VALUES (260, 150, 'system', '查看详情', '', '', 'addons/coupon/admin.index/detail', '', 1, 1, 0, 1, '2024-06-10 17:14:30', '2024-06-10 17:14:46');
INSERT INTO `{PREFIX}admin_node` VALUES (261, 259, 'system', '平台优惠券', '/platformCoupon/index', '', 'addons/coupon/admin.platform/index', 'platformCoupon/index', 2, 2, 99, 1, '2024-06-10 22:54:40', '2024-06-10 23:01:26');
INSERT INTO `{PREFIX}admin_node` VALUES (262, 261, 'system', '添加', '', '', 'addons/coupon/admin.platform/add', '', 1, 1, 0, 1, '2024-06-10 22:55:28', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (263, 261, 'system', '作废', '', '', 'addons/coupon/admin.platform/close', '', 1, 1, 0, 1, '2024-06-10 22:55:53', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (264, 261, 'system', '领取详情', '', '', 'addons/coupon/admin.platform/log', '', 1, 1, 0, 1, '2024-06-10 22:56:06', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (265, 259, 'system', '领取记录', '/platformCoupon/receive', '', 'addons/coupon/admin.receiveLog/platform', 'platformCoupon/receive', 2, 2, 0, 1, '2024-06-10 22:57:38', '2024-06-10 22:58:38');
INSERT INTO `{PREFIX}admin_node` VALUES (266, 239, 'system', '商户菜单', '/sellerMenu/index', 'el-icon-Menu', '/sellerMenu/index', 'sellerMenu/index', 2, 2, 0, 1, '2024-07-17 10:12:01', '2024-07-17 10:21:39');
INSERT INTO `{PREFIX}admin_node` VALUES (267, 266, 'system', '添加菜单', '/sellerMenu/save', '', '/sellerMenu/add', 'sellerMenu/save', 1, 1, 0, 1, '2024-07-17 10:19:31', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (268, 266, 'system', '编辑菜单', '/sellerMenu/save', '', '/sellerMenu/edit', 'sellerMenu/save', 1, 1, 0, 1, '2024-07-17 10:20:16', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (269, 266, 'system', '删除菜单', '/sellerMenu/del', '', '/sellerMenu/del', 'sellerMenu/del', 1, 1, 0, 1, '2024-07-17 10:20:47', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (270, 242, 'system', '登录', '', '', '/seller/login', '', 1, 1, 0, 1, '2024-07-17 11:20:38', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (271, 179, 'system', '提现记录', '/financeLog/withdraw', '', 'financeLog/withdraw', 'financeLog/withdraw', 2, 2, 0, 1, '2024-07-19 09:50:57', NULL);
INSERT INTO `{PREFIX}admin_node` VALUES (272, 271, 'system', '审核', '', '', 'financeLog/check', '', 1, 1, 0, 1, '2024-07-19 09:52:22', NULL);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}admin_role
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}admin_role`;
CREATE TABLE `{PREFIX}admin_role` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '角色id',
    `name` varchar(55) CHARACTER SET utf8mb4 DEFAULT '' COMMENT '角色名称',
    `role_node` text CHARACTER SET utf8mb4 COMMENT '角色拥有的菜单节点',
    `status` tinyint(1) DEFAULT '1' COMMENT '状态  1 有效 2 无效',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='角色表';

-- ----------------------------
-- Records of {PREFIX}admin_role
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}admin_role` VALUES (1, '超级管理员', '*', 1, '2022-06-25 20:38:45', NULL);
INSERT INTO `{PREFIX}admin_role` VALUES (2, '运维人员', '123,27,47,48,49,50,64,65,224,28,29,30,31,39,40,41,42,43,44,45,46,101,102,87,88,89,90,91,92,93,94,97,95,96,99,100,166,167,168,183,184,185,122,164,122,123', 1, '2024-02-24 18:52:06', NULL);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}admin_user
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}admin_user`;
CREATE TABLE `{PREFIX}admin_user` (
     `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '管理员id',
     `code` varchar(32) COLLATE utf8mb4_bin DEFAULT '' COMMENT '唯一标识',
     `name` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '登录名称',
     `nickname` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '昵称',
     `password` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '管理员密码',
     `salt` varchar(32) COLLATE utf8mb4_bin DEFAULT '' COMMENT '当前用户加密盐',
     `avatar` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '管理员头像',
     `role_id` int(11) DEFAULT '0' COMMENT '所属角色id',
     `last_login_ip` varchar(55) COLLATE utf8mb4_bin DEFAULT '' COMMENT '最近一次登录ip',
     `last_login_time` datetime DEFAULT NULL COMMENT '最近一次登录时间',
     `last_login_agent` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '最近一次登录设备',
     `status` tinyint(2) DEFAULT '1' COMMENT '1 正常 2 禁用',
     `create_time` datetime DEFAULT NULL COMMENT '添加时间',
     `update_time` datetime DEFAULT NULL COMMENT '更新时间',
     PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='用户表';

-- ----------------------------
-- Records of {PREFIX}admin_user
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}admin_user` VALUES (1, '60f7f2a3d9337', 'admin', '管理员', '9f403ff3188bf088f4c3f733b5b768136f368a21', '658f8ea6491c5', '{DOMAIN}/static/admin/default/image/avatar.png', 1, '127.0.0.1', '2024-07-24 23:37:50', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36', 1, '2022-06-19 22:47:15', '2022-06-25 21:25:55');
INSERT INTO `{PREFIX}admin_user` VALUES (2, '65d9ca729a1a2', 'yunwei', '运维', '536656109e7e45204f6091d96eb68b49277543df', 'q3lba23#$MOy10', '{DOMAIN}/storage/local/20230715/0df2fbbbd05cc556418029f24eb59690.png', 2, '127.0.0.1', '2024-02-24 20:46:39', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36', 1, '2024-02-24 18:52:34', NULL);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}agent_goods
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}agent_goods`;
CREATE TABLE `{PREFIX}agent_goods` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户',
    `goods_id` int(11) DEFAULT '0' COMMENT '商品的id',
    `percent` decimal(10,2) DEFAULT '0.00' COMMENT '提成比例',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_goods` (`goods_id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 ROW_FORMAT=DYNAMIC COMMENT='分销商品表';

-- ----------------------------
-- Table structure for {PREFIX}agent_level
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}agent_level`;
CREATE TABLE `{PREFIX}agent_level` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `level` int(3) DEFAULT '1' COMMENT '等级值',
    `name` varchar(155) DEFAULT '' COMMENT '等级名称',
    `percent` decimal(10,4) DEFAULT '0.0000' COMMENT '上浮分成比例',
    `level_up_way` tinyint(2) DEFAULT '1' COMMENT '升级方式 1:满足任意条件 2:满足全部条件',
    `config` text COMMENT '配置信息',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_level` (`level`,`percent`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 ROW_FORMAT=DYNAMIC COMMENT='分销等级';

-- ----------------------------
-- Records of {PREFIX}agent_level
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}agent_level` VALUES (1, 0, '默认等级', 0.0500, 1, '[]', '2023-05-27 18:11:35', NULL);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}agent_order
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}agent_order`;
CREATE TABLE `{PREFIX}agent_order` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `order_id` int(11) DEFAULT '0' COMMENT '订单id',
    `order_no` varchar(55) DEFAULT '' COMMENT '订单号',
    `buy_user_id` int(11) DEFAULT '0' COMMENT '购买人id',
    `agent_user_id` int(11) DEFAULT '0' COMMENT '返佣人id',
    `order_amount` decimal(10,2) DEFAULT '0.00' COMMENT '订单金额',
    `pay_amount` decimal(10,2) DEFAULT '0.00' COMMENT '支付金额',
    `agent_percent` varchar(155) DEFAULT '' COMMENT '返佣比例',
    `spread_amount` decimal(10,2) DEFAULT '0.00' COMMENT '返佣金额',
    `status` tinyint(2) DEFAULT '1' COMMENT '1:待结算  2:冻结中 3:已退款 4:已结算',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_order` (`agent_user_id`,`status`,`create_time`) USING BTREE,
    KEY `idx_order_id` (`order_id`,`status`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 ROW_FORMAT=DYNAMIC COMMENT='分销订单';

-- ----------------------------
-- Table structure for {PREFIX}agent_rebate_frozen
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}agent_rebate_frozen`;
CREATE TABLE `{PREFIX}agent_rebate_frozen` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `order_id` int(11) DEFAULT '0' COMMENT '关联的订单id',
    `overdue_time` datetime DEFAULT NULL COMMENT '可解冻日期',
    `agent_order_id` int(11) DEFAULT NULL COMMENT '关联的推广订单id',
    `user_id` int(11) DEFAULT '0' COMMENT '结算人',
    `spread_amount` decimal(10,2) DEFAULT '0.00' COMMENT '结算金额',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_search` (`order_id`,`overdue_time`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 ROW_FORMAT=DYNAMIC COMMENT='佣金冻结表';

-- ----------------------------
-- Records of {PREFIX}agent_rebate_frozen
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}agent_rebate_frozen` VALUES (1, 3, '2024-07-16 16:18:02', 1, 1, 0.01, '2024-07-16 16:18:02');
INSERT INTO `{PREFIX}agent_rebate_frozen` VALUES (2, 4, '2024-07-16 17:08:45', 2, 2, 0.01, '2024-07-16 17:08:45');
INSERT INTO `{PREFIX}agent_rebate_frozen` VALUES (3, 5, '2024-07-17 22:18:56', 3, 1, 0.01, '2024-07-17 22:18:56');
INSERT INTO `{PREFIX}agent_rebate_frozen` VALUES (4, 1, '2024-07-17 22:25:38', 4, 1, 0.01, '2024-07-17 22:25:38');
INSERT INTO `{PREFIX}agent_rebate_frozen` VALUES (6, 3, '2024-07-17 22:31:28', 6, 1, 0.01, '2024-07-17 22:31:28');
INSERT INTO `{PREFIX}agent_rebate_frozen` VALUES (7, 4, '2024-07-17 22:32:45', 7, 1, 0.01, '2024-07-17 22:32:45');
INSERT INTO `{PREFIX}agent_rebate_frozen` VALUES (8, 5, '2024-07-18 16:58:39', 8, 2, 0.01, '2024-07-18 16:58:39');
INSERT INTO `{PREFIX}agent_rebate_frozen` VALUES (9, 6, '2024-07-18 17:34:51', 9, 2, 0.01, '2024-07-18 17:34:51');
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}agent_user
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}agent_user`;
CREATE TABLE `{PREFIX}agent_user` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `user_id` int(11) DEFAULT '0' COMMENT '用户id',
    `level_id` int(11) DEFAULT '0' COMMENT '推广等级',
    `parent_spread_id` int(11) DEFAULT '0' COMMENT '上级推广员id',
    `spread_num` int(11) DEFAULT '0' COMMENT '下级人员数',
    `bind_time` datetime DEFAULT NULL COMMENT '绑定时间',
    `agent_order_num` int(11) DEFAULT '0' COMMENT '提成单量',
    `agent_order_amount` decimal(12,2) DEFAULT '0.00' COMMENT '提成订单金额',
    `agent_pay_amount` decimal(12,2) DEFAULT '0.00' COMMENT '提成实际支付金额',
    `total_bonus` decimal(10,2) DEFAULT '0.00' COMMENT '总佣金数',
    `self_buy_num` int(11) DEFAULT '0' COMMENT '自购订单总数',
    `self_buy_amount` decimal(12,2) DEFAULT '0.00' COMMENT '自购订单金额',
    `self_buy_pay_amount` decimal(12,2) DEFAULT '0.00' COMMENT '自购实际支付总金额',
    `draw_amount` decimal(10,2) DEFAULT '0.00' COMMENT '已提款金额',
    `draw_num` int(11) DEFAULT '0' COMMENT '已提款次数',
    `residue_amount` decimal(10,2) DEFAULT '0.00' COMMENT '剩余可提款金额',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_users` (`parent_spread_id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 ROW_FORMAT=DYNAMIC COMMENT='分销员表';

-- ----------------------------
-- Records of {PREFIX}agent_user
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}agent_user` (`id`, `user_id`, `level_id`, `parent_spread_id`, `spread_num`, `bind_time`, `agent_order_num`, `agent_order_amount`, `agent_pay_amount`, `total_bonus`, `self_buy_num`, `self_buy_amount`, `self_buy_pay_amount`, `draw_amount`, `draw_num`, `residue_amount`, `create_time`, `update_time`) VALUES (3, 1, 1, 0, 0, '2024-07-16 16:16:17', 0, 0.00, 0.00, 0.00, 8, 120.00, 120.00, 0.00, 0, 0.00, '2024-07-16 16:16:17', NULL);
INSERT INTO `{PREFIX}agent_user` (`id`, `user_id`, `level_id`, `parent_spread_id`, `spread_num`, `bind_time`, `agent_order_num`, `agent_order_amount`, `agent_pay_amount`, `total_bonus`, `self_buy_num`, `self_buy_amount`, `self_buy_pay_amount`, `draw_amount`, `draw_num`, `residue_amount`, `create_time`, `update_time`) VALUES (4, 2, 1, 0, 0, '2024-07-16 17:01:24', 0, 0.00, 0.00, 0.00, 3, 30.00, 30.00, 0.00, 0, 0.00, '2024-07-16 17:01:24', NULL);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}agent_withdrawal
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}agent_withdrawal`;
CREATE TABLE `{PREFIX}agent_withdrawal` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'ID',
    `user_id` int(11) DEFAULT '0' COMMENT '申请人id',
    `type` varchar(15) DEFAULT '' COMMENT '提现方式',
    `card_no` varchar(55) DEFAULT '' COMMENT '卡号',
    `name` varchar(155) DEFAULT '' COMMENT '持卡人名',
    `bank` varchar(155) DEFAULT '' COMMENT '所属银行',
    `apply_amount` decimal(12,2) DEFAULT '0.00' COMMENT '提现金额',
    `account` varchar(255) DEFAULT '' COMMENT '微信或支付宝账号',
    `receive_qrcode` varchar(155) DEFAULT '' COMMENT '收款码',
    `status` tinyint(2) DEFAULT NULL COMMENT '状态 1:申请中 2:通过 3:拒绝',
    `desc` varchar(255) DEFAULT '' COMMENT '打款备注',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 ROW_FORMAT=DYNAMIC COMMENT='提现申请';

-- ----------------------------
-- Table structure for {PREFIX}article
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}article`;
CREATE TABLE `{PREFIX}article` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '文章id',
    `title` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '文章标题',
    `cate_id` int(11) DEFAULT '0' COMMENT '文章分类id',
    `img` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '封面',
    `desc` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '文章描述',
    `views` int(11) DEFAULT '0' COMMENT '阅读次数',
    `content` text COLLATE utf8mb4_bin COMMENT '文章内容',
    `seo_title` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT 'seo标题',
    `seo_desc` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT 'seo描述',
    `seo_keywords` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT 'seo关键词',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='文章表';

-- ----------------------------
-- Table structure for {PREFIX}article_cate
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}article_cate`;
CREATE TABLE `{PREFIX}article_cate` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '分类id',
    `name` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '分类名',
    `status` tinyint(2) DEFAULT '1' COMMENT '状态 1:启用 2:禁用',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='文章分类表';

-- ----------------------------
-- Table structure for {PREFIX}bargain_activity
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}bargain_activity`;
CREATE TABLE `{PREFIX}bargain_activity` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户的id',
    `goods_id` int(11) DEFAULT '0' COMMENT '砍价商品id',
    `goods_rule` tinyint(2) DEFAULT '1' COMMENT '商品规格 1:单规格 2:多规格',
    `name` varchar(155) DEFAULT '' COMMENT '活动名称',
    `image` varchar(155) DEFAULT '' COMMENT '砍价主图',
    `one_person_buy_limit` int(11) DEFAULT '1' COMMENT '单人发起次数',
    `start_time` datetime DEFAULT NULL COMMENT '活动开始时间',
    `end_time` datetime DEFAULT NULL COMMENT '活动结束时间',
    `buy_way` tinyint(2) DEFAULT '1' COMMENT '购买方式 1:砍到任意金额可购买 2:砍到底价价格才可购买',
    `join_num` int(11) DEFAULT '1' COMMENT '帮砍人数',
    `one_cut_amount` tinyint(2) DEFAULT '1' COMMENT '1:每刀固定金额 2:每刀任意金额',
    `self_cut` tinyint(2) DEFAULT '1' COMMENT '是否允许自己砍价 1:允许 2:不允许',
    `total_amount` decimal(10,2) DEFAULT '0.00' COMMENT '累计成交额',
    `total_num` int(11) DEFAULT '0' COMMENT '参与砍价订单数',
    `sales` int(11) DEFAULT '0' COMMENT '累计砍成次数',
    `status` tinyint(3) DEFAULT '1' COMMENT '活动状态 1:未开始 2:进行中 3:已结束',
    `check_status` tinyint(2) DEFAULT '1' COMMENT '审核 1:待审核 2:审核通过 3:审核拒绝',
    `is_show` tinyint(2) DEFAULT '2' COMMENT '是否上架 1:上架 2:下架 3:关闭',
    `min_bargain_price` decimal(10,2) DEFAULT '0.00' COMMENT '最低砍价金额',
    `bargain_goods_rule` text COMMENT '砍价商品规格',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_list` (`start_time`,`end_time`,`status`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 ROW_FORMAT=DYNAMIC COMMENT='砍价设置';

-- ----------------------------
-- Table structure for {PREFIX}bargain_activity_goods
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}bargain_activity_goods`;
CREATE TABLE `{PREFIX}bargain_activity_goods` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户id',
    `activity_id` int(11) DEFAULT '0' COMMENT '砍价活动id',
    `sku` varchar(191) COLLATE utf8mb4_bin DEFAULT '' COMMENT '砍价商品规格',
    `goods_id` int(11) DEFAULT '0' COMMENT '商品id',
    `image` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '规格图片',
    `goods_price` decimal(10,2) DEFAULT '0.00' COMMENT '商品价格',
    `first_cut_price` decimal(10,2) DEFAULT '0.00' COMMENT '首刀价格',
    `min_price` decimal(10,2) DEFAULT '0.00' COMMENT '砍价最低价',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_sku` (`activity_id`,`sku`) USING BTREE COMMENT '商品查询'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='砍价活动商品';

-- ----------------------------
-- Table structure for {PREFIX}bargain_order
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}bargain_order`;
CREATE TABLE `{PREFIX}bargain_order` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户id',
    `bargain_id` int(11) DEFAULT '0' COMMENT '砍价id',
    `order_id` int(11) DEFAULT '0' COMMENT '关联的订单id',
    `user_id` int(11) DEFAULT '0' COMMENT '发起人',
    `username` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '发起人名',
    `progress` decimal(6,2) DEFAULT '0.00' COMMENT '砍价进度',
    `already_cut_amount` decimal(10,2) DEFAULT '0.00' COMMENT '已砍价格',
    `leave_cut_amount` decimal(10,2) DEFAULT '0.00' COMMENT '剩下的价格',
    `help_user_num` int(11) DEFAULT '0' COMMENT '帮助砍价的人数',
    `status` tinyint(2) DEFAULT '1' COMMENT '状态 1:进行中  2:可以购买  3:已购买',
    `cut_amount_arr` text COLLATE utf8mb4_bin COMMENT '各名额砍价金额数组',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_user` (`bargain_id`,`user_id`,`status`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='砍价订单';

-- ----------------------------
-- Table structure for {PREFIX}bargain_order_detail
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}bargain_order_detail`;
CREATE TABLE `{PREFIX}bargain_order_detail` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户的id',
    `bargain_order_id` int(11) DEFAULT '0' COMMENT '砍价订单id',
    `user_id` int(11) DEFAULT '0' COMMENT '帮砍人id',
    `username` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '帮看人名',
    `avatar` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '帮砍人头像',
    `cut_amount` decimal(10,2) DEFAULT '0.00' COMMENT '砍价金额',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_user` (`bargain_order_id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='砍价订单详情';

-- ----------------------------
-- Table structure for {PREFIX}cart
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}cart`;
CREATE TABLE `{PREFIX}cart` (
    `id` int(11) unsigned NOT NULL AUTO_INCREMENT COMMENT '自增id',
    `user_id` int(11) unsigned DEFAULT '0' COMMENT '用户id',
    `goods_id` int(11) unsigned DEFAULT '0' COMMENT '商品id',
    `title` char(160) CHARACTER SET utf8mb4 DEFAULT '' COMMENT '标题',
    `images` char(255) CHARACTER SET utf8mb4 DEFAULT '' COMMENT '封面图片',
    `original_price` decimal(10,2) unsigned DEFAULT '0.00' COMMENT '原价',
    `price` decimal(10,2) unsigned DEFAULT '0.00' COMMENT '销售价格',
    `goods_num` int(11) unsigned DEFAULT '0' COMMENT '购买数量',
    `total_amount` decimal(10,2) DEFAULT '0.00' COMMENT '总价',
    `rule_id` int(11) DEFAULT '0' COMMENT '规格id',
    `rule_text` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '规格值',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `user_id` (`user_id`) USING BTREE,
    KEY `goods_id` (`goods_id`) USING BTREE,
    KEY `title` (`title`) USING BTREE,
    KEY `goods_num` (`goods_num`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='购物车';

-- ----------------------------
-- Table structure for {PREFIX}census_goods
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}census_goods`;
CREATE TABLE `{PREFIX}census_goods` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户id',
    `goods_views` int(11) DEFAULT '0' COMMENT '商品浏览量',
    `visitor_num` int(11) DEFAULT '0' COMMENT '访客数',
    `add_cart_num` int(11) DEFAULT '0' COMMENT '加购件数',
    `order_num` int(11) DEFAULT '0' COMMENT '下单数',
    `pay_num` int(11) DEFAULT '0' COMMENT '支付数',
    `pay_amount` decimal(12,2) DEFAULT '0.00' COMMENT '总支付金额',
    `cost_amount` decimal(12,2) DEFAULT '0.00' COMMENT '总成本金额',
    `refund_amount` decimal(12,2) DEFAULT '0.00' COMMENT '退款金额',
    `refund_num` int(11) DEFAULT '0' COMMENT '退款件数',
    `visitor_pay_ratio` decimal(12,2) DEFAULT '0.00' COMMENT '访客支付转换率',
    `census_date` date DEFAULT NULL COMMENT '统计日期',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_date` (`census_date`) USING BTREE,
    KEY `idx_seller` (`seller_id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 ROW_FORMAT=DYNAMIC COMMENT='商品统计表';

-- ----------------------------
-- Records of {PREFIX}census_goods
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}census_goods` VALUES (1, 1, 2, 2, 0, 0, 0, 0.00, 0.00, 0.00, 0, 0.00, '2024-07-25', '2024-07-25 22:52:39', '2024-07-25 23:27:45');
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}census_goods_detail
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}census_goods_detail`;
CREATE TABLE `{PREFIX}census_goods_detail` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户id',
    `goods_id` int(11) DEFAULT '0' COMMENT '商品id',
    `goods_name` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '商品名',
    `views` int(11) DEFAULT '0' COMMENT '浏览量',
    `visitor_num` int(11) DEFAULT '0' COMMENT '访客数',
    `add_cart_num` int(11) DEFAULT '0' COMMENT '加入购物车数',
    `order_num` int(11) DEFAULT '0' COMMENT '下单数',
    `pay_num` int(11) DEFAULT '0' COMMENT '支付件数',
    `pay_amount` decimal(12,2) DEFAULT '0.00' COMMENT '支付金额',
    `cost_amount` decimal(12,2) DEFAULT '0.00' COMMENT '支付成本',
    `gross_margin` decimal(12,2) DEFAULT '0.00' COMMENT '毛利率',
    `collection_num` int(11) DEFAULT '0' COMMENT '收藏数',
    `visitor_pay_ratio` decimal(12,2) DEFAULT '0.00' COMMENT '访客支付转换率',
    `census_date` date DEFAULT NULL COMMENT '统计日期',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_date` (`census_date`) USING BTREE,
    KEY `idx_seller` (`seller_id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='商品统计详情';

-- ----------------------------
-- Records of {PREFIX}census_goods_detail
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}census_goods_detail` VALUES (1, 1, 2, 'Xiaomi 13 Ultra 12+256G', 1, 1, 0, 0, 0, 0.00, 0.00, 0.00, 0, 0.00, '2024-07-25', '2024-07-25 22:52:39', NULL);
INSERT INTO `{PREFIX}census_goods_detail` VALUES (2, 1, 1, 'Xiaomi 14', 1, 1, 0, 0, 0, 0.00, 0.00, 0.00, 0, 0.00, '2024-07-25', '2024-07-25 23:27:45', NULL);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}chat_customer
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}chat_customer`;
CREATE TABLE `{PREFIX}chat_customer` (
    `id` int(11) NOT NULL AUTO_INCREMENT,
    `customer_id` varchar(32) CHARACTER SET utf8 DEFAULT NULL COMMENT '访客id',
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
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='访客表';

-- ----------------------------
-- Records of {PREFIX}chat_customer
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}chat_customer` VALUES (1, '1', '小白', 'http://www.yizhifu.com/storage/local/20230414/fe83e6f100973dcb10ab7177d717b576.png', '127.0.0.1', 5, '7ee389f821a8d941018863cc', 1, '0', '内网IP', '2024-07-24 12:49:38', NULL);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}chat_distribution
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}chat_distribution`;
CREATE TABLE `{PREFIX}chat_distribution` (
    `distribute_id` int(11) NOT NULL AUTO_INCREMENT,
    `kefu_map` longtext CHARACTER SET utf8 COMMENT '待分配的客服数组',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户',
    PRIMARY KEY (`distribute_id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='客服分配表';

-- ----------------------------
-- Records of {PREFIX}chat_distribution
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}chat_distribution` VALUES (1, '[{\"id\":5,\"code\":\"6693ea9bab14f\",\"name\":\"ceshidegeren\",\"avatar\":\"{DOMAIN}/statics/admin/default/image/avatar.png\",\"seller_id\":1}]', 1);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}chat_log
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}chat_log`;
CREATE TABLE `{PREFIX}chat_log` (
    `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '日志id',
    `seller_id` int(11) DEFAULT '0' COMMENT '商户id',
    `from_id` varchar(32) CHARACTER SET utf8 DEFAULT NULL COMMENT '网页用户随机编号(仅为记录参考记录)',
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
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='聊天记录表';

-- ----------------------------
-- Records of {PREFIX}chat_log
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}chat_log` VALUES (1, 1, '1', '小白', 'http://www.yizhifu.com/storage/local/20230414/fe83e6f100973dcb10ab7177d717b576.png', '6693ea9bab14f', 'ceshidegeren', '{DOMAIN}/statics/admin/default/image/avatar.png', '1312', 'text', '2024-07-24 12:49:40', NULL);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}chat_now_service
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}chat_now_service`;
CREATE TABLE `{PREFIX}chat_now_service` (
    `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `kefu_id` varchar(32) CHARACTER SET utf8 DEFAULT NULL COMMENT '客服标识',
    `customer_id` varchar(32) CHARACTER SET utf8 DEFAULT NULL COMMENT '访客id',
    `client_id` varchar(32) CHARACTER SET utf8 DEFAULT NULL COMMENT '访客的客户端id',
    `create_time` int(10) DEFAULT NULL COMMENT '记录添加时间',
    `seller_id` int(11) DEFAULT '0' COMMENT '所商户id',
    `service_log_id` int(11) DEFAULT '0' COMMENT '当前服务的日志id',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='当前服务信息表';

-- ----------------------------
-- Records of {PREFIX}chat_now_service
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}chat_now_service` VALUES (1, '5', '1', '7ee389f821a8d941018863cc', 1721796578, 1, 1);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}chat_service_log
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}chat_service_log`;
CREATE TABLE `{PREFIX}chat_service_log` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '服务编号',
    `seller_id` int(11) DEFAULT '0' COMMENT '商户id',
    `customer_id` varchar(55) CHARACTER SET utf8 DEFAULT NULL COMMENT '访客id',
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
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='访客历史接待记录表';

-- ----------------------------
-- Records of {PREFIX}chat_service_log
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}chat_service_log` VALUES (1, 1, '1', '1', '小白', 'http://www.yizhifu.com/storage/local/20230414/fe83e6f100973dcb10ab7177d717b576.png', '127.0.0.1', '6693ea9bab14f', 'ceshidegeren', '2024-07-24 12:49:38', '2024-07-24 22:05:57', 33379, 2);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}chat_word
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}chat_word`;
CREATE TABLE `{PREFIX}chat_word` (
    `id` int(11) NOT NULL AUTO_INCREMENT,
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户id',
    `title` varchar(155) CHARACTER SET utf8 DEFAULT NULL COMMENT '简略标题',
    `word` text CHARACTER SET utf8 COMMENT '常用语内容',
    `cate_id` int(11) DEFAULT NULL COMMENT '所属分类id',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='常用语表';

-- ----------------------------
-- Table structure for {PREFIX}chat_word_cate
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}chat_word_cate`;
CREATE TABLE `{PREFIX}chat_word_cate` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '问题分类id',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户',
    `cate_name` varchar(55) CHARACTER SET utf8mb4 DEFAULT NULL COMMENT '问题分类名称',
    `status` tinyint(1) DEFAULT '1' COMMENT '1 启用 2 禁用',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='常用语分类表';

-- ----------------------------
-- Table structure for {PREFIX}com_images
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}com_images`;
CREATE TABLE `{PREFIX}com_images` (
    `id` int(11) unsigned NOT NULL AUTO_INCREMENT COMMENT '资源id',
    `seller_id` int(11) DEFAULT '0' COMMENT '归属商户',
    `cate_id` int(11) DEFAULT '0' COMMENT '所属分类id',
    `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT '' COMMENT '图片名称',
    `sha1` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT '' COMMENT '文件标识',
    `url` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT '' COMMENT '绝对地址',
    `path` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT '' COMMENT '物理地址',
    `ext` varchar(15) COLLATE utf8mb4_bin DEFAULT '' COMMENT '后缀',
    `folder` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT '' COMMENT '所在文件夹',
    `type` varchar(55) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'local' COMMENT '存储引擎',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_folder` (`folder`(191)) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='图片表';

-- ----------------------------
-- Records of {PREFIX}com_images
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}com_images` VALUES (1, 0, 0, '91fb7fca-facd-41b3-8dac-ac540f758c78.jpeg', '6f2792adb66c15ccc9758b01a6830a8252619d02', '{DOMAIN}/storage/local/20240724/3e6d041d8b6eb848907e968877a34f48.jpeg', '/Users/baiyunfei/www/sparkshop_seller/api/public/storage/local/20240724/3e6d041d8b6eb848907e968877a34f48.jpeg', 'jpeg', 'local/20240724', 'local', '2024-07-24 22:21:41');
INSERT INTO `{PREFIX}com_images` VALUES (2, 0, 0, 'fe83e6f100973dcb10ab7177d717b576.png', '56cb4ab2d141173d2d45b4797c30a20777c6681d', '{DOMAIN}/storage/local/20240724/c3129d4844a663d57798f62d03e97575.png', '/Users/baiyunfei/www/sparkshop_seller/api/public/storage/local/20240724/c3129d4844a663d57798f62d03e97575.png', 'png', 'local/20240724', 'local', '2024-07-24 23:30:50');
INSERT INTO `{PREFIX}com_images` VALUES (3, 1, 1, '28935030a2dcddb7affa28f429b2c658.png', 'fed1813ad53826b65c3760dea3677266ac97a634', '{DOMAIN}/storage/local/20240724/6052e1291db290543d635fad58e54a28.png', '/Users/baiyunfei/www/sparkshop_seller/api/public/storage/local/20240724/6052e1291db290543d635fad58e54a28.png', 'png', 'local/20240724', 'local', '2024-07-24 23:40:24');
INSERT INTO `{PREFIX}com_images` VALUES (4, 1, 1, 'pms_1698307646.42612379.png', '035c32ab09e34ab42a4d4a092b4452dcdded5ca4', '{DOMAIN}/storage/local/20240725/9826a910c85020ebe9aab51f54caa8e6.png', 'D:\\wwwroot\\sparkshop_seller\\api\\public\\storage\\local/20240725\\9826a910c85020ebe9aab51f54caa8e6.png', 'png', 'local\\20240725', 'local', '2024-07-25 14:12:14');
INSERT INTO `{PREFIX}com_images` VALUES (5, 1, 1, '202310251934_a644b98586dc18c0b207d8055049b608.png', '08500ceadb048c817808e3a26cc85109bfc02dce', '{DOMAIN}/storage/local/20240725/521bb735f970afc2b235a7eab1bb6c68.png', 'D:\\wwwroot\\sparkshop_seller\\api\\public\\storage\\local/20240725\\521bb735f970afc2b235a7eab1bb6c68.png', 'png', 'local\\20240725', 'local', '2024-07-25 14:12:20');
INSERT INTO `{PREFIX}com_images` VALUES (6, 1, 1, '微信截图_20240725134729.png', 'bf2950f77f86d3d507d555027b26eff9ec59e4c8', '{DOMAIN}/storage/local/20240725/388b043c9a77a0475df9017e47f82a5e.png', 'D:\\wwwroot\\sparkshop_seller\\api\\public\\storage\\local/20240725\\388b043c9a77a0475df9017e47f82a5e.png', 'png', 'local\\20240725', 'local', '2024-07-25 14:14:54');
INSERT INTO `{PREFIX}com_images` VALUES (7, 1, 0, '202304171458_929aed0b26d157da33d1cf039837b569.png', '8acfd57ad74450e2b282f8d6966d83547f61ad5c', '{DOMAIN}/storage/local/20240725/04d880d6996736096ff1da89daad5b1d.png', 'D:\\wwwroot\\sparkshop_seller\\api\\public\\storage\\local/20240725\\04d880d6996736096ff1da89daad5b1d.png', 'png', 'local\\20240725', 'local', '2024-07-25 16:51:47');
INSERT INTO `{PREFIX}com_images` VALUES (8, 1, 0, 'pms_1681805074.57094989.png', '4539615657ded8c5c7c04cd1576f9e64252bfd98', '{DOMAIN}/storage/local/20240725/4c074451edbd2bce48475e6a680fe688.png', 'D:\\wwwroot\\sparkshop_seller\\api\\public\\storage\\local/20240725\\4c074451edbd2bce48475e6a680fe688.png', 'png', 'local\\20240725', 'local', '2024-07-25 16:51:52');
INSERT INTO `{PREFIX}com_images` VALUES (9, 1, 0, '3.png', 'a539f32473a19c327e3efe9bba9d8119f44d7e88', '{DOMAIN}/storage/local/20240725/8bceddaf7956d2f9c99234afc32843e3.png', 'D:\\wwwroot\\sparkshop_seller\\api\\public\\storage\\local/20240725\\8bceddaf7956d2f9c99234afc32843e3.png', 'png', 'local\\20240725', 'local', '2024-07-25 16:51:55');
INSERT INTO `{PREFIX}com_images` VALUES (10, 2, 12, 'd4488d0d8093853cf2122e9f382c1dac.png', '058b09e2918465dc4d99c4e2c60c3a331d971216', '{DOMAIN}/storage/local/20240725/64aef03fd9e86db5f4b838babd39f2c5.png', '/Users/baiyunfei/www/sparkshop_seller/api/public/storage/local/20240725/64aef03fd9e86db5f4b838babd39f2c5.png', 'png', 'local/20240725', 'local', '2024-07-25 23:01:50');
INSERT INTO `{PREFIX}com_images` VALUES (11, 2, 0, '202405111549_97dca4660f7296b40203119d1f62e0de.png', 'eded540209686bfd6c2249bbcf23f13e13f4e42a', '{DOMAIN}/storage/local/20240725/f946bda8f6a2e02ae72fea32ab838b93.png', '/Users/baiyunfei/www/sparkshop_seller/api/public/storage/local/20240725/f946bda8f6a2e02ae72fea32ab838b93.png', 'png', 'local/20240725', 'local', '2024-07-25 23:05:23');
INSERT INTO `{PREFIX}com_images` VALUES (12, 2, 0, 'f2cf2c4843eed20cf40a227915754f79.jpg', 'd95082776ad28d80b6db6d5aca6f7dc19e6e90af', '{DOMAIN}/storage/local/20240725/6afc67cf3db845df6ab12f80f8a792fd.jpg', '/Users/baiyunfei/www/sparkshop_seller/api/public/storage/local/20240725/6afc67cf3db845df6ab12f80f8a792fd.jpg', 'jpg', 'local/20240725', 'local', '2024-07-25 23:07:06');
INSERT INTO `{PREFIX}com_images` VALUES (13, 2, 0, '202403221728_bb09314672ebb191d2a6eee63dcb09b1.png', '083782a6b4257910f1336458fc9acd2ed71b62c9', '{DOMAIN}/storage/local/20240725/d858c077ac6c7e13b3d02cbdf4ebeb02.png', '/Users/baiyunfei/www/sparkshop_seller/api/public/storage/local/20240725/d858c077ac6c7e13b3d02cbdf4ebeb02.png', 'png', 'local/20240725', 'local', '2024-07-25 23:26:01');
INSERT INTO `{PREFIX}com_images` VALUES (14, 2, 0, '9094f31dbbc936541cf7a9ab7b63324c.jpg', '5cf8432c06c55b56ea5196176929cfac78981c7a', '{DOMAIN}/storage/local/20240725/d534ea58b386297729ae7c8a5edd1fa6.jpg', '/Users/baiyunfei/www/sparkshop_seller/api/public/storage/local/20240725/d534ea58b386297729ae7c8a5edd1fa6.jpg', 'jpg', 'local/20240725', 'local', '2024-07-25 23:26:48');
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}com_images_cate
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}com_images_cate`;
CREATE TABLE `{PREFIX}com_images_cate` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '图片分类id',
    `seller_id` int(11) DEFAULT '0' COMMENT '归属商户id',
    `pid` int(11) DEFAULT '0' COMMENT '上级分类id',
    `name` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '分类名',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='资源图片分类';

-- ----------------------------
-- Records of {PREFIX}com_images_cate
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}com_images_cate` VALUES (1, 1, 0, '默认分类', '2024-03-27 21:45:34', NULL);
INSERT INTO `{PREFIX}com_images_cate` VALUES (12, 2, 0, '智能家居', '2024-07-25 23:01:09', NULL);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}coupon
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}coupon`;
CREATE TABLE `{PREFIX}coupon` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '优惠券id',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户id',
    `coupon_type` tinyint(2) DEFAULT '2' COMMENT '优惠券类型 1:平台券 2:商户券',
    `name` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '优惠券名',
    `type` tinyint(2) DEFAULT '1' COMMENT '类型 1:满减券 2:折扣券',
    `discount` decimal(2,2) DEFAULT '0.00' COMMENT '折扣额',
    `max_discount_amount` decimal(10,2) DEFAULT '0.00' COMMENT '最大优惠金额',
    `amount` decimal(10,2) DEFAULT '0.00' COMMENT '优惠券面额',
    `is_limit_num` tinyint(2) DEFAULT '1' COMMENT '是否限制发放数量 1:是 2:否',
    `total_num` int(11) DEFAULT '0' COMMENT '发放总数量',
    `received_num` int(11) DEFAULT '0' COMMENT '累计领取数量',
    `used_num` int(11) DEFAULT '0' COMMENT '使用数量',
    `max_receive_num` int(11) DEFAULT '0' COMMENT '每人最大领取数量',
    `is_threshold` tinyint(2) DEFAULT '1' COMMENT '是否有门槛 1:是 2:否',
    `threshold_amount` decimal(10,2) DEFAULT '0.00' COMMENT '门槛金额',
    `status` tinyint(2) DEFAULT '1' COMMENT '状态 1:进行中 2:已作废 3:已过期 4:已领完',
    `validity_type` tinyint(2) DEFAULT '1' COMMENT '有效期类型 1:固定日期 2:领取之后',
    `start_time` datetime DEFAULT NULL COMMENT '开始日期',
    `end_time` datetime DEFAULT NULL COMMENT '结束时间',
    `receive_useful_day` int(11) DEFAULT '0' COMMENT '领取之后的有效期天数',
    `join_goods` tinyint(2) DEFAULT '1' COMMENT '商品参与方式 1:全部 2:指定商品',
    `use_type` tinyint(2) DEFAULT '1' COMMENT '使用范围 1:全场通用  2:指定店铺',
    `share_percent` decimal(10,2) DEFAULT '100.00' COMMENT '商家承担比例',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_coupon` (`status`,`join_goods`) USING BTREE,
    KEY `idx_coupon_type` (`coupon_type`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='优惠券';

-- ----------------------------
-- Records of {PREFIX}coupon
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}coupon` VALUES (1, 0, 1, '平台券1', 1, 0.00, -1.00, 5.00, 1, 100, 1, 0, 5, 1, 20.00, 1, 1, '2024-07-16 00:00:00', '2024-08-31 00:00:00', 7, 1, 1, 100.00, NULL, NULL);
INSERT INTO `{PREFIX}coupon` VALUES (2, 1, 2, '商户券', 1, 0.00, -1.00, 10.00, 2, 0, 1, 0, 5, 1, 200.00, 1, 2, NULL, NULL, 7, 1, 1, 100.00, '2024-07-16 17:15:13', NULL);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}coupon_goods
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}coupon_goods`;
CREATE TABLE `{PREFIX}coupon_goods` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户id',
    `coupon_id` int(11) DEFAULT '0' COMMENT '优惠券id',
    `goods_id` int(11) DEFAULT '0' COMMENT '商品的id',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_goods` (`goods_id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='优惠券关联的商品';

-- ----------------------------
-- Table structure for {PREFIX}coupon_receive_log
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}coupon_receive_log`;
CREATE TABLE `{PREFIX}coupon_receive_log` (
     `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
     `seller_id` int(11) DEFAULT '0' COMMENT '商户id',
     `type` tinyint(2) DEFAULT '1' COMMENT '类型 1:店铺券 2:平台券',
     `code` varchar(32) COLLATE utf8mb4_bin DEFAULT '' COMMENT '优惠券码',
     `coupon_id` int(11) DEFAULT '0' COMMENT '优惠券id',
     `coupon_name` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '优惠券名称',
     `order_id` int(11) DEFAULT '0' COMMENT '关联订单的id',
     `user_id` int(11) DEFAULT '0' COMMENT '领取人id',
     `user_name` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '领取人名',
     `status` tinyint(2) DEFAULT '1' COMMENT '状态 1:未使用 2:已使用 3:已过期',
     `used_time` datetime DEFAULT NULL COMMENT '使用时间',
     `start_time` datetime DEFAULT NULL COMMENT '有效期开始',
     `end_time` datetime DEFAULT NULL COMMENT '有效期结束',
     `source` tinyint(2) DEFAULT '1' COMMENT '来源 1:领取 2:商家赠送 3:平台赠送',
     `create_time` datetime DEFAULT NULL COMMENT '创建时间',
     `update_time` datetime DEFAULT NULL COMMENT '更新时间',
     PRIMARY KEY (`id`) USING BTREE,
     KEY `idx_coupon` (`coupon_id`) USING BTREE,
     KEY `idx_code` (`code`) USING BTREE,
     KEY `idx_user` (`user_id`,`status`,`type`,`coupon_id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='优惠券领取详情';

-- ----------------------------
-- Records of {PREFIX}coupon_receive_log
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}coupon_receive_log` VALUES (1, 1, 1, '66963a2705cfc', 2, '商户券', 0, 2, '张三', 1, NULL, '2024-07-16 17:15:19', '2024-07-23 17:15:19', 1, '2024-07-16 17:15:19', NULL);
INSERT INTO `{PREFIX}coupon_receive_log` VALUES (2, 0, 2, '66963a29349c7', 1, '平台券1', 0, 2, '张三', 1, NULL, '2024-07-16 00:00:00', '2024-08-31 00:00:00', 1, '2024-07-16 17:15:21', NULL);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}coupon_use_type
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}coupon_use_type`;
CREATE TABLE `{PREFIX}coupon_use_type` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `coupon_id` int(11) DEFAULT '0' COMMENT '优惠券id',
    `seller_type_id` int(11) DEFAULT NULL COMMENT '商户类型id',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_seller` (`seller_type_id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='平台券指定 商户表';

-- ----------------------------
-- Table structure for {PREFIX}goods
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}goods`;
CREATE TABLE `{PREFIX}goods` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '商品id',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户的id',
    `type` tinyint(2) DEFAULT '1' COMMENT '商品类型 1:实物 2:虚拟 3:卡密',
    `name` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '商品名称',
    `sub_name` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '商品副标题',
    `cate_id` int(11) DEFAULT '0' COMMENT '商品分类',
    `unit` varchar(55) COLLATE utf8mb4_bin DEFAULT '' COMMENT '单位',
    `slider_image` varchar(2000) COLLATE utf8mb4_bin DEFAULT '' COMMENT '轮播图',
    `video_src` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '视频地址',
    `sales` int(11) DEFAULT '0' COMMENT '销量',
    `views` int(11) DEFAULT '0' COMMENT '浏览量',
    `collects` int(11) DEFAULT '0' COMMENT '收藏数',
    `spec` tinyint(2) DEFAULT '1' COMMENT '规格 1:单规格 2:多规格',
    `price` decimal(10,2) DEFAULT '0.00' COMMENT '销售价格',
    `cost_price` decimal(10,2) DEFAULT '0.00' COMMENT '成本价格',
    `original_price` decimal(10,2) DEFAULT '0.00' COMMENT '划线原价',
    `postage` decimal(8,2) DEFAULT '0.00' COMMENT '邮费',
    `spu` varchar(55) COLLATE utf8mb4_bin DEFAULT '' COMMENT '商品编码',
    `stock` int(11) unsigned DEFAULT '0' COMMENT '库存数',
    `weight` decimal(10,2) DEFAULT '0.00' COMMENT '重量 KG',
    `volume` decimal(10,2) DEFAULT '0.00' COMMENT '体积 m³',
    `user_label` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '关联的用户标签',
    `is_show` tinyint(2) DEFAULT '1' COMMENT '是否上架 1:是 2:否 3:违规下架',
    `is_hot` tinyint(2) DEFAULT '2' COMMENT '是否热门 1:是 2:否',
    `is_recommend` tinyint(2) DEFAULT '2' COMMENT '是否推荐 1:是 2:否',
    `is_new` tinyint(2) DEFAULT '2' COMMENT '是否新品 1:是 2:否',
    `is_del` tinyint(2) DEFAULT '2' COMMENT '是否删除 1:是 2:否',
    `shipping_tpl_id` int(11) DEFAULT '0' COMMENT '运费模板id',
    `freight` tinyint(2) DEFAULT '2' COMMENT '运费设置 1:固定 2:运费模板',
    `seo_title` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT 'seo标题',
    `seo_keywords` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT 'seo关键词',
    `seo_desc` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT 'seo描述',
    `status` tinyint(2) DEFAULT '1' COMMENT '状态 1:待审核 2:审核通过 3:审核拒绝',
    `remark` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '审核备注',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_show` (`is_show`) USING BTREE,
    KEY `idx_del` (`is_del`) USING BTREE,
    KEY `idx_stock` (`stock`) USING BTREE,
    KEY `idx_cate_list` (`cate_id`) USING BTREE,
    KEY `idx_status` (`status`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='商品表';

-- ----------------------------
-- Records of {PREFIX}goods
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}goods` VALUES (1, 1, 1, 'Xiaomi 14', '', 0, '台', '[\"{SPDOMAIN}\\/storage\\/local\\/20240725\\/521bb735f970afc2b235a7eab1bb6c68.png\",\"{SPDOMAIN}\\/storage\\/local\\/20240725\\/9826a910c85020ebe9aab51f54caa8e6.png\"]', '', 0, 1, 0, 2, 4599.00, 0.00, 4699.00, 0.00, '', 20000, 0.00, 0.00, '1', 1, 1, 1, 0, 2, 0, 1, '', '', '', 2, '', '2024-07-25 14:15:17', '2024-07-25 17:27:37');
INSERT INTO `{PREFIX}goods` VALUES (2, 1, 1, 'Xiaomi 13 Ultra 12+256G', '', 0, '个', '[\"{SPDOMAIN}\\/storage\\/local\\/20240725\\/4c074451edbd2bce48475e6a680fe688.png\",\"{SPDOMAIN}\\/storage\\/local\\/20240725\\/04d880d6996736096ff1da89daad5b1d.png\"]', '', 0, 2, 0, 1, 3999.00, 3000.00, 4199.00, 0.00, '', 10000, 0.00, 0.00, '2,1', 1, 0, 1, 0, 2, 0, 1, '', '', '', 2, '', '2024-07-25 16:52:51', '2024-07-25 17:27:37');
INSERT INTO `{PREFIX}goods` VALUES (3, 2, 1, '米家智能嵌入式洗碗机13套 S2', '', 0, '台', '[\"{SPDOMAIN}\\/storage\\/local\\/20240725\\/f946bda8f6a2e02ae72fea32ab838b93.png\"]', '', 0, 0, 0, 1, 100.00, 20.00, 1999.00, 0.00, '', 100000, 0.00, 0.00, '', 1, 1, 1, 0, 2, 0, 1, '', '', '', 2, '', '2024-07-25 23:07:25', '2024-07-25 23:27:26');
INSERT INTO `{PREFIX}goods` VALUES (4, 2, 1, '米家全能扫拖机器人 M30 S', '', 0, '个', '[\"{SPDOMAIN}\\/storage\\/local\\/20240725\\/d858c077ac6c7e13b3d02cbdf4ebeb02.png\"]', '', 0, 0, 0, 1, 1599.00, 1000.00, 2599.00, 0.00, '', 10000, 0.00, 0.00, '', 1, 1, 1, 0, 2, 0, 1, '', '', '', 2, '', '2024-07-25 23:27:02', '2024-07-25 23:27:26');
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}goods_attr
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}goods_attr`;
CREATE TABLE `{PREFIX}goods_attr` (
     `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '属性id',
     `seller_id` int(11) DEFAULT '0' COMMENT '所属商户id',
     `goods_id` int(11) DEFAULT '0' COMMENT '商品id',
     `name` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '属性名',
     `value` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '属性值',
     `create_time` datetime DEFAULT NULL COMMENT '创建时间',
     PRIMARY KEY (`id`) USING BTREE,
     KEY `idx_goods` (`goods_id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='商品属性表';

-- ----------------------------
-- Records of {PREFIX}goods_attr
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}goods_attr` VALUES (1, 1, 1, '内存', '128G', '2024-07-25 14:15:17');
INSERT INTO `{PREFIX}goods_attr` VALUES (2, 1, 1, '厂商', '小米', '2024-07-25 14:15:17');
INSERT INTO `{PREFIX}goods_attr` VALUES (3, 1, 1, 'CPU', '骁龙', '2024-07-25 14:15:17');
INSERT INTO `{PREFIX}goods_attr` VALUES (4, 1, 2, '内存', '128G', '2024-07-25 16:52:51');
INSERT INTO `{PREFIX}goods_attr` VALUES (5, 1, 2, '厂商', '小米', '2024-07-25 16:52:51');
INSERT INTO `{PREFIX}goods_attr` VALUES (6, 1, 2, 'CPU', '骁龙', '2024-07-25 16:52:51');
INSERT INTO `{PREFIX}goods_attr` VALUES (7, 2, 3, '品牌', '小米', '2024-07-25 23:07:25');
INSERT INTO `{PREFIX}goods_attr` VALUES (8, 2, 3, '拖地', '洗拖一体', '2024-07-25 23:07:25');
INSERT INTO `{PREFIX}goods_attr` VALUES (9, 2, 4, '品牌', '小米', '2024-07-25 23:27:02');
INSERT INTO `{PREFIX}goods_attr` VALUES (10, 2, 4, '拖地', '洗拖一体', '2024-07-25 23:27:02');
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}goods_attr_tpl
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}goods_attr_tpl`;
CREATE TABLE `{PREFIX}goods_attr_tpl` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '属性id',
    `name` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '属性模板名',
    `value` text COLLATE utf8mb4_bin COMMENT '属性值',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='商品属性模板表';

-- ----------------------------
-- Table structure for {PREFIX}goods_card
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}goods_card`;
CREATE TABLE `{PREFIX}goods_card` (
     `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
     `seller_id` int(11) DEFAULT '0' COMMENT '所属商户id',
     `goods_id` int(11) DEFAULT '0' COMMENT '商品id',
     `card_no` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '卡号',
     `card_secret` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '卡密',
     `status` tinyint(2) DEFAULT '1' COMMENT '1:激活 2:已使用',
     `order_id` int(11) DEFAULT '0' COMMENT '关联的订单id',
     `create_time` datetime DEFAULT NULL COMMENT '创建时间',
     `update_time` datetime DEFAULT NULL COMMENT '更新时间',
     PRIMARY KEY (`id`) USING BTREE,
     KEY `idx_card` (`goods_id`,`status`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='卡密商品';

-- ----------------------------
-- Table structure for {PREFIX}goods_cate
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}goods_cate`;
CREATE TABLE `{PREFIX}goods_cate` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '分类id',
    `pid` int(11) DEFAULT '0' COMMENT '父级id',
    `level` tinyint(2) DEFAULT '1' COMMENT '分类层级',
    `name` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '分类名',
    `sub_name` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '分类副标题',
    `desc` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '分类描述',
    `icon` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT 'icon图标',
    `big_pic` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '大图',
    `sort` tinyint(3) DEFAULT '0' COMMENT '排序 0-100 值越大越靠前',
    `is_recommend` tinyint(2) DEFAULT '2' COMMENT '是否推荐 1:是 2:否',
    `status` tinyint(2) DEFAULT '1' COMMENT '是否显示 1:显示 2:不显示',
    `seo_title` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT 'seo标题',
    `seo_desc` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT 'seo描述',
    `seo_keywords` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT 'seo关键词',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_level` (`level`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='商品分类表';

-- ----------------------------
-- Records of {PREFIX}goods_cate
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}goods_cate` VALUES (1, 0, 1, '手机数码', '', '', '{DOMAIN}/storage/local/20230413/b58e9b1efbad875e3a7f9dbc8ca07d97.png', '', 0, 2, 1, '', '', '', '2023-04-13 22:54:25', NULL);
INSERT INTO `{PREFIX}goods_cate` VALUES (2, 1, 2, '智能手机', '', '', '{DOMAIN}/storage/local/20230413/1dea23437b7ed8b4d424679daed9f9a3.jpg', '', 0, 2, 1, '', '', '', '2023-04-13 22:54:51', NULL);
INSERT INTO `{PREFIX}goods_cate` VALUES (3, 1, 2, '穿戴设备', '', '', '{DOMAIN}/storage/local/20230413/8086ea6ac4620652dc466afb9302ff05.png', '', 0, 2, 1, '', '', '', '2023-04-13 22:55:21', NULL);
INSERT INTO `{PREFIX}goods_cate` VALUES (4, 1, 2, '手机配件', '', '', '{DOMAIN}/storage/local/20230413/78615ecb80b19904a9cceef76a3526fc.jpg', '', 0, 2, 1, '', '', '', '2023-04-13 22:55:53', NULL);
INSERT INTO `{PREFIX}goods_cate` VALUES (5, 1, 2, '平版电脑', '', '', '{DOMAIN}/storage/local/20230413/1111edf07d90b3c5ac3d1f11c95e30e0.png', '', 0, 2, 1, '', '', '', '2023-04-13 22:56:32', NULL);
INSERT INTO `{PREFIX}goods_cate` VALUES (6, 0, 1, '电脑办公', '', '', '{DOMAIN}/storage/local/20230413/d1fda29fdef62d42318d601126e797a0.jpg', '', 0, 2, 1, '', '', '', '2023-04-13 22:56:54', NULL);
INSERT INTO `{PREFIX}goods_cate` VALUES (7, 6, 2, '台式机', '', '', '{DOMAIN}/storage/local/20230413/d1fda29fdef62d42318d601126e797a0.jpg', '', 0, 2, 1, '', '', '', '2023-04-13 22:57:11', NULL);
INSERT INTO `{PREFIX}goods_cate` VALUES (8, 6, 2, '笔记本', '', '', '{DOMAIN}/storage/local/20230413/7b84b938d4eb44a9f5a26e16b1428090.jpg', '', 0, 2, 1, '', '', '', '2023-04-13 22:57:41', NULL);
INSERT INTO `{PREFIX}goods_cate` VALUES (9, 6, 2, '游戏机', '', '', '{DOMAIN}/storage/local/20230413/d5667ea79a230dcd58b06fe94da4bb16.jpg', '', 0, 2, 1, '', '', '', '2023-04-13 22:58:15', NULL);
INSERT INTO `{PREFIX}goods_cate` VALUES (10, 0, 1, '家用电器', '', '', '{DOMAIN}/storage/local/20230413/4089ae5ee2cc36e2f3d43e618837b987.jpg', '', 0, 2, 1, '', '', '', '2023-04-13 22:58:45', NULL);
INSERT INTO `{PREFIX}goods_cate` VALUES (11, 10, 2, '洗衣机', '', '', '{DOMAIN}/storage/local/20230413/4089ae5ee2cc36e2f3d43e618837b987.jpg', '', 0, 2, 1, '', '', '', '2023-04-13 22:58:58', NULL);
INSERT INTO `{PREFIX}goods_cate` VALUES (12, 10, 2, '饮水机', '', '', '{DOMAIN}/storage/local/20230413/a30d814e545858f11bcdde3babe9726d.jpg', '', 0, 2, 1, '', '', '', '2023-04-13 22:59:41', NULL);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}goods_cate_relation
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}goods_cate_relation`;
CREATE TABLE `{PREFIX}goods_cate_relation` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '分类id',
    `goods_id` int(11) DEFAULT '0' COMMENT '关联的商品id',
    `cate_id` int(11) DEFAULT '0' COMMENT '关联的分类id',
    `cate_pid` int(11) DEFAULT '0' COMMENT '分类的父级id',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 ROW_FORMAT=DYNAMIC COMMENT='商品分类关联表';

-- ----------------------------
-- Records of {PREFIX}goods_cate_relation
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}goods_cate_relation` VALUES (1, 1, 2, 1, '2024-07-25 14:15:17', NULL);
INSERT INTO `{PREFIX}goods_cate_relation` VALUES (2, 1, 3, 1, '2024-07-25 14:15:17', NULL);
INSERT INTO `{PREFIX}goods_cate_relation` VALUES (3, 1, 4, 1, '2024-07-25 14:15:17', NULL);
INSERT INTO `{PREFIX}goods_cate_relation` VALUES (4, 1, 5, 1, '2024-07-25 14:15:17', NULL);
INSERT INTO `{PREFIX}goods_cate_relation` VALUES (5, 2, 2, 1, '2024-07-25 16:52:51', NULL);
INSERT INTO `{PREFIX}goods_cate_relation` VALUES (6, 2, 3, 1, '2024-07-25 16:52:51', NULL);
INSERT INTO `{PREFIX}goods_cate_relation` VALUES (7, 2, 4, 1, '2024-07-25 16:52:51', NULL);
INSERT INTO `{PREFIX}goods_cate_relation` VALUES (8, 2, 5, 1, '2024-07-25 16:52:51', NULL);
INSERT INTO `{PREFIX}goods_cate_relation` VALUES (9, 3, 11, 10, '2024-07-25 23:07:25', NULL);
INSERT INTO `{PREFIX}goods_cate_relation` VALUES (10, 3, 12, 10, '2024-07-25 23:07:25', NULL);
INSERT INTO `{PREFIX}goods_cate_relation` VALUES (11, 4, 11, 10, '2024-07-25 23:27:02', NULL);
INSERT INTO `{PREFIX}goods_cate_relation` VALUES (12, 4, 12, 10, '2024-07-25 23:27:02', NULL);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}goods_content
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}goods_content`;
CREATE TABLE `{PREFIX}goods_content` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '内容id',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户id',
    `goods_id` int(11) DEFAULT '0' COMMENT '商品id',
    `content` mediumtext COLLATE utf8mb4_bin COMMENT '描述内容',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_goods` (`goods_id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='商品内容描述表';

-- ----------------------------
-- Records of {PREFIX}goods_content
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}goods_content` VALUES (1, 1, 1, '<p><img style=\"max-width: 100%;\" src=\"{DOMAIN}/storage/local/20240725/388b043c9a77a0475df9017e47f82a5e.png\"></p>');
INSERT INTO `{PREFIX}goods_content` VALUES (2, 1, 2, '<p><img style=\"max-width: 100%;\" src=\"{DOMAIN}/storage/local/20240725/8bceddaf7956d2f9c99234afc32843e3.png\"></p>');
INSERT INTO `{PREFIX}goods_content` VALUES (3, 2, 3, '<p><img style=\"max-width: 100%;\" src=\"{DOMAIN}/storage/local/20240725/6afc67cf3db845df6ab12f80f8a792fd.jpg\"></p>');
INSERT INTO `{PREFIX}goods_content` VALUES (4, 2, 4, '<p><img style=\"max-width: 100%;\" src=\"{DOMAIN}/storage/local/20240725/d534ea58b386297729ae7c8a5edd1fa6.jpg\"></p>');
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}goods_ensure
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}goods_ensure`;
CREATE TABLE `{PREFIX}goods_ensure` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `seller_id` int(11) DEFAULT '0' COMMENT '关联商户',
    `name` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '保障标题',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='保障服务';

-- ----------------------------
-- Records of {PREFIX}goods_ensure
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}goods_ensure` VALUES (1, 1, '7天无理由退款', '2024-07-24 23:45:44', NULL);
INSERT INTO `{PREFIX}goods_ensure` VALUES (2, 1, '100%正品', '2024-07-24 23:45:51', NULL);
INSERT INTO `{PREFIX}goods_ensure` VALUES (3, 2, '保证正品', '2024-07-25 23:04:42', NULL);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}goods_ensure_relation
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}goods_ensure_relation`;
CREATE TABLE `{PREFIX}goods_ensure_relation` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `seller_id` int(11) DEFAULT '0' COMMENT '挂链的商户id',
    `ensure_id` int(11) DEFAULT '0' COMMENT '关联的保障id',
    `goods_id` int(11) DEFAULT '0' COMMENT '关联的商品id',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_goods` (`ensure_id`,`goods_id`) USING BTREE,
    KEY `idx_seller` (`ensure_id`,`seller_id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='保障-商户-商品关联表';

-- ----------------------------
-- Records of {PREFIX}goods_ensure_relation
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}goods_ensure_relation` VALUES (1, 1, 2, 1, '2024-07-25 14:15:17', NULL);
INSERT INTO `{PREFIX}goods_ensure_relation` VALUES (2, 1, 1, 1, '2024-07-25 14:15:17', NULL);
INSERT INTO `{PREFIX}goods_ensure_relation` VALUES (3, 1, 2, 2, '2024-07-25 16:52:51', NULL);
INSERT INTO `{PREFIX}goods_ensure_relation` VALUES (4, 1, 1, 2, '2024-07-25 16:52:51', NULL);
INSERT INTO `{PREFIX}goods_ensure_relation` VALUES (5, 2, 3, 3, '2024-07-25 23:07:25', NULL);
INSERT INTO `{PREFIX}goods_ensure_relation` VALUES (6, 2, 3, 4, '2024-07-25 23:27:02', NULL);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}goods_rule
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}goods_rule`;
CREATE TABLE `{PREFIX}goods_rule` (
     `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '商品规格id',
     `seller_id` int(11) DEFAULT '0' COMMENT '所属商户id',
     `goods_id` int(11) DEFAULT '0' COMMENT '商品id',
     `rule` text COLLATE utf8mb4_bin COMMENT '自定义规格',
     PRIMARY KEY (`id`) USING BTREE,
     KEY `idx_search` (`goods_id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='商品规格表';

-- ----------------------------
-- Records of {PREFIX}goods_rule
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}goods_rule` VALUES (1, 1, 1, '[{\"title\":\"\\u989c\\u8272\",\"item\":[\"\\u767d\\u8272\",\"\\u7c89\\u8272\"]},{\"title\":\"\\u5185\\u5b58\",\"item\":[\"128G\"]}]');
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}goods_rule_extend
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}goods_rule_extend`;
CREATE TABLE `{PREFIX}goods_rule_extend` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '主键id',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户id',
    `goods_id` int(11) unsigned DEFAULT '0' COMMENT '商品ID',
    `sku` varchar(191) COLLATE utf8mb4_bin DEFAULT '0' COMMENT '属性索引',
    `stock` int(10) unsigned DEFAULT '0' COMMENT '属性对应的库存',
    `sales` int(10) unsigned DEFAULT '0' COMMENT '销量',
    `price` decimal(10,2) unsigned DEFAULT '0.00' COMMENT '属性金额',
    `image` varchar(128) CHARACTER SET utf8 DEFAULT '' COMMENT '图片',
    `unique` varchar(32) CHARACTER SET utf8 DEFAULT '' COMMENT '唯一值',
    `cost_price` decimal(10,2) unsigned DEFAULT '0.00' COMMENT '成本价',
    `bar_code` varchar(50) CHARACTER SET utf8 DEFAULT '' COMMENT '商品条码',
    `original_price` decimal(10,2) DEFAULT '0.00' COMMENT '原价',
    `weight` decimal(10,2) DEFAULT '0.00' COMMENT '重量',
    `volume` decimal(10,2) DEFAULT '0.00' COMMENT '体积',
    `spu` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '商品编号',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_goods` (`goods_id`) USING BTREE,
    KEY `idx_suk` (`sku`) USING BTREE,
    KEY `idx_stock` (`stock`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='商品规格值扩展表';

-- ----------------------------
-- Records of {PREFIX}goods_rule_extend
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}goods_rule_extend` VALUES (1, 1, 1, '白色※128G', 10000, 0, 4599.00, '{DOMAIN}/storage/local/20240725/521bb735f970afc2b235a7eab1bb6c68.png', '66a1ed75cf173', 4399.00, '', 4699.00, 0.00, 0.00, '', '2024-07-25 14:15:17');
INSERT INTO `{PREFIX}goods_rule_extend` VALUES (2, 1, 1, '粉色※128G', 10000, 0, 4599.00, '{DOMAIN}/storage/local/20240725/9826a910c85020ebe9aab51f54caa8e6.png', '66a1ed75cf17a', 4399.00, '', 4699.00, 0.00, 0.00, '', '2024-07-25 14:15:17');
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}goods_rule_tpl
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}goods_rule_tpl`;
CREATE TABLE `{PREFIX}goods_rule_tpl` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '商品规格id',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户id',
    `name` varchar(55) COLLATE utf8mb4_bin DEFAULT '' COMMENT '规则名',
    `value` text COLLATE utf8mb4_bin COMMENT '规则值',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='商品规格模板表';

-- ----------------------------
-- Table structure for {PREFIX}groupon_activity
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}groupon_activity`;
CREATE TABLE `{PREFIX}groupon_activity` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `seller_id` int(11) DEFAULT '0' COMMENT '商户id',
    `goods_id` int(11) DEFAULT '0' COMMENT '拼团商品id',
    `goods_rule` tinyint(2) DEFAULT '1' COMMENT '商品规格 1:单规格 2:多规格',
    `name` varchar(155) DEFAULT '' COMMENT '活动名称',
    `image` varchar(155) DEFAULT '' COMMENT '拼团主图',
    `price` decimal(10,2) DEFAULT '0.00' COMMENT '最低购买价格',
    `groupon_price` decimal(10,2) DEFAULT '0.00' COMMENT '团购价格',
    `join_num` int(11) DEFAULT '1' COMMENT '最低参团人数',
    `start_time` datetime DEFAULT NULL COMMENT '活动开始时间',
    `end_time` datetime DEFAULT NULL COMMENT '活动结束时间',
    `once_buy_limit` int(11) DEFAULT '1' COMMENT '单次购买限制',
    `total_buy_limit` int(11) DEFAULT '1' COMMENT '累计够买限制',
    `valid_hour` int(11) DEFAULT '24' COMMENT '拼团有效期',
    `virtually_complete` tinyint(3) DEFAULT '1' COMMENT '是否虚拟成团 1:是 2:否',
    `sales` int(11) DEFAULT '0' COMMENT '累计成团数',
    `is_show` tinyint(2) DEFAULT '1' COMMENT '是否上架 1:上架 2:下架 3:关闭',
    `status` tinyint(2) DEFAULT '1' COMMENT '活动状态 1:未开始 2:进行中 3:已结束',
    `check_status` tinyint(2) DEFAULT '1' COMMENT '审核 1:待审核 2:审核通过 3:审核拒绝',
    `reason` varchar(255) DEFAULT '' COMMENT '拒绝原因',
    `groupon_goods_rule` text COMMENT '拼团商品规格',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_list` (`start_time`,`end_time`,`is_show`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 ROW_FORMAT=DYNAMIC COMMENT='拼团设置';

-- ----------------------------
-- Table structure for {PREFIX}groupon_activity_goods
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}groupon_activity_goods`;
CREATE TABLE `{PREFIX}groupon_activity_goods` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户的id',
    `activity_id` int(11) DEFAULT '0' COMMENT '拼团活动id',
    `sku` varchar(191) COLLATE utf8mb4_bin DEFAULT '' COMMENT '拼团商品规格',
    `goods_id` int(11) DEFAULT '0' COMMENT '商品id',
    `image` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '规格图片',
    `goods_price` decimal(10,2) DEFAULT '0.00' COMMENT '商品价格',
    `groupon_price` decimal(10,2) DEFAULT '0.00' COMMENT '拼团价格',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_sku` (`activity_id`,`sku`) USING BTREE COMMENT '商品查询'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='拼团活动商品';

-- ----------------------------
-- Table structure for {PREFIX}groupon_order
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}groupon_order`;
CREATE TABLE `{PREFIX}groupon_order` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `seller_id` int(11) DEFAULT '0' COMMENT '商户id',
    `leader_id` int(11) DEFAULT '0' COMMENT '团长id',
    `leader_avatar` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '团长头像',
    `leader_name` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '团长名',
    `groupon_id` int(11) DEFAULT '0' COMMENT '拼团活动id',
    `total_num` int(11) DEFAULT '0' COMMENT '成团人数',
    `left_num` int(11) DEFAULT NULL COMMENT '还剩的人数',
    `close_time` datetime DEFAULT NULL COMMENT '结束时间',
    `status` tinyint(3) DEFAULT '0' COMMENT '状态 0:待确认 1:拼团中 2:成团 3:取消 4:超时关闭 5:未成团取消',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_order` (`groupon_id`,`status`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='拼团订单进度';

-- ----------------------------
-- Table structure for {PREFIX}groupon_order_detail
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}groupon_order_detail`;
CREATE TABLE `{PREFIX}groupon_order_detail` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `seller_id` int(11) DEFAULT '0' COMMENT '商户id',
    `groupon_order_id` int(11) DEFAULT NULL COMMENT '拼团订单id',
    `user_id` int(11) DEFAULT NULL COMMENT '参团用户id',
    `avatar` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '参团人头像',
    `order_id` int(11) DEFAULT '0' COMMENT '订单id',
    `status` tinyint(2) DEFAULT '1' COMMENT '状态 1:待支付 2:已支付 3:已取消 4:超时关闭 5:未成团取消',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_groupon` (`groupon_order_id`,`order_id`,`status`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='拼团参团订单详情';

-- ----------------------------
-- Table structure for {PREFIX}integral_activity
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}integral_activity`;
CREATE TABLE `{PREFIX}integral_activity` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户id',
    `goods_id` int(11) DEFAULT '0' COMMENT '商品id',
    `goods_rule` tinyint(2) DEFAULT '1' COMMENT '商品规格 1:单规格 2:多规格',
    `name` varchar(155) COLLATE utf8mb4_bin DEFAULT NULL COMMENT '商品名称',
    `integral` int(11) DEFAULT '0' COMMENT '所需积分',
    `price` decimal(10,2) DEFAULT '0.00' COMMENT '所需金额',
    `image` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '商品图片',
    `sales` int(11) DEFAULT '0' COMMENT '销量',
    `stock` int(11) DEFAULT '0' COMMENT '累计库存',
    `once_buy_limit` int(5) DEFAULT '5' COMMENT '单次购买限制',
    `integral_goods_rule` text COLLATE utf8mb4_bin COMMENT '积分商品规格',
    `is_show` tinyint(2) DEFAULT '1' COMMENT '是否上架 1:上架 2:下架 3:已关闭',
    `reason` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '拒绝原因',
    `check_status` tinyint(2) DEFAULT '2' COMMENT '审核状态 1:待审核 2:审核成功 3:审核失败',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_show` (`is_show`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='积分商品';

-- ----------------------------
-- Table structure for {PREFIX}integral_activity_goods
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}integral_activity_goods`;
CREATE TABLE `{PREFIX}integral_activity_goods` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户的id',
    `activity_id` int(11) DEFAULT '0' COMMENT '积分活动id',
    `sku` varchar(191) COLLATE utf8mb4_bin DEFAULT '' COMMENT '活动商品规格',
    `goods_id` int(11) DEFAULT '0' COMMENT '商品id',
    `image` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '规格图片',
    `goods_price` decimal(10,2) DEFAULT '0.00' COMMENT '商品价格',
    `integral` int(11) DEFAULT '0' COMMENT '所需积分',
    `price` decimal(10,2) DEFAULT '0.00' COMMENT '所需金额',
    `stock` int(11) DEFAULT '0' COMMENT '库存',
    `sales` int(11) unsigned DEFAULT '0' COMMENT '销量',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_sku` (`activity_id`,`sku`) USING BTREE COMMENT '商品查询'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='积分活动商品';

-- ----------------------------
-- Table structure for {PREFIX}integral_order
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}integral_order`;
CREATE TABLE `{PREFIX}integral_order` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `seller_id` int(11) DEFAULT '0' COMMENT '关联的商户id',
    `order_no` varchar(32) COLLATE utf8mb4_bin DEFAULT '' COMMENT '订单号',
    `pay_order_no` varchar(32) COLLATE utf8mb4_bin DEFAULT '' COMMENT '支付单号',
    `user_id` int(11) DEFAULT '0' COMMENT '下单用户id',
    `username` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '下单用户名',
    `activity_id` int(11) DEFAULT '0' COMMENT '积分活动id',
    `activity_goods_id` int(11) DEFAULT '0' COMMENT '积分商品id',
    `integral` int(11) DEFAULT '0' COMMENT '所需积分',
    `price` decimal(10,2) DEFAULT NULL COMMENT '所需金额',
    `num` int(11) DEFAULT '0' COMMENT '购买数量',
    `pay_way` tinyint(3) DEFAULT '0' COMMENT '支付方式 1:微信 2:支付宝 3:余额',
    `pay_time` datetime DEFAULT NULL COMMENT '支付时间',
    `pay_status` tinyint(3) DEFAULT '1' COMMENT '支付状态 1:待支付 2:已支付 3:已退款 4:部分退款 5:部分支付 6:支付异常',
    `status` tinyint(3) DEFAULT '1' COMMENT '订单状态 1:待确认 2:待支付 3:待发货 4:待收货 5:部分发货 6:交易完成 7:已取消 8:已关闭 9:库存不足',
    `delivery_time` datetime DEFAULT NULL COMMENT '发货时间',
    `received_time` datetime DEFAULT NULL COMMENT '收货时间',
    `close_time` datetime DEFAULT NULL COMMENT '关闭时间',
    `remark` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '下单备注',
    `return_msg` varchar(5000) COLLATE utf8mb4_bin DEFAULT '' COMMENT '第三方返回信息',
    `third_code` varchar(64) COLLATE utf8mb4_bin DEFAULT '' COMMENT '第三方支付订单号',
    `address_id` int(11) DEFAULT '0' COMMENT '地址id',
    `address_info` text COLLATE utf8mb4_bin COMMENT '地址详情',
    `delivery_name` varchar(55) COLLATE utf8mb4_bin DEFAULT '' COMMENT '快递名称',
    `delivery_code` varchar(55) COLLATE utf8mb4_bin DEFAULT '' COMMENT '快递名称',
    `delivery_no` varchar(55) COLLATE utf8mb4_bin DEFAULT '' COMMENT '快递单号',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_user` (`user_id`,`status`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='积分兑换订单';

-- ----------------------------
-- Table structure for {PREFIX}integral_order_express
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}integral_order_express`;
CREATE TABLE `{PREFIX}integral_order_express` (
     `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
     `seller_id` int(11) DEFAULT '0' COMMENT '关联的商户id',
     `order_id` int(11) DEFAULT '0' COMMENT '订单id',
     `type` tinyint(2) DEFAULT '1' COMMENT '类型1:发货物流 2:退货物流',
     `end_flag` tinyint(2) DEFAULT '2' COMMENT '是否完成 1:是 2:否',
     `express` longtext CHARACTER SET utf8 COMMENT '物流信息',
     `create_time` datetime DEFAULT NULL COMMENT '创建时间',
     `update_time` datetime DEFAULT NULL COMMENT '更新时间',
     PRIMARY KEY (`id`) USING BTREE,
     KEY `idx_order_id` (`order_id`) USING BTREE,
     KEY `idx_search` (`order_id`,`type`,`end_flag`,`update_time`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='积分订单物流表';

-- ----------------------------
-- Table structure for {PREFIX}set_city
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}set_city`;
CREATE TABLE `{PREFIX}set_city`  (
    `id` int(11) UNSIGNED NOT NULL AUTO_INCREMENT,
    `pid` int(11) NOT NULL DEFAULT 0 COMMENT '父级',
    `name` varchar(50) CHARACTER SET utf8 COLLATE utf8_general_ci NOT NULL DEFAULT '' COMMENT '名称',
    `shortname` varchar(30) CHARACTER SET utf8 COLLATE utf8_general_ci NOT NULL DEFAULT '' COMMENT '简称',
    `longitude` varchar(30) CHARACTER SET utf8 COLLATE utf8_general_ci NOT NULL DEFAULT '' COMMENT '经度',
    `latitude` varchar(30) CHARACTER SET utf8 COLLATE utf8_general_ci NOT NULL DEFAULT '' COMMENT '纬度',
    `level` smallint(6) NOT NULL DEFAULT 0 COMMENT '级别',
    `sort` mediumint(9) NOT NULL DEFAULT 0 COMMENT '排序',
    `is_show` tinyint(1) NOT NULL DEFAULT 1 COMMENT '状态1有效',
    PRIMARY KEY (`id`) USING BTREE,
    INDEX `IDX_nc_area`(`name`, `shortname`) USING BTREE,
    INDEX `level`(`level`, `sort`, `is_show`) USING BTREE,
    INDEX `longitude`(`longitude`, `latitude`) USING BTREE,
    INDEX `pid`(`pid`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 659011 AVG_ROW_LENGTH = 84 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_bin COMMENT = '地址表' ROW_FORMAT = Compact;

-- ----------------------------
-- Table structure for {PREFIX}integral_sign
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}integral_sign`;
CREATE TABLE `{PREFIX}integral_sign` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `user_id` int(11) DEFAULT '0' COMMENT '签到用户id',
    `days` int(11) DEFAULT '0' COMMENT '累计签到时长',
    `sign_start_date` date DEFAULT NULL COMMENT '本轮开启日期',
    `sign_end_date` date DEFAULT NULL COMMENT '本轮结束日期',
    `last_sign_date` date DEFAULT NULL COMMENT '最后一次签到日期',
    `has_sign_days` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '已签到的日期',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_user` (`user_id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='积分签到表';

-- ----------------------------
-- Table structure for {PREFIX}integral_sign_log
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}integral_sign_log`;
CREATE TABLE `{PREFIX}integral_sign_log` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `user_id` int(11) DEFAULT '0' COMMENT '签到用户id',
    `username` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '签到用户',
    `integral` int(11) DEFAULT '0' COMMENT '奖励的积分',
    `type` tinyint(2) DEFAULT '1' COMMENT '奖励类型 1:普通 2:额外',
    `create_time` datetime DEFAULT NULL COMMENT '创建日期',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_user` (`user_id`,`create_time`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='积分签到日志';

-- ----------------------------
-- Table structure for {PREFIX}order
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}order`;
CREATE TABLE `{PREFIX}order` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '订单id',
    `original_id` int(11) DEFAULT '0' COMMENT '原始订单id',
    `pid` int(11) DEFAULT '0' COMMENT '拆单前父订单id',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户id',
    `type` tinyint(2) DEFAULT '1' COMMENT '订单类型 1:普通订单 2:拼团订单 3:秒杀订单 4:砍价订单',
    `order_no` varchar(32) COLLATE utf8mb4_bin DEFAULT '' COMMENT '订单号',
    `pay_order_no` varchar(32) COLLATE utf8mb4_bin DEFAULT '' COMMENT '支付订单号',
    `user_id` int(11) DEFAULT '0' COMMENT '下单用户',
    `total_num` int(5) DEFAULT '0' COMMENT '订单商品数量',
    `postage` decimal(10,2) DEFAULT '0.00' COMMENT '邮费',
    `order_price` decimal(10,2) DEFAULT '0.00' COMMENT '订单总金额',
    `pay_way` tinyint(2) DEFAULT '1' COMMENT '支付方式 1:微信 2:支付宝 3:余额',
    `pay_price` decimal(10,2) DEFAULT '0.00' COMMENT '实际支付金额',
    `pay_postage` decimal(10,2) DEFAULT '0.00' COMMENT '实际支付邮费',
    `vip_discount` decimal(10,2) DEFAULT '0.00' COMMENT '会员优惠',
    `coupon_amount` decimal(10,2) DEFAULT '0.00' COMMENT '优惠券累计抵扣金额',
    `platform_coupon_amount` decimal(10,2) DEFAULT '0.00' COMMENT '平台优惠券抵扣金额',
    `integral_discount` decimal(10,2) DEFAULT '0.00' COMMENT '积分抵扣金额',
    `pay_status` tinyint(2) DEFAULT '1' COMMENT '支付状态 1:待支付 2:已支付 3:已退款 4:部分退款 5:部分支付 6:支付异常',
    `pay_time` datetime DEFAULT NULL COMMENT '支付时间',
    `delivery_time` datetime DEFAULT NULL COMMENT '发货时间',
    `cancel_time` datetime DEFAULT NULL COMMENT '取消时间',
    `received_time` datetime DEFAULT NULL COMMENT '收货时间',
    `close_time` datetime DEFAULT NULL COMMENT '关闭时间',
    `status` tinyint(2) DEFAULT '1' COMMENT '订单状态 1:待确认 2:待支付 3:待发货 4:待收货 5:部分发货 6:交易完成 7:已取消 8:已关闭 9:库存不足',
    `source` varchar(15) COLLATE utf8mb4_bin DEFAULT 'PC' COMMENT '订单来源',
    `refund_status` tinyint(2) DEFAULT '1' COMMENT '退款状态 1:未退款 2:审批中 3:不可退款',
    `refunded_price` decimal(10,2) DEFAULT '0.00' COMMENT '已退款金额',
    `refunded_num` int(11) DEFAULT '0' COMMENT '已退款数量',
    `return_msg` varchar(5000) COLLATE utf8mb4_bin DEFAULT '' COMMENT '第三方返回信息',
    `third_code` varchar(64) COLLATE utf8mb4_bin DEFAULT '' COMMENT '第三方支付订单号',
    `delivery_name` varchar(55) COLLATE utf8mb4_bin DEFAULT '' COMMENT '快递名称',
    `delivery_code` varchar(55) COLLATE utf8mb4_bin DEFAULT '' COMMENT '快递编号',
    `delivery_no` varchar(55) COLLATE utf8mb4_bin DEFAULT '' COMMENT '快递单号',
    `user_comments` tinyint(2) DEFAULT '1' COMMENT '用户是否评价 1:未评价 2:已评价',
    `remark` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '用户备注',
    `is_del` tinyint(2) DEFAULT '1' COMMENT '后台是否删除 1:正常 2:删除',
    `user_del` tinyint(2) DEFAULT '1' COMMENT '用户是否删除 1:正常 2:删除',
    `experience` int(11) DEFAULT '0' COMMENT '赠送的经验值',
    `integral` int(11) DEFAULT '0' COMMENT '赠送的积分',
    `groupon_status` tinyint(2) DEFAULT '1' COMMENT '拼团状态 1:拼团中 2:成团 3:取消 4:超时关闭',
    `settle_amount` decimal(10,2) DEFAULT '0.00' COMMENT '结算金额',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    UNIQUE KEY `idx_order_no` (`order_no`) USING BTREE,
    KEY `idx_pay_status` (`pay_status`) USING BTREE,
    KEY `idx_user_id` (`user_id`) USING BTREE,
    KEY `idx_type` (`type`) USING BTREE,
    KEY `idx_pay_no` (`pay_order_no`) USING BTREE,
    KEY `idx_census` (`pay_status`,`create_time`) USING BTREE,
    KEY `idx_status` (`status`,`delivery_time`,`user_id`,`user_comments`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='订单主表';

-- ----------------------------
-- Table structure for {PREFIX}order_address
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}order_address`;
CREATE TABLE `{PREFIX}order_address` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '地址id',
    `order_id` int(11) DEFAULT '0' COMMENT '订单id',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户id',
    `user_id` int(11) DEFAULT '0' COMMENT '下单人id',
    `address_id` int(11) DEFAULT '0' COMMENT '管理的地址id',
    `user_name` varchar(55) COLLATE utf8mb4_bin DEFAULT '' COMMENT '收货人',
    `phone` varchar(11) COLLATE utf8mb4_bin DEFAULT '' COMMENT '手机号',
    `province` varchar(64) COLLATE utf8mb4_bin DEFAULT '' COMMENT '收件省份',
    `city` varchar(64) COLLATE utf8mb4_bin DEFAULT '' COMMENT '收件城市',
    `county` varchar(64) COLLATE utf8mb4_bin DEFAULT '' COMMENT '收货人所在区',
    `detail` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '收货人详细地址',
    `post_code` int(10) DEFAULT '0' COMMENT '邮编',
    `longitude` varchar(16) COLLATE utf8mb4_bin DEFAULT '0' COMMENT '经度',
    `latitude` varchar(16) COLLATE utf8mb4_bin DEFAULT '0' COMMENT '纬度',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_order` (`order_id`,`user_id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='用户订单收件地址';

-- ----------------------------
-- Table structure for {PREFIX}order_comment
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}order_comment`;
CREATE TABLE `{PREFIX}order_comment` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户的id',
    `order_id` int(11) DEFAULT '0' COMMENT '订单id',
    `order_detail_id` int(11) DEFAULT '0' COMMENT '商品详情id',
    `goods_id` int(11) DEFAULT '0' COMMENT '关联的产品的id',
    `goods_name` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '评论的商品名',
    `type` tinyint(2) DEFAULT '1' COMMENT '类型 1:好评 2:中评 3:差评',
    `desc_match` tinyint(2) DEFAULT '5' COMMENT '描述是否相符 1~5',
    `seller_service` tinyint(2) DEFAULT '5' COMMENT '卖家服务 1~5',
    `express_service` tinyint(2) DEFAULT '5' COMMENT '物流服务 1~5',
    `sku` varchar(190) COLLATE utf8mb4_bin DEFAULT '' COMMENT 'sku',
    `content` text COLLATE utf8mb4_bin COMMENT '评价内容',
    `pictures` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '评价图',
    `user_id` int(11) DEFAULT '0' COMMENT '评价人id',
    `user_name` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '评价人名',
    `user_avatar` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '评论人头像',
    `create_time` datetime DEFAULT NULL COMMENT '评价时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_user` (`user_id`) USING BTREE,
    KEY `idx_order_id` (`order_id`) USING BTREE,
    KEY `idx_type` (`type`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='订单评价';

-- ----------------------------
-- Table structure for {PREFIX}order_detail
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}order_detail`;
CREATE TABLE `{PREFIX}order_detail` (
    `id` int(11) NOT NULL AUTO_INCREMENT,
    `old_id` int(11) DEFAULT '0' COMMENT '重新关联前id',
    `order_id` int(11) unsigned DEFAULT '0' COMMENT '订单id',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户id',
    `goods_id` int(11) unsigned DEFAULT '0' COMMENT '商品id',
    `goods_name` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '商品名称',
    `price` decimal(10,2) DEFAULT '0.00' COMMENT '单价',
    `logo` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '商品图片',
    `rule_id` int(11) DEFAULT '0' COMMENT '规格id',
    `rule` varchar(128) COLLATE utf8mb4_bin DEFAULT '' COMMENT '规格',
    `cart_num` int(10) DEFAULT '0' COMMENT '数量',
    `coupon_amount` decimal(10,2) DEFAULT '0.00' COMMENT '均摊优惠券金额',
    `platform_coupon_amount` decimal(10,2) DEFAULT '0.00' COMMENT '均摊的平台优惠券金额',
    `vip_discount` decimal(10,2) DEFAULT '0.00' COMMENT '均摊的会员优惠',
    `integral_discount` decimal(10,2) DEFAULT '0.00' COMMENT '积分抵扣金额',
    `refunded_flag` tinyint(2) DEFAULT '1' COMMENT '退款状态 1:未退款 2:已退款',
    `refunded_price` decimal(10,2) DEFAULT '0.00' COMMENT '已退款金额',
    `refunded_num` int(10) DEFAULT '0' COMMENT '已退款数量',
    `user_comments` tinyint(2) DEFAULT '1' COMMENT '用户是否评价 1:未评价 2:已评价',
    `user_comments_time` datetime DEFAULT NULL COMMENT '评价时间',
    `merchant_comments` tinyint(2) DEFAULT '1' COMMENT '商户是否评价 1:未评价 2:已评价',
    `merchant_comments_time` datetime DEFAULT NULL COMMENT '商户评价时间',
    `settle_amount` decimal(10,2) DEFAULT '0.00' COMMENT '结算金额',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_goods` (`goods_id`) USING BTREE,
    KEY `idx_order` (`order_id`,`refunded_flag`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='订单购物详情表';

-- ----------------------------
-- Table structure for {PREFIX}order_express
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}order_express`;
CREATE TABLE `{PREFIX}order_express` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `order_id` int(11) DEFAULT '0' COMMENT '订单id',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户id',
    `type` tinyint(2) DEFAULT '1' COMMENT '类型1:发货物流 2:退货物流',
    `end_flag` tinyint(2) DEFAULT '2' COMMENT '是否完成 1:是 2:否',
    `express` longtext CHARACTER SET utf8 COMMENT '物流信息',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_order_id` (`order_id`) USING BTREE,
    KEY `idx_search` (`order_id`,`type`,`end_flag`,`update_time`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='订单物流表';

-- ----------------------------
-- Table structure for {PREFIX}order_original
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}order_original`;
CREATE TABLE `{PREFIX}order_original` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `type` tinyint(2) DEFAULT '1' COMMENT '订单类型 1:普通订单 2:拼团订单 3:秒杀订单 4:砍价订单',
    `user_id` int(11) DEFAULT '0' COMMENT '下单用户id',
    `order_no` varchar(32) COLLATE utf8mb4_bin DEFAULT '' COMMENT '订单号',
    `pay_order_no` varchar(32) COLLATE utf8mb4_bin DEFAULT '' COMMENT '支付单号',
    `order_price` decimal(10,2) DEFAULT '0.00' COMMENT '订单金额',
    `pay_way` tinyint(2) DEFAULT '1' COMMENT '支付方式 1:微信 2:支付宝 3:余额',
    `pay_price` decimal(10,2) DEFAULT '0.00' COMMENT '实际支付金额',
    `pay_status` tinyint(2) DEFAULT '1' COMMENT '支付状态 1:待支付 2:已支付',
    `total_discount` decimal(10,2) DEFAULT '0.00' COMMENT '累计抵扣',
    `platform_coupon_discount` decimal(10,2) DEFAULT '0.00' COMMENT '平台优惠券抵扣',
    `has_vip` tinyint(2) DEFAULT '2' COMMENT '是否拥有超级vip 1:有 2:没有',
    `total_vip_discount` decimal(10,2) DEFAULT '0.00' COMMENT '普通vip的抵扣金额',
    `total_svip_discount` decimal(10,2) DEFAULT '0.00' COMMENT 'svip抵扣金额',
    `total_integral_discount` decimal(10,2) DEFAULT '0.00' COMMENT '积分抵扣金额',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_status` (`user_id`,`pay_status`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='原始聚合订单';

-- ----------------------------
-- Table structure for {PREFIX}order_overdue
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}order_overdue`;
CREATE TABLE `{PREFIX}order_overdue` (
    `order_id` int(11) NOT NULL COMMENT '订单id',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户的id',
    `type` tinyint(3) DEFAULT '1' COMMENT '订单类型 1:普通订单 2:拼团订单 3:秒杀订单 4:砍价订单 5:余额充值订单 6:积分支付订单',
    `overdue_time` datetime DEFAULT NULL COMMENT '过期时间',
    KEY `idx_order` (`order_id`,`type`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='订单过期快检表';

-- ----------------------------
-- Table structure for {PREFIX}order_pay_log
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}order_pay_log`;
CREATE TABLE `{PREFIX}order_pay_log` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '日志id',
    `order_id` int(11) DEFAULT '0' COMMENT '订单id',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户id',
    `pay_way` tinyint(2) DEFAULT '1' COMMENT '1:微信 2:支付宝',
    `pay_order_no` varchar(64) COLLATE utf8mb4_bin DEFAULT '' COMMENT '支付订单号',
    `status` tinyint(2) DEFAULT '1' COMMENT '支付状态 1:待支付 2:已支付 3:已退款 4:部分退款 5:部分支付 6:支付异常 7:重新支付',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_order_id` (`order_id`) USING BTREE,
    KEY `idx_status` (`status`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='订单支付记录';

-- ----------------------------
-- Table structure for {PREFIX}order_refund
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}order_refund`;
CREATE TABLE `{PREFIX}order_refund` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `order_id` int(11) DEFAULT '0' COMMENT '订单表ID',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户id',
    `order_type` tinyint(2) DEFAULT '1' COMMENT '订单类型 1:普通订单 2:拼团订单 3:秒杀订单 4:砍价订单',
    `order_no` varchar(32) CHARACTER SET utf8mb4 DEFAULT '' COMMENT '订单号',
    `refund_order_no` varchar(32) COLLATE utf8mb4_bin DEFAULT '' COMMENT '退款订单号',
    `user_id` int(11) DEFAULT '0' COMMENT '用户UID',
    `user_name` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '用户名',
    `step` tinyint(2) DEFAULT '2' COMMENT '步骤号',
    `refund_type` tinyint(2) DEFAULT '1' COMMENT '退款申请类型 1:仅退款 2:退货退款',
    `refund_way` tinyint(2) DEFAULT '1' COMMENT '退款方式 1:整单退 2:退部分',
    `refund_num` int(5) DEFAULT '0' COMMENT '退款件数',
    `refund_price` decimal(8,2) DEFAULT '0.00' COMMENT '申请退款金额',
    `refunded_price` decimal(8,2) DEFAULT '0.00' COMMENT '已退款金额',
    `refund_integral` int(10) DEFAULT '0' COMMENT '退款返还积分',
    `refund_phone` varchar(32) CHARACTER SET utf8mb4 DEFAULT '' COMMENT '退款电话',
    `refund_express` varchar(100) CHARACTER SET utf8mb4 DEFAULT '' COMMENT '退货快递单号',
    `refund_express_name` varchar(255) CHARACTER SET utf8mb4 DEFAULT '' COMMENT '退货快递名称',
    `apply_refund_reason` varchar(255) CHARACTER SET utf8mb4 DEFAULT '' COMMENT '申请退款原因',
    `refund_img` text CHARACTER SET utf8mb4 COMMENT '退款图片',
    `unrefund_reason` varchar(255) CHARACTER SET utf8mb4 DEFAULT '' COMMENT '不同意退款的原因',
    `remark` varchar(255) CHARACTER SET utf8mb4 DEFAULT '' COMMENT '备注',
    `refunded_time` datetime DEFAULT NULL COMMENT '处理时间',
    `apply_refund_data` varchar(1000) CHARACTER SET utf8mb4 DEFAULT '' COMMENT '退款商品信息',
    `status` tinyint(2) DEFAULT '1' COMMENT '状态 1:待审批 2:通过 3:拒绝 4:取消',
    `third_return_msg` text COLLATE utf8mb4_bin COMMENT '第三方支付返回信息',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_user` (`user_id`,`order_id`,`status`) USING BTREE,
    KEY `idx_user_ordere` (`order_id`,`user_id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='订单退款表';

-- ----------------------------
-- Table structure for {PREFIX}order_status_change
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}order_status_change`;
CREATE TABLE `{PREFIX}order_status_change` (
    `id` int(11) unsigned NOT NULL AUTO_INCREMENT COMMENT '自增id',
    `order_id` int(11) unsigned DEFAULT '0' COMMENT '订单id',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户id',
    `original_status` int(11) DEFAULT '0' COMMENT '原始状态',
    `new_status` int(11) DEFAULT '0' COMMENT '最新状态',
    `msg` text CHARACTER SET utf8mb4 COMMENT '操作描述',
    `operator_id` int(11) unsigned DEFAULT '0' COMMENT '创建-用户id',
    `operator_name` varchar(60) CHARACTER SET utf8mb4 DEFAULT '' COMMENT '创建人-姓名',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `order_id` (`order_id`) USING BTREE,
    KEY `original_status` (`original_status`) USING BTREE,
    KEY `new_status` (`new_status`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='订单状态历史纪录';

-- ----------------------------
-- Table structure for {PREFIX}plugins
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}plugins`;
CREATE TABLE `{PREFIX}plugins` (
    `id` int(11) NOT NULL AUTO_INCREMENT,
    `name` varchar(55) COLLATE utf8mb4_bin DEFAULT '' COMMENT '插件标识',
    `title` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '插件名称',
    `icon` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '插件图标',
    `description` varchar(255) COLLATE utf8mb4_bin DEFAULT NULL COMMENT '插件描述',
    `author` varchar(55) COLLATE utf8mb4_bin DEFAULT '' COMMENT '插件作者',
    `home_page` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '插件主页',
    `version` varchar(55) COLLATE utf8mb4_bin DEFAULT '' COMMENT '插件版本',
    `status` tinyint(2) DEFAULT '1' COMMENT '状态 1:待安装  2:已安装',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='系统插件列表';

-- ----------------------------
-- Records of {PREFIX}plugins
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}plugins` VALUES (3, 'coupon', '优惠券', 'el-icon-s-ticket', '满减券、折扣券、用户领取记录、用户使用记录', 'NickBai', 'https://gitee.com/nickbai/sparkshop', '1.0.1', 2, '2023-04-25 21:45:19', '2023-04-25 21:45:25');
INSERT INTO `{PREFIX}plugins` VALUES (4, 'seckill', '限时秒杀', 'el-icon-timer', '限时秒杀', 'NickBai', 'https://gitee.com/nickbai/sparkshop', '1.0.1', 2, '2023-04-25 21:45:32', '2023-04-25 21:45:37');
INSERT INTO `{PREFIX}plugins` VALUES (5, 'agent', '分销', 'el-icon-s-promotion', '分销插件', 'NickBai', 'https://gitee.com/nickbai/sparkshop', '1.0.1', 2, '2023-05-21 22:35:43', '2023-05-21 22:36:00');
INSERT INTO `{PREFIX}plugins` VALUES (6, 'diy', '装修', 'el-icon-s-open', '装修功能：可以自定义手机端、pc端多种页面和风格', 'NickBai', 'https://sparkshop.cn', '1.0.1', 2, '2023-06-11 10:46:37', '2023-06-11 10:46:37');
INSERT INTO `{PREFIX}plugins` VALUES (7, 'integral', '积分商城', 'el-icon-coin', '积分商城：包含设置、积分签到、积分兑换、兑换日志', 'NickBai', 'https://sparkshop.cn', '1.0.1', 2, '2023-07-18 21:16:10', NULL);
INSERT INTO `{PREFIX}plugins` VALUES (8, 'groupon', '拼团', 'el-icon-s-goods', '拼团', 'NickBai', 'https://sparkshop.cn', '1.0.1', 2, '2023-07-31 21:28:52', NULL);
INSERT INTO `{PREFIX}plugins` VALUES (9, 'census', '统计', 'el-icon-s-marketing', '商品统计、用户统计、交易统计', 'NickBai', 'https://sparkshop.cn', '1.0.1', 2, '2023-08-10 21:44:22', NULL);
INSERT INTO `{PREFIX}plugins` VALUES (10, 'chat', '在线客服', 'el-icon-user-solid', '在线客服，接待访客', 'NickBai', 'https://sparkshop.cn', '1.0.1', 2, '2023-08-23 22:00:42', NULL);
INSERT INTO `{PREFIX}plugins` VALUES (11, 'wechat', '微信公众号', 'el-icon-mobile', '包含：公众号菜单、关键词回复、图文管理、公众号配置', 'NickBai', 'https://sparkshop.cn', '1.0.1', 2, '2023-09-04 21:14:22', NULL);
INSERT INTO `{PREFIX}plugins` VALUES (12, 'bargain', '砍价', 'el-icon-scissors', '砍价活动', 'NickBai', 'https://sparkshop.cn', '1.0.1', 2, '2023-10-20 09:52:40', NULL);
INSERT INTO `{PREFIX}plugins` VALUES (13, 'vip', '付费会员', 'el-icon-bank-card', '付费会员功能', 'NickBai', 'https://www.sparkshop.cn', '1.0.1', 2, '2023-10-22 22:27:41', NULL);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}seckill_activity
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}seckill_activity`;
CREATE TABLE `{PREFIX}seckill_activity` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '主键id',
    `seller_id` int(11) DEFAULT '0' COMMENT '商户的id',
    `goods_id` int(11) DEFAULT '0' COMMENT '商品的id',
    `goods_rule` tinyint(2) DEFAULT '1' COMMENT '商品规格 1:单规格 2:多规格',
    `pic` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '秒杀商品主图',
    `name` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '活动商品名称',
    `desc` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '活动描述',
    `start_time` datetime DEFAULT NULL COMMENT '活动开始时间',
    `end_time` datetime DEFAULT NULL COMMENT '活动结束时间',
    `original_price` decimal(10,2) DEFAULT '0.00' COMMENT '原价格',
    `seckill_price` decimal(10,2) DEFAULT '0.00' COMMENT '秒杀价格',
    `stock` int(11) DEFAULT '0' COMMENT '秒杀限量库存',
    `sales` int(11) DEFAULT '0' COMMENT '销量',
    `seckill_time_id` int(11) DEFAULT '0' COMMENT '活动时间段id',
    `total_buy_num` int(11) DEFAULT '1' COMMENT '累计购买数量',
    `once_buy_num` int(11) DEFAULT '1' COMMENT '一次秒杀活动购买数量',
    `seckill_goods_rule` text COLLATE utf8mb4_bin COMMENT '秒杀的商品规格',
    `status` tinyint(2) DEFAULT '1' COMMENT '活动状态 1:未开始 2:进行中 3:已结束',
    `check_status` tinyint(2) DEFAULT '1' COMMENT '审核状态 1:待审核 2:审核通过 3:审核拒绝',
    `is_show` tinyint(2) DEFAULT '2' COMMENT '是否上架 1:上架 2:下架 3:平台关闭',
    `reason` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '拒绝原因',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_status` (`status`) USING BTREE,
    KEY `idx_valid_time` (`start_time`,`end_time`) USING BTREE,
    KEY `idx_seckill_time` (`seckill_time_id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='限时秒杀活动';

-- ----------------------------
-- Table structure for {PREFIX}seckill_activity_goods
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}seckill_activity_goods`;
CREATE TABLE `{PREFIX}seckill_activity_goods` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户的id',
    `activity_id` int(11) DEFAULT '0' COMMENT '秒杀活动id',
    `sku` varchar(191) COLLATE utf8mb4_bin DEFAULT '' COMMENT '活动商品规格',
    `goods_id` int(11) DEFAULT '0' COMMENT '商品id',
    `image` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '规格图片',
    `goods_price` decimal(10,2) DEFAULT '0.00' COMMENT '商品价格',
    `seckill_price` decimal(10,2) DEFAULT '0.00' COMMENT '秒杀价格',
    `stock` int(11) DEFAULT '0' COMMENT '秒杀库存',
    `sales` int(11) unsigned DEFAULT '0' COMMENT '销量',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_sku` (`activity_id`,`sku`) USING BTREE COMMENT '商品查询'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='活动商品';

-- ----------------------------
-- Table structure for {PREFIX}seckill_order
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}seckill_order`;
CREATE TABLE `{PREFIX}seckill_order` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'ID',
    `order_id` int(11) DEFAULT '0' COMMENT '关联的订单id',
    `seller_id` int(11) DEFAULT '0' COMMENT '关联商户id',
    `user_id` int(11) DEFAULT '0' COMMENT '关联的用户的id',
    `seckill_id` int(11) DEFAULT '0' COMMENT '秒杀id',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_order` (`order_id`,`seckill_id`) USING BTREE,
    KEY `idx_check` (`user_id`,`seckill_id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8 ROW_FORMAT=DYNAMIC COMMENT='秒杀订单与订单关联表';

-- ----------------------------
-- Table structure for {PREFIX}seckill_time
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}seckill_time`;
CREATE TABLE `{PREFIX}seckill_time` (
    `id` int(11) NOT NULL AUTO_INCREMENT,
    `start_hour` int(2) DEFAULT '0' COMMENT '开始整点',
    `continue_hour` int(2) DEFAULT '0' COMMENT '持续时长',
    `status` tinyint(2) DEFAULT '1' COMMENT '是否有效 1:有效 2:无效',
    `sort` tinyint(2) DEFAULT '1' COMMENT '排序',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='秒杀时间段设置';

-- ----------------------------
-- Records of {PREFIX}seckill_time
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}seckill_time` VALUES (1, 0, 8, 1, 10, NULL, NULL);
INSERT INTO `{PREFIX}seckill_time` VALUES (2, 8, 2, 1, 9, NULL, NULL);
INSERT INTO `{PREFIX}seckill_time` VALUES (3, 10, 2, 1, 8, NULL, NULL);
INSERT INTO `{PREFIX}seckill_time` VALUES (4, 12, 2, 1, 7, NULL, NULL);
INSERT INTO `{PREFIX}seckill_time` VALUES (5, 14, 2, 1, 6, NULL, NULL);
INSERT INTO `{PREFIX}seckill_time` VALUES (6, 16, 2, 1, 5, NULL, NULL);
INSERT INTO `{PREFIX}seckill_time` VALUES (7, 18, 2, 1, 4, NULL, NULL);
INSERT INTO `{PREFIX}seckill_time` VALUES (9, 20, 4, 1, 3, NULL, NULL);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}seller
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}seller`;
CREATE TABLE `{PREFIX}seller` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '商户id',
    `apply_id` int(11) DEFAULT '0' COMMENT '申请的id',
    `cate_id` int(11) DEFAULT '0' COMMENT '经营类目',
    `type_id` int(11) DEFAULT '0' COMMENT '店铺类型',
    `name` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '商户名称',
    `shop_logo` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '店铺logo',
    `desc` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '店铺简介',
    `contacts` varchar(55) COLLATE utf8mb4_bin DEFAULT '' COMMENT '联系人',
    `phone` varchar(11) COLLATE utf8mb4_bin DEFAULT '' COMMENT '联系人电话',
    `address` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '联系地址',
    `apply_type` tinyint(2) DEFAULT '1' COMMENT '申请类型 1:个人店铺 2:公司店铺',
    `id_card_no` varchar(18) COLLATE utf8mb4_bin DEFAULT '' COMMENT '身份证号',
    `id_card_front` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '身份证正面',
    `id_card_back` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '身份证反面',
    `business_pic` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '营业执照',
    `bank_name` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '结算开户行',
    `bank_no` varchar(55) COLLATE utf8mb4_bin DEFAULT '' COMMENT '开户行账号',
    `bank_sub_name` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '开户行支行',
    `status` tinyint(2) DEFAULT '1' COMMENT '状态 1:正常 2:禁用',
    `rate` decimal(10,2) DEFAULT '0.00' COMMENT '结算费率',
    `score` decimal(10,2) DEFAULT '5.00' COMMENT '综合得分',
    `desc_match` decimal(4,1) DEFAULT '5.0' COMMENT '商品描述',
    `seller_service` decimal(4,1) DEFAULT '5.0' COMMENT '商家服务',
    `express_service` decimal(4,1) DEFAULT '5.0' COMMENT '物流服务',
    `follow_num` int(11) DEFAULT '0' COMMENT '关注用户数',
    `settle_amount` decimal(10,2) DEFAULT '0.00' COMMENT '累计提现金额',
    `left_amount` decimal(10,2) DEFAULT '0.00' COMMENT '待提现金额',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='商户表';

-- ----------------------------
-- Records of {PREFIX}seller
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}seller` VALUES (1, 1, 3, 2, '小米旗舰店', '{DOMAIN}/statics/images/store.png', '', '军儿', '15695212896', '', 1, NULL, '{DOMAIN}/storage/home/20240714/71030bd392c2844e047a3400752c389e.png', '{DOMAIN}/storage/home/20240714/fcad0873b762f7079e8400c19b4bf04d.png', '', '南京银行', '6222024301069775664', '鼓楼支行', 1, 8.00, 15.00, 15.0, 15.0, 15.0, 0, 7.00, 12.20, '2024-07-14 23:11:23', '2024-07-25 13:22:37');
INSERT INTO `{PREFIX}seller` VALUES (2, 2, 2, 2, '智能家居', '{DOMAIN}/statics/images/store.png', '', '原任海', '15695212888', '', 2, NULL, '', '', '{DOMAIN}/storage/api/20240715/1926d4d5ae77ba6aa49e247237abff61.png', '', '', '', 1, 5.00, 5.00, 5.0, 5.0, 5.0, 0, 0.00, 0.00, '2024-07-19 22:49:43', '2024-07-25 22:55:09');
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}seller_appraise
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}seller_appraise`;
CREATE TABLE `{PREFIX}seller_appraise` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `seller_id` int(11) DEFAULT '0' COMMENT '商户id',
    `desc_match` decimal(10,2) DEFAULT '0.00' COMMENT '累计商品描述得分',
    `seller_service` decimal(10,2) DEFAULT '0.00' COMMENT '累计商家服务得分',
    `express_service` decimal(10,2) DEFAULT '0.00' COMMENT '累计物流服务得分',
    `order_num` int(11) DEFAULT '0' COMMENT '累计评价订单数',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_seller` (`seller_id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='商户累计评价表';

-- ----------------------------
-- Table structure for {PREFIX}seller_cate
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}seller_cate`;
CREATE TABLE `{PREFIX}seller_cate` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '商户分类id',
    `name` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '商户分类名',
    `rate` decimal(10,2) DEFAULT '0.00' COMMENT '结算费率',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='商户经营类目';

-- ----------------------------
-- Records of {PREFIX}seller_cate
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}seller_cate` VALUES (1, '科技数码', 10.00, '2024-03-02 08:59:50', NULL);
INSERT INTO `{PREFIX}seller_cate` VALUES (2, '生活家居', 5.00, '2024-03-02 09:01:08', NULL);
INSERT INTO `{PREFIX}seller_cate` VALUES (3, '美妆护理', 8.00, '2024-03-02 09:01:26', '2024-03-02 09:12:40');
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}seller_edit_apply
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}seller_edit_apply`;
CREATE TABLE `{PREFIX}seller_edit_apply` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `seller_id` int(11) DEFAULT '0' COMMENT '商户id',
    `name` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '商户名',
    `logo` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '商户logo',
    `contacts` varchar(55) COLLATE utf8mb4_bin DEFAULT '' COMMENT '联系人',
    `phone` varchar(11) COLLATE utf8mb4_bin DEFAULT '' COMMENT '手机号',
    `address` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '联系地址',
    `status` tinyint(2) DEFAULT '1' COMMENT '状态 1:待审核 2:审核通过 3:审核拒绝',
    `remark` varchar(255) COLLATE utf8mb4_bin DEFAULT NULL COMMENT '审核意见',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='商户信息修改申请表';

-- ----------------------------
-- Table structure for {PREFIX}seller_follow_user
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}seller_follow_user`;
CREATE TABLE `{PREFIX}seller_follow_user` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `seller_id` int(11) DEFAULT '0' COMMENT '商户id',
    `user_id` int(11) DEFAULT '0' COMMENT '用户id',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_seller` (`seller_id`,`user_id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='用户关注商户表';

-- ----------------------------
-- Table structure for {PREFIX}seller_goods_attr_tpl
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}seller_goods_attr_tpl`;
CREATE TABLE `{PREFIX}seller_goods_attr_tpl` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '属性id',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户',
    `name` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '属性模板名',
    `value` text COLLATE utf8mb4_bin COMMENT '属性值',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_seller` (`seller_id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='商品属性模板表';

-- ----------------------------
-- Records of {PREFIX}seller_goods_attr_tpl
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}seller_goods_attr_tpl` VALUES (1, 1, '手机参数', '{\"id\":0,\"item\":[\"\\u5185\\u5b58\",\"\\u5382\\u5546\",\"CPU\"],\"value\":[\"128G\",\"\\u5c0f\\u7c73\",\"\\u9a81\\u9f99\"]}');
INSERT INTO `{PREFIX}seller_goods_attr_tpl` VALUES (2, 2, '扫地机器人', '{\"id\":0,\"item\":[\"\\u54c1\\u724c\",\"\\u62d6\\u5730\"],\"value\":[\"\\u5c0f\\u7c73\",\"\\u6d17\\u62d6\\u4e00\\u4f53\"]}');
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}seller_goods_cate
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}seller_goods_cate`;
CREATE TABLE `{PREFIX}seller_goods_cate` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '分类id',
    `pid` int(11) DEFAULT '0' COMMENT '父级id',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户id',
    `level` tinyint(2) DEFAULT '1' COMMENT '分类层级',
    `name` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '分类名',
    `sub_name` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '分类副标题',
    `desc` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '分类描述',
    `icon` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT 'icon图标',
    `big_pic` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '大图',
    `sort` tinyint(3) DEFAULT '0' COMMENT '排序 0-100 值越大越靠前',
    `is_recommend` tinyint(2) DEFAULT '2' COMMENT '是否推荐 1:是 2:否',
    `status` tinyint(2) DEFAULT '1' COMMENT '是否显示 1:显示 2:不显示',
    `seo_title` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT 'seo标题',
    `seo_desc` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT 'seo描述',
    `seo_keywords` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT 'seo关键词',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_level` (`level`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='商户商品分类表';

-- ----------------------------
-- Records of {PREFIX}seller_goods_cate
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}seller_goods_cate` VALUES (1, 0, 1, 1, '3C数码', '', '', '{DOMAIN}/storage/local/20240724/6052e1291db290543d635fad58e54a28.png', '', 0, 2, 1, '', '', '', '2024-07-24 23:40:30', NULL);
INSERT INTO `{PREFIX}seller_goods_cate` VALUES (2, 1, 1, 2, '手机', '', '', '{DOMAIN}/storage/local/20240724/6052e1291db290543d635fad58e54a28.png', '', 0, 2, 1, '', '', '', '2024-07-24 23:42:56', NULL);
INSERT INTO `{PREFIX}seller_goods_cate` VALUES (5, 0, 2, 1, '智能家居', '', '', '{DOMAIN}/storage/local/20240725/64aef03fd9e86db5f4b838babd39f2c5.png', '', 0, 2, 1, '', '', '', '2024-07-25 23:01:55', NULL);
INSERT INTO `{PREFIX}seller_goods_cate` VALUES (6, 5, 2, 2, '洗碗机', '', '', '{DOMAIN}/storage/local/20240725/64aef03fd9e86db5f4b838babd39f2c5.png', '', 0, 2, 1, '', '', '', '2024-07-25 23:02:50', NULL);
INSERT INTO `{PREFIX}seller_goods_cate` VALUES (7, 5, 2, 2, '扫地机器人', '', '', '{DOMAIN}/storage/local/20240725/64aef03fd9e86db5f4b838babd39f2c5.png', '', 0, 2, 1, '', '', '', '2024-07-25 23:03:08', NULL);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}seller_goods_cate_relation
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}seller_goods_cate_relation`;
CREATE TABLE `{PREFIX}seller_goods_cate_relation` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '分类id',
    `goods_id` int(11) DEFAULT '0' COMMENT '关联的商品id',
    `cate_id` int(11) DEFAULT '0' COMMENT '关联的分类id',
    `cate_pid` int(11) DEFAULT '0' COMMENT '分类的父级id',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 ROW_FORMAT=DYNAMIC COMMENT='商品分类关联表';

-- ----------------------------
-- Records of {PREFIX}seller_goods_cate_relation
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}seller_goods_cate_relation` VALUES (1, 1, 2, 1, '2024-07-25 14:15:17', NULL);
INSERT INTO `{PREFIX}seller_goods_cate_relation` VALUES (2, 2, 2, 1, '2024-07-25 16:52:51', NULL);
INSERT INTO `{PREFIX}seller_goods_cate_relation` VALUES (3, 3, 6, 5, '2024-07-25 23:07:25', NULL);
INSERT INTO `{PREFIX}seller_goods_cate_relation` VALUES (4, 3, 7, 5, '2024-07-25 23:07:25', NULL);
INSERT INTO `{PREFIX}seller_goods_cate_relation` VALUES (5, 4, 6, 5, '2024-07-25 23:27:02', NULL);
INSERT INTO `{PREFIX}seller_goods_cate_relation` VALUES (6, 4, 7, 5, '2024-07-25 23:27:02', NULL);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}seller_join_apply
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}seller_join_apply`;
CREATE TABLE `{PREFIX}seller_join_apply` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '申请id',
    `user_id` int(11) DEFAULT '0' COMMENT '申请人id',
    `seller_name` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '商户名',
    `contacts` varchar(55) COLLATE utf8mb4_bin DEFAULT '' COMMENT '联系人名',
    `phone` varchar(11) COLLATE utf8mb4_bin DEFAULT '' COMMENT '手机号',
    `cate_id` int(11) DEFAULT '0' COMMENT '经营类目',
    `type_id` int(11) DEFAULT '0' COMMENT '类型id',
    `apply_type` tinyint(2) DEFAULT '1' COMMENT '经营类型 1:个人 2:企业',
    `status` tinyint(2) DEFAULT '1' COMMENT '状态 1:待审核 2:审核通过 3:审核拒绝 4:待打款 5:已打款',
    `id_card_front` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '身份证正面',
    `id_card_back` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '身份证反面',
    `business_pic` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '营业执照图片',
    `payment_pic` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '打款凭据',
    `remark` text COLLATE utf8mb4_bin COMMENT '审核意见',
    `is_del` tinyint(2) DEFAULT '1' COMMENT '是否删除 1:正常 2:删除',
    `is_ensure` tinyint(2) DEFAULT '2' COMMENT '是否需要保证金 1:需要 2:不需要',
    `init_account` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '初始化账号',
    `init_pwd` varchar(32) COLLATE utf8mb4_bin DEFAULT '' COMMENT '初始化密码',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='商户入住申请记录';

-- ----------------------------
-- Records of {PREFIX}seller_join_apply
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}seller_join_apply` VALUES (1, 1, '测试的个人', '小白白', '15695212896', 3, 2, 1, 2, '{DOMAIN}/storage/home/20240714/71030bd392c2844e047a3400752c389e.png', '{DOMAIN}/storage/home/20240714/fcad0873b762f7079e8400c19b4bf04d.png', '', '', '可以的', 1, 2, 'ceshidegeren', 'WpF4DJ8F', '2024-07-14 23:10:14', '2024-07-14 23:11:23');
INSERT INTO `{PREFIX}seller_join_apply` VALUES (2, 2, '测试2', '新的联系人', '15695212888', 2, 2, 2, 2, '', '', '{DOMAIN}/storage/api/20240715/1926d4d5ae77ba6aa49e247237abff61.png', '', '', 1, 2, 'ceshi2', 'hy89S3eg', '2024-07-15 17:09:16', '2024-07-19 22:49:43');
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}seller_node
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}seller_node`;
CREATE TABLE `{PREFIX}seller_node` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '节点id',
    `pid` int(11) DEFAULT '0' COMMENT '所属节点',
    `type` varchar(55) COLLATE utf8mb4_bin DEFAULT 'system' COMMENT '菜单类型',
    `name` varchar(155) CHARACTER SET utf8 DEFAULT '' COMMENT '节点名称',
    `path` varchar(155) CHARACTER SET utf8 DEFAULT '' COMMENT '节点路径',
    `icon` varchar(55) CHARACTER SET utf8 DEFAULT '' COMMENT '节点图标',
    `auth` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '权限',
    `component` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '组件地址',
    `is_menu` tinyint(1) DEFAULT '1' COMMENT '是否是菜单项 1 不是 2 是',
    `hidden` tinyint(2) DEFAULT '1' COMMENT '是否隐藏 1:隐藏 2:不隐藏',
    `sort` int(4) DEFAULT '0' COMMENT '排序，值越大越靠前',
    `status` tinyint(2) DEFAULT '1' COMMENT '节点状态 1:正常 2:禁用',
    `create_time` datetime DEFAULT NULL COMMENT '添加时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=267 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='商户节点表';

-- ----------------------------
-- Records of {PREFIX}seller_node
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}seller_node` VALUES (2, 66, 'system', '管理员管理', '/admin/index', 'el-icon-user', 'admin/index', 'admin/index', 2, 2, 90, 1, '2022-06-25 20:43:29', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (3, 2, 'system', '添加', NULL, NULL, 'admin/add', '', 1, 1, 0, 1, '2022-06-25 20:44:00', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (4, 2, 'system', '编辑', NULL, NULL, 'admin/edit', '', 1, 1, 0, 1, '2022-06-25 20:44:25', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (5, 2, 'system', '删除', NULL, NULL, 'admin/del', '', 1, 1, 0, 1, '2022-06-25 20:44:43', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (6, 66, 'system', '角色管理', '/role/index', 'el-icon-headset', 'role/index', 'role/index', 2, 2, 89, 1, '2022-06-25 20:44:54', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (7, 6, 'system', '新增', NULL, NULL, 'role/add', '', 1, 1, 0, 1, '2022-06-25 20:44:54', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (8, 6, 'system', '编辑', NULL, NULL, 'role/edit', '', 1, 1, 0, 1, '2022-06-25 20:44:54', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (9, 6, 'system', '删除', NULL, NULL, 'role/del', '', 1, 1, 0, 1, '2022-06-25 20:44:54', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (10, 0, 'system', '用户', '/user', 'el-icon-UserFilled', '', '', 2, 2, 90, 1, '2022-06-26 08:35:08', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (15, 10, 'system', '用户标签', '/label/index', 'el-icon-postcard', 'label/index', 'label/index', 2, 2, 8, 1, '2022-06-26 11:34:18', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (16, 15, 'system', '新增', NULL, NULL, 'label/add', '', 1, 1, 0, 1, '2022-06-26 11:34:18', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (17, 15, 'system', '编辑', NULL, NULL, 'label/edit', '', 1, 1, 0, 1, '2022-06-26 11:34:18', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (18, 15, 'system', '删除', NULL, NULL, 'label/del', '', 1, 1, 0, 1, '2022-06-26 11:34:18', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (23, 10, 'system', '用户管理', '/user/index', 'el-icon-user', 'user/index', 'user/index', 2, 2, 10, 1, '2022-06-26 17:33:33', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (24, 23, 'system', '赠送优惠券', NULL, NULL, 'user/add', '', 1, 1, 0, 1, '2022-06-26 17:33:33', '2024-06-09 23:28:42');
INSERT INTO `{PREFIX}seller_node` VALUES (25, 23, 'system', '详情', NULL, NULL, 'user/edit', '', 1, 1, 0, 1, '2022-06-26 17:33:33', '2024-06-09 23:28:28');
INSERT INTO `{PREFIX}seller_node` VALUES (27, 0, 'system', '商品', '/goods', 'el-icon-GoodsFilled', '', '', 2, 2, 99, 1, '2022-06-28 22:08:52', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (28, 27, 'system', '商品分类', '/goodsCate/index', 'el-icon-GoodsFilled', 'goodsCate/index', 'goodsCate/index', 2, 2, 80, 1, '2022-06-28 22:11:24', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (29, 28, 'system', '新增分类', '/goodsCate/add', NULL, 'goodsCate/add', 'goodsCate/save', 2, 1, 0, 1, '2022-06-28 22:11:24', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (30, 28, 'system', '编辑分类', '/goodsCate/edit', NULL, 'goodsCate/edit', 'goodsCate/save', 2, 1, 0, 1, '2022-06-28 22:11:24', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (31, 28, 'system', '删除', NULL, NULL, 'goodsCate/del', '', 1, 1, 0, 1, '2022-06-28 22:11:24', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (32, 36, 'system', '资源分类', NULL, '', 'comImageCate/index', '', 1, 1, 0, 1, '2022-06-29 23:03:19', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (33, 32, 'system', '新增', NULL, NULL, 'comImageCate/add', '', 1, 1, 0, 1, '2022-06-29 23:03:19', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (34, 32, 'system', '编辑', NULL, NULL, 'comImageCate/edit', '', 1, 1, 0, 1, '2022-06-29 23:03:19', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (35, 32, 'system', '删除', NULL, NULL, 'comImageCate/del', '', 1, 1, 0, 1, '2022-06-29 23:03:19', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (36, 66, 'system', '资源管理', '/comImages/index', 'el-icon-picture', 'comImages/index', 'comImages/index', 2, 2, 0, 1, '2022-06-29 23:06:44', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (37, 36, 'system', '删除', NULL, NULL, 'comImages/del', '', 1, 1, 0, 1, '2022-06-29 23:06:44', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (38, 36, 'system', '移动', NULL, NULL, 'comImages/edit', '', 1, 1, 0, 1, '2022-07-02 15:40:01', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (39, 27, 'system', '商品规格', '/goodsRule/index', 'el-icon-HelpFilled', 'goodsRule/index', 'goodsRule/index', 2, 2, 0, 1, '2022-07-04 20:20:30', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (40, 39, 'system', '新增', NULL, NULL, 'goodsRule/add', '', 1, 1, 0, 1, '2022-07-04 20:20:30', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (41, 39, 'system', '编辑', NULL, NULL, 'goodsRule/edit', '', 1, 1, 0, 1, '2022-07-04 20:20:30', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (42, 39, 'system', '删除', NULL, NULL, 'goodsRule/del', '', 1, 1, 0, 1, '2022-07-04 20:20:30', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (43, 27, 'system', '商品参数', '/goodsAttr/index', 'el-icon-Checked', 'goodsAttr/index', 'goodsAttr/index', 2, 2, 0, 1, '2022-07-05 20:31:25', '2024-04-06 22:20:02');
INSERT INTO `{PREFIX}seller_node` VALUES (47, 27, 'system', '商品管理', '/goods/index', 'el-icon-Briefcase', 'goods/index', 'goods/index', 2, 2, 90, 1, '2022-07-07 21:16:12', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (49, 47, 'system', '编辑商品', '/goods/edit', NULL, 'goods/edit', 'goods/save', 2, 1, 0, 1, '2022-07-07 21:16:12', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (50, 47, 'system', '批量上下架', NULL, NULL, 'goods/shelf', '', 1, 1, 0, 1, '2022-07-07 21:16:12', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (65, 47, 'system', '恢复', NULL, NULL, 'goods/recover', '', 1, 1, 0, 1, '2022-07-18 22:34:19', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (66, 0, 'system', '系统', '/web', 'el-icon-Shop', '', '', 2, 2, 70, 1, '2022-07-30 08:34:01', '2024-04-06 22:24:44');
INSERT INTO `{PREFIX}seller_node` VALUES (87, 0, 'system', '订单', '/order', 'el-icon-WalletFilled', '', '', 2, 2, 98, 1, '2022-08-19 15:08:49', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (88, 87, 'system', '订单管理', '/order/index', 'el-icon-WalletFilled', 'order/index', 'order/index', 2, 2, 99, 1, '2022-08-19 15:09:45', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (89, 88, 'system', '订单发货', NULL, NULL, 'order/express', '', 1, 1, 0, 1, '2022-08-19 15:10:43', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (90, 88, 'system', '订单详情', NULL, NULL, 'order/detail', '', 1, 1, 0, 1, '2022-08-19 15:11:06', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (91, 88, 'system', '订单记录', NULL, NULL, 'order/log', '', 1, 1, 0, 1, '2022-08-19 15:11:24', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (92, 88, 'system', '删除订单', NULL, NULL, 'order/del', '', 1, 1, 0, 1, '2022-08-19 15:11:39', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (93, 88, 'system', '订单物流', NULL, NULL, 'order/showExpress', '', 1, 1, 0, 1, '2022-08-20 19:02:14', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (94, 88, 'system', '订单导出', NULL, NULL, 'order/export', '', 1, 1, 0, 1, '2022-08-21 16:59:13', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (95, 87, 'system', '售后订单', '/refund/index', 'el-icon-List', 'refund/index', 'refund/index', 2, 2, 90, 1, '2022-09-02 21:49:02', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (96, 95, 'system', '订单详情', NULL, NULL, 'refund/detail', '', 1, 1, 0, 1, '2022-09-03 09:20:55', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (97, 88, 'system', '完成订单', NULL, NULL, 'order/complete', '', 1, 1, 0, 1, '2022-09-03 17:35:29', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (99, 95, 'system', '审核退款', NULL, NULL, 'refund/checkRefundMoney', '', 1, 1, 0, 1, '2022-09-04 23:01:54', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (100, 95, 'system', '审核退货', NULL, NULL, 'refund/checkRefundGoods', '', 1, 1, 0, 1, '2022-09-04 23:02:21', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (101, 27, 'system', '商品评价', '/appraise/index', 'el-icon-Comment', 'appraise/index', 'appraise/index', 2, 2, 0, 1, '2022-09-17 10:54:19', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (102, 101, 'system', '删除商品评价', NULL, NULL, 'appraise/del', '', 1, 1, 0, 1, '2022-09-17 10:54:47', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (105, 0, 'system', '营销', '/sell', 'el-icon-Ticket', '', '', 2, 2, 89, 1, '2022-09-22 15:50:17', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (122, 0, 'system', '首页', '/home', 'el-icon-HomeFilled', '', '', 2, 2, 100, 1, '2022-12-31 18:27:55', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (123, 122, 'system', '首页概览', '/index/home', 'el-icon-Histogram', 'index/home', 'index/home', 2, 2, 99, 1, '2022-12-31 18:28:28', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (149, 105, 'coupon', '优惠券', '/coupon', 'el-icon-Ticket', '', '', 2, 2, 98, 1, '2023-04-25 21:45:25', '2023-04-25 21:45:25');
INSERT INTO `{PREFIX}seller_node` VALUES (150, 149, 'coupon', '优惠券列表', '/coupon/index', '', 'coupon/index', 'coupon/index', 2, 2, 98, 1, '2023-04-25 21:45:25', '2024-10-22 21:46:25');
INSERT INTO `{PREFIX}seller_node` VALUES (151, 150, 'coupon', '添加', NULL, '', 'coupon/add', '', 1, 1, 0, 1, '2023-04-25 21:45:25', '2024-10-22 21:46:31');
INSERT INTO `{PREFIX}seller_node` VALUES (152, 150, 'coupon', '作废', NULL, '', 'coupon/close', '', 1, 1, 0, 1, '2023-04-25 21:45:25', '2024-10-22 21:46:36');
INSERT INTO `{PREFIX}seller_node` VALUES (153, 150, 'coupon', '用户领取记录', NULL, '', 'coupon/log', '', 1, 1, 0, 1, '2023-04-25 21:45:25', '2024-10-22 21:46:41');
INSERT INTO `{PREFIX}seller_node` VALUES (154, 149, 'coupon', '领取记录', '/coupon/receive', '', 'coupon/receiveLog', 'coupon/receive', 2, 2, 90, 1, '2023-04-25 21:45:25', '2024-10-22 21:47:20');
INSERT INTO `{PREFIX}seller_node` VALUES (155, 105, 'seckill', '限时秒杀', '/seckill', 'el-icon-timer', '', '', 2, 2, 98, 1, '2023-04-25 21:45:37', '2023-04-25 21:45:37');
INSERT INTO `{PREFIX}seller_node` VALUES (156, 155, 'seckill', '秒杀商品', '/seckill/index', '', 'seckill/index', 'seckill/index', 2, 2, 98, 1, '2023-04-25 21:45:37', '2024-10-22 21:47:32');
INSERT INTO `{PREFIX}seller_node` VALUES (157, 156, 'seckill', '添加', NULL, '', 'seckill/add', '', 1, 1, 0, 1, '2023-04-25 21:45:37', '2024-10-22 21:47:58');
INSERT INTO `{PREFIX}seller_node` VALUES (158, 156, 'seckill', '编辑', NULL, '', 'seckill/edit', '', 1, 1, 0, 1, '2023-04-25 21:45:37', '2024-10-22 21:48:03');
INSERT INTO `{PREFIX}seller_node` VALUES (159, 156, 'seckill', '删除', NULL, '', 'seckill/del', '', 1, 1, 0, 1, '2023-04-25 21:45:37', '2024-10-22 21:48:09');
INSERT INTO `{PREFIX}seller_node` VALUES (178, 0, 'system', '财务', '/finance', 'el-icon-Money', '', '', 2, 2, 80, 1, '2023-05-27 18:27:31', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (179, 178, 'system', '财务记录', '/financeLog', 'el-icon-Reading', '', '', 2, 2, 99, 1, '2023-05-27 18:29:52', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (180, 179, 'system', '提现记录', '/financeLog/index', '', 'finance/withdrawLog', 'financeLog/index', 2, 2, 99, 1, '2023-05-27 18:31:58', '2024-07-19 09:48:42');
INSERT INTO `{PREFIX}seller_node` VALUES (186, 122, 'system', '修改密码', NULL, '', 'index/password', '', 1, 1, 0, 1, '2023-06-09 23:09:27', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (191, 105, 'integral', '积分商城', '/integral', 'el-icon-Coin', '', '', 2, 2, 97, 1, '2023-07-18 21:17:58', '2023-07-18 21:25:47');
INSERT INTO `{PREFIX}seller_node` VALUES (194, 191, 'integral', '积分商品', '/integral/goods', '', 'integralGoods/index', 'integral/goods', 2, 2, 90, 1, '2023-07-19 21:28:57', '2024-10-22 21:49:00');
INSERT INTO `{PREFIX}seller_node` VALUES (195, 194, 'integral', '添加', NULL, '', 'integralGoods/add', '', 1, 1, 0, 1, '2023-07-21 11:12:37', '2024-10-22 21:49:06');
INSERT INTO `{PREFIX}seller_node` VALUES (196, 194, 'integral', '编辑', NULL, '', 'integralGoods/edit', '', 1, 1, 0, 1, '2023-07-21 11:14:30', '2024-10-22 21:49:10');
INSERT INTO `{PREFIX}seller_node` VALUES (197, 194, 'integral', '删除', NULL, '', 'integralGoods/del', '', 1, 1, 0, 1, '2023-07-21 11:14:58', '2024-10-22 21:49:15');
INSERT INTO `{PREFIX}seller_node` VALUES (198, 191, 'integral', '积分订单', '/integral/order', '', 'integralOrder/index', 'integral/order', 2, 2, 0, 1, '2023-07-30 15:17:13', '2024-10-22 21:49:41');
INSERT INTO `{PREFIX}seller_node` VALUES (199, 198, 'integral', '发货', NULL, '', 'integralOrder/express', '', 1, 1, 0, 1, '2023-07-30 15:17:43', '2024-10-22 21:49:47');
INSERT INTO `{PREFIX}seller_node` VALUES (200, 198, 'integral', '完成订单', NULL, '', 'integralOrder/complete', '', 1, 1, 0, 1, '2023-07-30 15:19:39', '2024-10-22 21:49:51');
INSERT INTO `{PREFIX}seller_node` VALUES (201, 198, 'integral', '订单详情', NULL, '', 'integralOrder/detail', '', 1, 1, 0, 1, '2023-07-30 15:56:38', '2024-10-22 21:49:57');
INSERT INTO `{PREFIX}seller_node` VALUES (202, 105, 'groupon', '拼团活动', '/groupon', 'el-icon-Goods', '', '', 2, 2, 96, 1, '2023-08-02 09:05:01', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (203, 202, 'groupon', '拼团商品', '/groupon/goods', '', 'grouponGoods/index', 'groupon/goods', 2, 2, 99, 1, '2023-07-31 21:38:31', '2024-10-22 21:50:39');
INSERT INTO `{PREFIX}seller_node` VALUES (204, 203, 'groupon', '添加', NULL, '', 'grouponGoods/add', '', 1, 1, 0, 1, '2023-07-31 21:39:21', '2024-10-22 21:50:46');
INSERT INTO `{PREFIX}seller_node` VALUES (205, 203, 'groupon', '编辑', NULL, '', 'grouponGoods/edit', '', 1, 1, 0, 1, '2023-07-31 21:40:03', '2024-10-22 21:50:50');
INSERT INTO `{PREFIX}seller_node` VALUES (206, 203, 'groupon', '删除', NULL, '', 'grouponGoods/del', '', 1, 1, 0, 1, '2023-07-31 21:40:21', '2024-10-22 21:50:55');
INSERT INTO `{PREFIX}seller_node` VALUES (207, 202, 'groupon', '拼团列表', '/groupon/order', '', 'grouponOrder/index', 'groupon/order', 2, 2, 0, 1, '2023-08-09 22:20:07', '2024-10-22 22:06:56');
INSERT INTO `{PREFIX}seller_node` VALUES (208, 207, 'groupon', '拼团详情', NULL, '', 'grouponOrder/detail', '', 1, 1, 0, 1, '2023-08-09 22:20:37', '2024-10-22 22:07:03');
INSERT INTO `{PREFIX}seller_node` VALUES (209, 122, 'census', '商品统计', '/census/goods', 'el-icon-Goods', 'census/goods', 'census/goods', 2, 2, 80, 1, '2023-08-10 22:20:14', '2024-10-22 22:09:55');
INSERT INTO `{PREFIX}seller_node` VALUES (210, 209, 'census', '商品排行', NULL, '', 'census/goodsRank', '', 1, 1, 0, 1, '2023-08-14 22:13:56', '2024-10-22 22:10:03');
INSERT INTO `{PREFIX}seller_node` VALUES (211, 122, 'chat', '客服工作台', '/chat/index', 'el-icon-Monitor', 'addons/chat/admin.index/index', 'chat/index', 2, 2, 0, 1, '2023-08-25 21:47:18', '2024-02-24 20:45:54');
INSERT INTO `{PREFIX}seller_node` VALUES (225, 105, 'bargain', '砍价活动', '/bargain', 'el-icon-Scissor', '', '', 2, 2, 0, 1, '2023-09-26 22:46:44', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (226, 225, 'bargain', '砍价商品', '/bargain/goods', '', 'bargainGoods/index', 'bargain/goods', 2, 2, 0, 1, '2023-09-26 22:47:11', '2024-10-22 22:07:33');
INSERT INTO `{PREFIX}seller_node` VALUES (227, 226, 'bargain', '添加', NULL, '', 'bargainGoods/add', '', 1, 1, 0, 1, '2023-09-26 22:48:09', '2024-10-22 22:07:38');
INSERT INTO `{PREFIX}seller_node` VALUES (228, 226, 'bargain', '编辑', NULL, '', 'bargainGoods/edit', '', 1, 1, 0, 1, '2023-09-26 22:49:31', '2024-10-22 22:07:44');
INSERT INTO `{PREFIX}seller_node` VALUES (229, 226, 'bargain', '删除', NULL, '', 'bargainGoods/del', '', 1, 1, 0, 1, '2023-09-26 22:49:51', '2024-10-22 22:07:48');
INSERT INTO `{PREFIX}seller_node` VALUES (230, 225, 'bargain', '砍价订单', '/bargain/order', '', 'bargainOrder/index', 'bargain/order', 2, 2, 0, 1, '2023-10-21 12:47:55', '2024-10-22 22:08:01');
INSERT INTO `{PREFIX}seller_node` VALUES (231, 230, 'bargain', '详情', NULL, '', 'bargainOrder/info', '', 1, 1, 0, 1, '2023-10-21 12:48:37', '2024-10-22 22:08:06');
INSERT INTO `{PREFIX}seller_node` VALUES (253, 47, 'system', '提审', '', '', 'goods/submitGoods', '', 1, 1, 0, 1, '2024-03-07 22:36:34', '2024-04-06 14:22:09');
INSERT INTO `{PREFIX}seller_node` VALUES (254, 27, 'system', '保障服务', '/goodsEnsure/index', 'el-icon-Notebook', 'goodsEnsure/index', 'goodsEnsure/index', 2, 2, 0, 1, '2024-03-10 22:24:33', '2024-03-10 22:26:50');
INSERT INTO `{PREFIX}seller_node` VALUES (255, 254, 'system', '添加', '', '', 'goodsEnsure/add', '', 1, 1, 0, 1, '2024-03-10 22:24:58', '2024-03-10 22:27:08');
INSERT INTO `{PREFIX}seller_node` VALUES (256, 254, 'system', '编辑', '', '', 'goodsEnsure/edit', '', 1, 1, 0, 1, '2024-03-10 22:25:13', '2024-03-10 22:26:57');
INSERT INTO `{PREFIX}seller_node` VALUES (257, 254, 'system', '删除', '', '', 'goodsEnsure/del', '', 1, 1, 0, 1, '2024-03-10 22:25:23', '2024-03-10 22:27:03');
INSERT INTO `{PREFIX}seller_node` VALUES (258, 47, 'system', '添加商品', '/goods/add', '', 'goods/add', 'goods/save', 2, 1, 0, 1, '2024-04-06 20:21:11', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (259, 43, 'system', '添加参数', '', '', 'goodsAttr/add', '', 1, 2, 0, 1, '2024-04-06 22:20:44', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (260, 43, 'system', '编辑参数', '', '', 'goodsAttr/edit', '', 1, 2, 0, 1, '2024-04-06 22:20:55', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (261, 43, 'system', '删除参数', '', '', 'goodsAttr/del', '', 1, 2, 0, 1, '2024-04-06 22:21:08', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (262, 66, 'system', '基础设置', '/system/index', 'el-icon-Tools', 'system/index', 'system/index', 2, 2, 99, 1, '2024-04-06 22:25:21', '2024-04-06 22:25:53');
INSERT INTO `{PREFIX}seller_node` VALUES (263, 156, 'system', '上下架', '', '', 'seckill/shelf', '', 1, 1, 0, 1, '2024-06-05 15:21:16', '2024-10-22 21:47:46');
INSERT INTO `{PREFIX}seller_node` VALUES (264, 179, 'system', '结算明细', '/financeLog/index', '', 'finance/index', 'financeLog/index', 1, 1, 0, 1, '2024-07-19 09:46:46', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (265, 179, 'system', '结算汇总', '', '', 'finance/census', '', 1, 1, 0, 1, '2024-07-19 09:47:57', NULL);
INSERT INTO `{PREFIX}seller_node` VALUES (266, 179, 'system', '提现', '', '', 'finance/withdraw', '', 1, 1, 0, 1, '2024-07-19 09:49:10', NULL);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}seller_pre_settle
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}seller_pre_settle`;
CREATE TABLE `{PREFIX}seller_pre_settle` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `seller_id` int(11) DEFAULT '0' COMMENT '商户id',
    `order_id` int(11) DEFAULT '0' COMMENT '订单id',
    `amount` decimal(10,2) DEFAULT '0.00' COMMENT '结算金额',
    `settle_time` datetime DEFAULT NULL COMMENT '可结算时间',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='商户待结算表';

-- ----------------------------
-- Table structure for {PREFIX}seller_role
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}seller_role`;
CREATE TABLE `{PREFIX}seller_role` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '角色id',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户id',
    `name` varchar(55) CHARACTER SET utf8mb4 DEFAULT '' COMMENT '角色名称',
    `role_node` text CHARACTER SET utf8mb4 COMMENT '角色拥有的菜单节点',
    `status` tinyint(1) DEFAULT '1' COMMENT '状态  1 有效 2 无效',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='角色表';

-- ----------------------------
-- Records of {PREFIX}seller_role
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}seller_role` VALUES (6, 1, '超级管理员', '*', 1, '2024-07-14 23:11:23', NULL);
INSERT INTO `{PREFIX}seller_role` VALUES (7, 2, '超级管理员', '*', 1, '2024-07-19 22:49:43', NULL);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}seller_settle_detail
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}seller_settle_detail`;
CREATE TABLE `{PREFIX}seller_settle_detail` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `seller_id` int(11) DEFAULT '0' COMMENT '关联的商户id',
    `amount` decimal(10,2) DEFAULT NULL COMMENT '结算金额',
    `real_amount` decimal(10,2) DEFAULT '0.00' COMMENT '扣除手续费后',
    `order_id` int(11) DEFAULT '0' COMMENT '关联的订单id',
    `status` tinyint(2) DEFAULT NULL COMMENT '状态 1:待结算 2:已结算',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='商户结算明细';

-- ----------------------------
-- Records of {PREFIX}seller_settle_detail
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}seller_settle_detail` VALUES (1, 1, 10.00, 0.00, 4, 1, '2024-07-17 22:34:04', NULL);
INSERT INTO `{PREFIX}seller_settle_detail` VALUES (2, 1, 10.00, 0.00, 5, 1, '2024-07-18 17:02:57', NULL);
INSERT INTO `{PREFIX}seller_settle_detail` VALUES (3, 1, 10.00, 0.00, 6, 1, '2024-07-18 17:37:25', NULL);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}seller_type
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}seller_type`;
CREATE TABLE `{PREFIX}seller_type` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '类型id',
    `name` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '类型名',
    `is_ensure` tinyint(2) DEFAULT NULL COMMENT '是否有保证金 1:有 2:无',
    `ensure_amount` decimal(10,2) DEFAULT '0.00' COMMENT '保证金',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='商户类型';

-- ----------------------------
-- Records of {PREFIX}seller_type
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}seller_type` VALUES (1, '旗舰店', 1, 100000.00, '2024-03-02 09:36:46', '2024-03-02 09:38:21');
INSERT INTO `{PREFIX}seller_type` VALUES (2, '自营店铺', 2, 0.00, '2024-03-02 09:37:42', NULL);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}seller_user
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}seller_user`;
CREATE TABLE `{PREFIX}seller_user` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户id',
    `code` varchar(64) COLLATE utf8mb4_bin DEFAULT '' COMMENT '用户标识',
    `role_id` int(11) DEFAULT '0' COMMENT '所属角色的id',
    `nickname` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '昵称',
    `account` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '登录账号',
    `password` varchar(64) COLLATE utf8mb4_bin DEFAULT '' COMMENT '登录密码',
    `salt` varchar(32) COLLATE utf8mb4_bin DEFAULT '' COMMENT '秘钥',
    `last_login_ip` varchar(55) COLLATE utf8mb4_bin DEFAULT '' COMMENT '上次登录ip',
    `last_login_time` datetime DEFAULT NULL COMMENT '上次登录时间',
    `last_login_agent` varchar(255) COLLATE utf8mb4_bin DEFAULT NULL COMMENT '登录agent',
    `status` tinyint(2) DEFAULT '1' COMMENT '状态 1:启用 2:禁用',
    `is_super` tinyint(2) DEFAULT '2' COMMENT '是否超级管理员 1:是 2:否',
    `online_status` tinyint(2) DEFAULT '2' COMMENT '在线状态 1 正常 2 离线',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='商户用户表';

-- ----------------------------
-- Records of {PREFIX}seller_user
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}seller_user` VALUES (5, 1, '6693ea9bab14f', 6, '测试的个人', 'ceshidegeren', 'f6822a0bb908c118063a7de1e1cd9c33bfc8c908', '6693ea9bab14d', '127.0.0.1', '2024-07-24 12:31:10', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36', 1, 1, 2, '2024-07-14 23:11:23', NULL);
INSERT INTO `{PREFIX}seller_user` VALUES (6, 2, '669a7d07a72d7', 7, '测试2', 'ceshi2', 'bae899b2a943588d21e750c8ccc3904780158c9f', '669a7d07a72d5', '', NULL, NULL, 1, 1, 2, '2024-07-19 22:49:43', NULL);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}seller_withdraw_log
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}seller_withdraw_log`;
CREATE TABLE `{PREFIX}seller_withdraw_log` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `order_no` varchar(32) COLLATE utf8mb4_bin DEFAULT '' COMMENT '提现单号',
    `seller_id` int(11) DEFAULT '0' COMMENT '商户id',
    `amount` decimal(10,2) DEFAULT '0.00' COMMENT '提现金额',
    `bank_name` varchar(55) COLLATE utf8mb4_bin DEFAULT '' COMMENT '提现银行',
    `bank_no` varchar(55) COLLATE utf8mb4_bin DEFAULT '' COMMENT '提现卡号',
    `bank_sub_name` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '开户支行',
    `status` tinyint(2) DEFAULT '1' COMMENT '状态 1:待审核 2:打款中 3:打款完成 4:审核失败',
    `remark` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '拒绝原因',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_seller` (`seller_id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='商家提现日志';

-- ----------------------------
-- Records of {PREFIX}seller_withdraw_log
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}seller_withdraw_log` VALUES (1, 'TX20240719000305589505', 1, 7.05, '南京银行', '6222024301069775664', '鼓楼支行', 3, '', '2024-07-19 00:03:05', '2024-07-19 11:48:24');
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}set_express
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}set_express`;
CREATE TABLE `{PREFIX}set_express` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '物流公司id',
    `name` varchar(55) COLLATE utf8mb4_bin DEFAULT '' COMMENT '物流公司名称',
    `code` varchar(55) COLLATE utf8mb4_bin DEFAULT '' COMMENT '物流公司编码',
    `status` tinyint(2) DEFAULT '1' COMMENT '状态 1:显示 2:隐藏',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='物流公司表';

-- ----------------------------
-- Records of {PREFIX}set_express
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}set_express` VALUES (1, '顺丰快运', 'SFEXPRESS', 1, '2022-07-10 20:02:43', NULL);
INSERT INTO `{PREFIX}set_express` VALUES (2, '圆通速递', 'YTO', 1, '2022-07-10 20:04:24', NULL);
INSERT INTO `{PREFIX}set_express` VALUES (3, '韵达快递', 'YUNDA', 1, '2022-07-10 20:04:51', NULL);
INSERT INTO `{PREFIX}set_express` VALUES (4, '申通快递', 'STO', 1, '2022-07-10 20:05:10', NULL);
INSERT INTO `{PREFIX}set_express` VALUES (5, '中通快递', 'ZTO', 1, '2022-07-10 20:05:24', NULL);
INSERT INTO `{PREFIX}set_express` VALUES (6, '极兔速递', 'JITU', 1, '2022-07-10 20:05:36', NULL);
INSERT INTO `{PREFIX}set_express` VALUES (7, '邮政快递包裹', 'CHINAPOST', 1, '2022-07-10 20:05:53', NULL);
INSERT INTO `{PREFIX}set_express` VALUES (8, 'EMS', 'EMS', 1, '2022-07-10 20:06:25', NULL);
INSERT INTO `{PREFIX}set_express` VALUES (9, '京东物流', 'JD', 1, '2022-07-10 20:06:41', NULL);
INSERT INTO `{PREFIX}set_express` VALUES (11, '百世快递', 'HTKY', 1, '2022-07-10 20:07:41', NULL);
INSERT INTO `{PREFIX}set_express` VALUES (13, '韵达快运', 'YUNDA56', 1, '2022-07-10 20:08:14', NULL);
INSERT INTO `{PREFIX}set_express` VALUES (14, '宅急送', 'ZJS', 1, '2022-07-10 20:08:41', NULL);
INSERT INTO `{PREFIX}set_express` VALUES (15, '天天快递', 'TTKDEX', 1, '2022-09-04 11:03:24', NULL);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}shipping_templates
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}shipping_templates`;
CREATE TABLE `{PREFIX}shipping_templates` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '模板id',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户',
    `name` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '运费模板名',
    `type` tinyint(2) DEFAULT '1' COMMENT '计费方式 1:按重量 2:按件数  3:按体积',
    `sort` int(4) DEFAULT '1' COMMENT '排序值，值越大越靠前',
    `is_del` tinyint(2) DEFAULT '1' COMMENT '1:正常 2:删除',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='运费模板';

-- ----------------------------
-- Records of {PREFIX}shipping_templates
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}shipping_templates` VALUES (4, 1, '通用模板', 1, 0, 1, '2024-07-14 23:11:23', NULL);
INSERT INTO `{PREFIX}shipping_templates` VALUES (5, 2, '通用模板', 1, 0, 1, '2024-07-19 22:49:43', NULL);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}shipping_templates_region
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}shipping_templates_region`;
CREATE TABLE `{PREFIX}shipping_templates_region` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '编号',
    `province_id` int(11) DEFAULT '0' COMMENT '省ID',
    `tpl_id` int(11) DEFAULT '0' COMMENT '模板ID',
    `city_id` int(11) DEFAULT '0' COMMENT '城市ID',
    `first` decimal(10,2) DEFAULT '0.00' COMMENT '首件',
    `first_price` decimal(10,2) DEFAULT '0.00' COMMENT '首件运费',
    `continue` decimal(10,2) DEFAULT '0.00' COMMENT '续件',
    `continue_price` decimal(10,2) DEFAULT '0.00' COMMENT '续件运费',
    `type` tinyint(2) DEFAULT '1' COMMENT '计费方式 1:按重量 2:按件数  3:按体积',
    `uniqid` varchar(32) COLLATE utf8mb4_bin DEFAULT '' COMMENT '分组标识',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='运费模板指定城市运费表';

-- ----------------------------
-- Records of {PREFIX}shipping_templates_region
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}shipping_templates_region` VALUES (4, 0, 4, 0, 3.00, 6.00, 1.00, 2.00, 1, '6693ea9bac2d0');
INSERT INTO `{PREFIX}shipping_templates_region` VALUES (5, 0, 5, 0, 3.00, 6.00, 1.00, 2.00, 1, '669a7d07a85d1');
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}sys_setting
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}sys_setting`;
CREATE TABLE `{PREFIX}sys_setting` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '配置id',
    `type` varchar(55) COLLATE utf8mb4_bin DEFAULT '' COMMENT '配置类型',
    `text` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '配置名',
    `key` varchar(55) COLLATE utf8mb4_bin DEFAULT '' COMMENT '编号',
    `value` text COLLATE utf8mb4_bin COMMENT '配置的值',
    PRIMARY KEY (`id`) USING BTREE,
    UNIQUE KEY `idx_unique` (`key`) USING BTREE,
    KEY `idx_search` (`type`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=114 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='配置表';

-- ----------------------------
-- Records of {PREFIX}sys_setting
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}sys_setting` VALUES (1, 'base', '站点开启', 'is_open', '1');
INSERT INTO `{PREFIX}sys_setting` VALUES (2, 'base', '网站名称', 'website_title', 'SparkShop');
INSERT INTO `{PREFIX}sys_setting` VALUES (3, 'base', '网站地址', 'website_url', '{DOMAIN}');
INSERT INTO `{PREFIX}sys_setting` VALUES (4, 'base', '登录页logo', 'backend_login_logo', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (5, 'base', '后台logo', 'backend_logo', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (6, 'base', '移动端登录logo', 'mobile_logo', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (7, 'base', 'ICP备案号', 'icp_no', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (8, 'base', '公安备案号', 'police_no', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (9, 'base', '统计代码', 'census_code', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (10, 'shop_base', '自动收货时间', 'auto_receive_time', '7');
INSERT INTO `{PREFIX}sys_setting` VALUES (11, 'shop_base', '警戒库存数', 'warning_store', '2');
INSERT INTO `{PREFIX}sys_setting` VALUES (12, 'shop_base', '普通商品未支付取消订单时间', 'com_unpaid_cancel_time', '1');
INSERT INTO `{PREFIX}sys_setting` VALUES (13, 'shop_base', '活动商品未支付取消订单时间', 'activity_unpaid_cancel_time', '1');
INSERT INTO `{PREFIX}sys_setting` VALUES (14, 'shop_base', '砍价未支付取消订单时间', 'cut_unpaid_cancel_time', '1');
INSERT INTO `{PREFIX}sys_setting` VALUES (15, 'shop_base', '秒杀未支付订单取消时间', 'seckill_unpaid_cancel_time', '1');
INSERT INTO `{PREFIX}sys_setting` VALUES (16, 'shop_base', '拼团未支付取消订单时间', 'collage_unpaid_cancel_time', '1');
INSERT INTO `{PREFIX}sys_setting` VALUES (17, 'shop_user_level', '用户等级启用', 'user_level_open', '1');
INSERT INTO `{PREFIX}sys_setting` VALUES (18, 'shop_user_level', '每消费1元增送积分值', 'give_points', '10');
INSERT INTO `{PREFIX}sys_setting` VALUES (19, 'shop_user_level', '签到赠送积分', 'sign_give_points', '10');
INSERT INTO `{PREFIX}sys_setting` VALUES (20, 'shop_refund', '退货收货人姓名', 'receive_user', '南京星火燎原有限公司');
INSERT INTO `{PREFIX}sys_setting` VALUES (21, 'shop_refund', '退货收货人电话', 'receive_phone', '15695212893');
INSERT INTO `{PREFIX}sys_setting` VALUES (22, 'shop_refund', '退货收货人地址', 'receive_address', '江苏省南京市雨花台区软件大道1号');
INSERT INTO `{PREFIX}sys_setting` VALUES (23, 'shop_refund', '仅退款原因', 'only_refund', '活动/优惠未生效\n空包裹\n包裹丢失\n配送超时\n未按约定时间发货\n未送货上门\n物流显示签收但实际未收到货\n不喜欢/不想要');
INSERT INTO `{PREFIX}sys_setting` VALUES (24, 'shop_refund', '退货退款原因', 'goods_refund', '7天无理由退换货\n配送超时\n未按约定时间发货\n未送货上门\n卖家发错货\n少件/漏发\n包装/商品破损/污渍\n商品信息描述不符\n使用后过敏\n已过/临近保质期\n无法溶解/结块/有异物');
INSERT INTO `{PREFIX}sys_setting` VALUES (25, 'wechat_pay', '开启', 'wechat_pay_open', '1');
INSERT INTO `{PREFIX}sys_setting` VALUES (26, 'wechat_pay', 'app_id', 'wechat_pay_app_id', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (27, 'wechat_pay', 'miniapp_id', 'wechat_miniapp_id', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (28, 'wechat_pay', 'Mchid', 'wechat_pay_mchid', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (29, 'wechat_pay', 'Key', 'wechat_pay_key', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (30, 'wechat_pay', '微信支付证书', 'wechat_pay_cert', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (31, 'wechat_pay', '微信支付证书密钥', 'wechat_pay_pem', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (32, 'alipay', '开启', 'alipay_open', '1');
INSERT INTO `{PREFIX}sys_setting` VALUES (33, 'alipay', '支付应用Appid', 'alipay_app_id', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (34, 'alipay', '支付应用私钥', 'alipay_private_key', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (35, 'alipay', '支付应用公钥', 'alipay_public_key', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (36, 'sms', '短信KeyID', 'access_key_id', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (37, 'sms', '短信KeySecret', 'access_key_secret', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (38, 'sms', '短信签名', 'sign_name', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (39, 'sms', '通用模板CODE', 'com_sms_code', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (40, 'sms', '用户登录模板CODE', 'login_sms_code', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (41, 'sms', '用户注册模板CODE', 'reg_sms_code', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (42, 'sms', '密码找回模板CODE', 'forget_sms_code', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (43, 'sms', '手机号码绑定模板CODE', 'bind_sms_code', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (44, 'express', 'AppKey', 'app_key', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (45, 'express', 'AppSecret', 'app_secret', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (46, 'express', 'AppCode', 'app_code', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (47, 'store', '存储位置', 'store_way', 'local');
INSERT INTO `{PREFIX}sys_setting` VALUES (48, 'store_oss', '空间域名 Domain', 'oss_domain', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (49, 'store_oss', 'AccessKey ID', 'accesskey_id', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (50, 'store_oss', 'AccessKey Secret', 'accesskey_secret', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (51, 'store_oss', 'Bucket', 'bucket', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (52, 'store_oss', 'Endpoint', 'endpoint', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (53, 'store_qiniu', '空间域名 Domain', 'qiniu_domain', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (54, 'store_qiniu', 'accessKey', 'accesskey', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (55, 'store_qiniu', 'secretKey', 'secretkey', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (57, 'store_qiniu', '空间名称', 'qiniu_bucket', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (58, 'store_qiniu', '存储区域', 'qiniu_endpoint', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (59, 'store_tencent', '腾讯云APPID', 'tencent_appid', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (60, 'store_tencent', '空间域名 Domain', 'tencent_domain', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (61, 'store_tencent', 'SecretId', 'secret_id', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (62, 'store_tencent', 'SecretKey', 'secret_key', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (63, 'store_tencent', '存储桶名称', 'tencent_bucket', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (64, 'store_tencent', '所属地域', 'tencent_endpoint', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (65, 'base', '地址', 'address', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (66, 'base', '联系电话', 'tel', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (67, 'base', '邮箱', 'email', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (68, 'base', '微信公众号', 'wechat_qrcode', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (69, 'shop_base', '自动好评时间', 'auto_goods_appraise', '3');
INSERT INTO `{PREFIX}sys_setting` VALUES (70, 'miniapp', 'appId', 'miniapp_app_id', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (71, 'miniapp', 'AppSecret', 'miniapp_app_secret', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (72, 'balance_pay', '开启', 'balance_open', '1');
INSERT INTO `{PREFIX}sys_setting` VALUES (73, 'shop_refund', '退款有效期', 'refund_validate_day', '7');
INSERT INTO `{PREFIX}sys_setting` VALUES (74, 'shop_base', '余额充值未支付订单取消时间', 'recharge_balance_cancel_time', '1');
INSERT INTO `{PREFIX}sys_setting` VALUES (75, 'base', 'h5地址', 'h5_domain', '{DOMAIN}/h5');
INSERT INTO `{PREFIX}sys_setting` VALUES (76, 'agent', '分销启用', 'agent_open', '1');
INSERT INTO `{PREFIX}sys_setting` VALUES (77, 'agent', '分销模式', 'agent_type', '2');
INSERT INTO `{PREFIX}sys_setting` VALUES (78, 'agent', '分销海报', 'agent_poster', NULL);
INSERT INTO `{PREFIX}sys_setting` VALUES (79, 'agent', '自购分佣', 'agent_self_buy', '1');
INSERT INTO `{PREFIX}sys_setting` VALUES (80, 'agent', '返佣类型', 'agent_give_back', '1');
INSERT INTO `{PREFIX}sys_setting` VALUES (81, 'agent', '推广佣金单价', 'agent_per_person', '2');
INSERT INTO `{PREFIX}sys_setting` VALUES (82, 'agent', '单日返佣金额上限', 'agent_give_back_limit', '1000');
INSERT INTO `{PREFIX}sys_setting` VALUES (83, 'agent', '佣金冻结天数', 'agent_money_freeze_day', '0');
INSERT INTO `{PREFIX}sys_setting` VALUES (84, 'agent', '最低提现金额', 'min_apply_amount', '100');
INSERT INTO `{PREFIX}sys_setting` VALUES (85, 'agent', '提现方式', 'apply_way', '[\"\\u652f\\u4ed8\\u5b9d\",\"\\u5fae\\u4fe1\"]');
INSERT INTO `{PREFIX}sys_setting` VALUES (86, 'agent', '满额分销最低金额', 'agent_low_amount', '1000');
INSERT INTO `{PREFIX}sys_setting` VALUES (87, 'agent', '购买指定商品', 'buy_designated_goods', '[]');
INSERT INTO `{PREFIX}sys_setting` VALUES (88, 'agent', '上级分佣比例', 'parent_percent', '0.001');
INSERT INTO `{PREFIX}sys_setting` VALUES (89, 'agent', '自购返佣比例', 'self_buy_percent', '0.001');
INSERT INTO `{PREFIX}sys_setting` VALUES (90, 'wechat_pay', 'APP的APPID', 'wechat_pay_appId', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (91, 'diy', '小程序首页数据', 'miniapp_home_diy', '[{\"type\":\"search\",\"title\":\"\\u5546\\u54c1\\u641c\\u7d22\",\"placeholder\":\"Iphone15 Pro Max\"},{\"title\":\"\\u8f6e\\u64ad\\u56fe\",\"type\":\"cSlider\",\"sliderStyle\":\"square\",\"borderMargin\":0,\"pageMargin\":0,\"content\":[{\"title\":\"\\u5bb6\\u7535\\u8282\",\"link\":\"\\/pages\\/product\\/product?id=1&order_type=1\",\"pic\":\"{SPDOMAIN}\\/storage\\/local\\/20230413\\/96908ed9d2ebb154ecdb811ed0066c77.png\"}]},{\"title\":\"\\u5bfc\\u822a\\u7ec4\",\"type\":\"sliderGroup\",\"content\":[{\"icon\":\"{SPDOMAIN}\\/statics\\/diy_img\\/shop.png\",\"link\":\"\\/pages\\/integral\\/index\",\"title\":\"\\u79ef\\u5206\\u5546\\u57ce\"},{\"icon\":\"{SPDOMAIN}\\/statics\\/diy_img\\/collect.png\",\"link\":\"\\/pages\\/user\\/collection\",\"title\":\"\\u6211\\u7684\\u6536\\u85cf\"},{\"icon\":\"{SPDOMAIN}\\/statics\\/diy_img\\/coupon.png\",\"link\":\"\\/pages\\/coupon\\/center\",\"title\":\"\\u9886\\u5238\\u4e2d\\u5fc3\"},{\"icon\":\"{SPDOMAIN}\\/statics\\/diy_img\\/seckill.png\",\"link\":\"\\/pages\\/seckill\\/index\",\"title\":\"\\u9650\\u65f6\\u79d2\\u6740\"},{\"icon\":\"{SPDOMAIN}\\/statics\\/diy_img\\/groupon.png\",\"link\":\"\\/pages\\/groupon\\/index\",\"title\":\"\\u62fc\\u56e2\\u4f18\\u60e0\"}],\"num\":5,\"bgColor\":\"#fff\",\"iconColor\":\"#FF4500\",\"iconSize\":35,\"fontSize\":14,\"borderMargin\":0,\"pageMargin\":10},{\"type\":\"notice\",\"title\":\"\\u65b0\\u95fb\\u516c\\u544a\",\"icon\":\"{SPDOMAIN}\\/statics\\/images\\/notice_01.png\",\"slider\":1,\"content\":[{\"title\":\"SparkShop\\u5546\\u57ce\\u7cfb\\u7edfv1.1.1\\u53d1\\u5e03\",\"link\":\"\\/pages\\/article\\/detail?id=8\"},{\"title\":\"\\u5982\\u4f55\\u6ce8\\u518c\\u6210\\u4e3a\\u4f1a\\u5458\",\"link\":\"\\/pages\\/article\\/detail?id=3\"}],\"bgColor\":\"#fff\",\"fontColor\":\"#000\",\"textAlign\":\"left\",\"textStyle\":\"normal\",\"bgStyle\":\"square\",\"bgMargin\":0,\"fontSize\":14,\"pageMargin\":5},{\"type\":\"ad\",\"title\":\"\\u5e7f\\u544a\",\"src\":\"{SPDOMAIN}\\/statics\\/diy_img\\/ad.png\",\"path\":\"\\/pages\\/mine\\/balance\"},{\"type\":\"coupon\",\"title\":\"\\u4f18\\u60e0\\u5238\",\"bgColor\":\"#fff\",\"themeColor\":\"#e93323\",\"bgStyle\":\"square\",\"bgMargin\":0,\"pageMargin\":0},{\"type\":\"hot\",\"title\":\"\\u70ed\\u95e8\\u63a8\\u8350\",\"bgColor\":\"#FFFFFF\",\"bgStyle\":\"square\",\"bgMargin\":0,\"pageMargin\":10},{\"type\":\"groupon\",\"title\":\"\\u62fc\\u56e2\\u6d3b\\u52a8\",\"num\":3,\"show_title\":1,\"show_price\":1,\"bgColor\":\"#fff\",\"fontColor\":\"#000\",\"bgStyle\":\"square\",\"bgMargin\":0,\"fontSize\":12,\"pageMargin\":10},{\"type\":\"seckill\",\"title\":\"\\u6574\\u70b9\\u79d2\\u6740\",\"num\":0,\"show_title\":1,\"show_price\":1,\"bgColor\":\"#fff\",\"fontColor\":\"#000\",\"bgStyle\":\"square\",\"bgMargin\":0,\"fontSize\":12,\"pageMargin\":10},{\"type\":\"activity\",\"title\":\"\\u6d3b\\u52a8\\u77e9\\u9635\",\"bgStyle\":\"square\",\"bgColor\":\"#fff\",\"content\":[{\"title\":\"\\u65b0\\u4eba\\u63a8\\u8350\",\"subTitle\":\"\\u65b0\\u4eba\\u798f\\u5229\\u4e13\\u533a\",\"label\":\"\\u65b0\\u4eba\\u5fc5\\u901b\",\"src\":\"{SPDOMAIN}\\/storage\\/local\\/20230413\\/e535e8f5601d19c4c0c78837974c750c.png\",\"path\":\"\\/pages\\/product\\/product?id=2\"},{\"title\":\"\\u7cbe\\u54c1\\u767e\\u8d27\",\"subTitle\":\"\\u7cbe\\u6311\\u7ec6\\u9009 \\u7701\\u65f6\\u7701\\u5fc3\",\"label\":\"\\u53e3\\u7891\\u4ea7\\u54c1\",\"src\":\"{SPDOMAIN}\\/storage\\/local\\/20230413\\/4089ae5ee2cc36e2f3d43e618837b987.jpg\",\"path\":\"\\/pages\\/product\\/product?id=4\"},{\"title\":\"\\u52a9\\u519c\\u6276\\u8d2b\",\"subTitle\":\"\\u6e90\\u5934\\u4ea7\\u5730 \\u52a9\\u519c\\u6276\\u8d2b\",\"label\":\"\\u5382\\u5bb6\\u76f4\\u91c7\",\"src\":\"{SPDOMAIN}\\/storage\\/local\\/20230413\\/d1fda29fdef62d42318d601126e797a0.jpg\",\"path\":\"\\/pages\\/product\\/product?id=3\"},{\"title\":\"\\u6625\\u82bd\\u516c\\u76ca\",\"subTitle\":\"\\u6625\\u82bd\\u516c\\u76ca \\u4f60\\u6211\\u540c\\u884c\",\"label\":\"\\u5168\\u65b0\\u8d77\\u822a\",\"src\":\"{SPDOMAIN}\\/storage\\/local\\/20230413\\/a30d814e545858f11bcdde3babe9726d.jpg\",\"path\":\"\\/pages\\/product\\/product?id=1\"}]},{\"type\":\"bargain\",\"title\":\"\\u780d\\u4ef7\\u6d3b\\u52a8\",\"num\":3,\"show_title\":1,\"show_price\":1,\"bgColor\":\"#fff\",\"fontColor\":\"#000\",\"bgStyle\":\"square\",\"bgMargin\":0,\"fontSize\":12,\"pageMargin\":10},{\"type\":\"goods\",\"title\":\"\\u5546\\u54c1\\u5217\\u8868\",\"sortType\":\"common\",\"num\":6,\"show_title\":1,\"show_origin_price\":1,\"show_price\":1,\"bgColor\":\"#F5F5F5\",\"bgStyle\":\"square\",\"bgMargin\":0,\"content\":[{\"title\":\"\\u7cbe\\u54c1\\u63a8\\u8350\",\"subTitle\":\"\\u7cbe\\u9009\\u597d\\u7269\",\"cateIds\":[[1,2],[1,3],[1,4],[1,5]]},{\"title\":\"\\u70ed\\u95e8\\u699c\\u5355\",\"subTitle\":\"\\u70ed\\u9500\\u5546\\u54c1\",\"cateIds\":[[1,2],[6,7],[6,8],[6,9]]},{\"title\":\"\\u9996\\u53d1\\u5546\\u54c1\",\"subTitle\":\"\\u65b0\\u54c1\\u51fa\\u7089\",\"cateIds\":[[6,7],[6,8],[6,9]]},{\"title\":\"\\u4fc3\\u9500\\u5355\\u54c1\",\"subTitle\":\"\\u4f18\\u60e0\\u4e13\\u4eab\",\"cateIds\":[[10,11],[10,12]]}]}]');
INSERT INTO `{PREFIX}sys_setting` VALUES (92, 'diy', '小程序首页原始数据', 'miniapp_home_original_diy', '[{\"type\":\"search\",\"title\":\"\\u5546\\u54c1\\u641c\\u7d22\",\"placeholder\":\"Iphone15 Pro Max\"},{\"title\":\"\\u8f6e\\u64ad\\u56fe\",\"type\":\"cSlider\",\"sliderStyle\":\"square\",\"borderMargin\":0,\"pageMargin\":0,\"content\":[{\"title\":\"\\u5bb6\\u7535\\u8282\",\"link\":\"\\/pages\\/product\\/product?id=1&order_type=1\",\"pic\":\"{SPDOMAIN}\\/storage\\/local\\/20230413\\/96908ed9d2ebb154ecdb811ed0066c77.png\"}]},{\"title\":\"\\u5bfc\\u822a\\u7ec4\",\"type\":\"sliderGroup\",\"content\":[{\"icon\":\"{SPDOMAIN}\\/statics\\/diy_img\\/shop.png\",\"link\":\"\\/pages\\/integral\\/index\",\"title\":\"\\u79ef\\u5206\\u5546\\u57ce\"},{\"icon\":\"{SPDOMAIN}\\/statics\\/diy_img\\/collect.png\",\"link\":\"\\/pages\\/user\\/collection\",\"title\":\"\\u6211\\u7684\\u6536\\u85cf\"},{\"icon\":\"{SPDOMAIN}\\/statics\\/diy_img\\/coupon.png\",\"link\":\"\\/pages\\/coupon\\/index\",\"title\":\"\\u9886\\u5238\\u4e2d\\u5fc3\"},{\"icon\":\"{SPDOMAIN}\\/statics\\/diy_img\\/seckill.png\",\"link\":\"\\/pages\\/seckill\\/index\",\"title\":\"\\u9650\\u65f6\\u79d2\\u6740\"},{\"icon\":\"{SPDOMAIN}\\/statics\\/diy_img\\/groupon.png\",\"link\":\"\\/pages\\/groupon\\/index\",\"title\":\"\\u62fc\\u56e2\\u4f18\\u60e0\"}],\"num\":5,\"bgColor\":\"#fff\",\"iconColor\":\"#FF4500\",\"iconSize\":35,\"fontSize\":14,\"borderMargin\":0,\"pageMargin\":10},{\"type\":\"notice\",\"title\":\"\\u65b0\\u95fb\\u516c\\u544a\",\"icon\":\"\\/statics\\/admin\\/default\\/image\\/notice_02.png\",\"slider\":1,\"content\":[{\"title\":\"SparkShop\\u5546\\u57ce\\u7cfb\\u7edfv1.1.1\\u53d1\\u5e03\",\"link\":\"\\/pages\\/article\\/detail?id=8\"},{\"title\":\"\\u5982\\u4f55\\u6ce8\\u518c\\u6210\\u4e3a\\u4f1a\\u5458\",\"link\":\"\\/pages\\/article\\/detail?id=3\"}],\"bgColor\":\"#fff\",\"fontColor\":\"#000\",\"textAlign\":\"left\",\"textStyle\":\"normal\",\"bgStyle\":\"square\",\"bgMargin\":0,\"fontSize\":14,\"pageMargin\":5},{\"type\":\"ad\",\"title\":\"\\u5e7f\\u544a\",\"src\":\"{SPDOMAIN}\\/statics\\/diy_img\\/ad.png\",\"path\":\"\\/pages\\/mine\\/balance\"},{\"type\":\"coupon\",\"title\":\"\\u4f18\\u60e0\\u5238\",\"bgColor\":\"#fff\",\"themeColor\":\"#e93323\",\"bgStyle\":\"square\",\"bgMargin\":0,\"pageMargin\":0},{\"type\":\"hot\",\"title\":\"\\u70ed\\u95e8\\u63a8\\u8350\",\"bgColor\":\"#FFFFFF\",\"bgStyle\":\"square\",\"bgMargin\":0,\"pageMargin\":10},{\"type\":\"groupon\",\"title\":\"\\u62fc\\u56e2\\u6d3b\\u52a8\",\"num\":3,\"show_title\":1,\"show_price\":1,\"bgColor\":\"#fff\",\"fontColor\":\"#000\",\"bgStyle\":\"square\",\"bgMargin\":0,\"fontSize\":12,\"pageMargin\":10},{\"type\":\"seckill\",\"title\":\"\\u6574\\u70b9\\u79d2\\u6740\",\"num\":0,\"show_title\":1,\"show_price\":1,\"bgColor\":\"#fff\",\"fontColor\":\"#000\",\"bgStyle\":\"square\",\"bgMargin\":0,\"fontSize\":12,\"pageMargin\":10},{\"type\":\"activity\",\"title\":\"\\u6d3b\\u52a8\\u77e9\\u9635\",\"bgStyle\":\"square\",\"bgColor\":\"#fff\",\"content\":[{\"title\":\"\\u65b0\\u4eba\\u63a8\\u8350\",\"subTitle\":\"\\u65b0\\u4eba\\u798f\\u5229\\u4e13\\u533a\",\"label\":\"\\u65b0\\u4eba\\u5fc5\\u901b\",\"src\":\"{SPDOMAIN}\\/storage\\/local\\/20230413\\/e535e8f5601d19c4c0c78837974c750c.png\",\"path\":\"\\/pages\\/product\\/product?id=2\"},{\"title\":\"\\u7cbe\\u54c1\\u767e\\u8d27\",\"subTitle\":\"\\u7cbe\\u6311\\u7ec6\\u9009 \\u7701\\u65f6\\u7701\\u5fc3\",\"label\":\"\\u53e3\\u7891\\u4ea7\\u54c1\",\"src\":\"{SPDOMAIN}\\/storage\\/local\\/20230413\\/4089ae5ee2cc36e2f3d43e618837b987.jpg\",\"path\":\"\\/pages\\/product\\/product?id=4\"},{\"title\":\"\\u52a9\\u519c\\u6276\\u8d2b\",\"subTitle\":\"\\u6e90\\u5934\\u4ea7\\u5730 \\u52a9\\u519c\\u6276\\u8d2b\",\"label\":\"\\u5382\\u5bb6\\u76f4\\u91c7\",\"src\":\"{SPDOMAIN}\\/storage\\/local\\/20230413\\/d1fda29fdef62d42318d601126e797a0.jpg\",\"path\":\"\\/pages\\/product\\/product?id=3\"},{\"title\":\"\\u6625\\u82bd\\u516c\\u76ca\",\"subTitle\":\"\\u6625\\u82bd\\u516c\\u76ca \\u4f60\\u6211\\u540c\\u884c\",\"label\":\"\\u5168\\u65b0\\u8d77\\u822a\",\"src\":\"{SPDOMAIN}\\/storage\\/local\\/20230413\\/a30d814e545858f11bcdde3babe9726d.jpg\",\"path\":\"\\/pages\\/product\\/product?id=1\"}]},{\"type\":\"bargain\",\"title\":\"\\u780d\\u4ef7\\u6d3b\\u52a8\",\"num\":3,\"show_title\":1,\"show_price\":1,\"bgColor\":\"#fff\",\"fontColor\":\"#000\",\"bgStyle\":\"square\",\"bgMargin\":0,\"fontSize\":12,\"pageMargin\":10},{\"type\":\"goods\",\"title\":\"\\u5546\\u54c1\\u5217\\u8868\",\"sortType\":\"common\",\"num\":6,\"show_title\":1,\"show_origin_price\":1,\"show_price\":1,\"bgColor\":\"#F5F5F5\",\"bgStyle\":\"square\",\"bgMargin\":0,\"content\":[{\"title\":\"\\u7cbe\\u54c1\\u63a8\\u8350\",\"subTitle\":\"\\u7cbe\\u9009\\u597d\\u7269\",\"cateIds\":[[1,2],[1,3],[1,4],[1,5]]},{\"title\":\"\\u70ed\\u95e8\\u699c\\u5355\",\"subTitle\":\"\\u70ed\\u9500\\u5546\\u54c1\",\"cateIds\":[[1,2],[6,7],[6,8],[6,9]]},{\"title\":\"\\u9996\\u53d1\\u5546\\u54c1\",\"subTitle\":\"\\u65b0\\u54c1\\u51fa\\u7089\",\"cateIds\":[[6,7],[6,8],[6,9]]},{\"title\":\"\\u4fc3\\u9500\\u5355\\u54c1\",\"subTitle\":\"\\u4f18\\u60e0\\u4e13\\u4eab\",\"cateIds\":[[10,11],[10,12]]}]}]');
INSERT INTO `{PREFIX}sys_setting` VALUES (93, 'diy', '小程序背景数据', 'miniapp_home_bg_diy', '{\"type\":\"home\",\"title\":\"\\u9875\\u9762\\u8bbe\\u7f6e\",\"bgType\":1,\"bgColor\":\"#F5F5F5\",\"bgStyle\":1,\"bgImg\":\"{SPDOMAIN}\\/statics\\/images\\/home_bg.png\"}');
INSERT INTO `{PREFIX}sys_setting` VALUES (94, 'diy', '小程序背景原始数据', 'miniapp_home_bg_original_diy', '{\"type\":\"home\",\"title\":\"\\u9875\\u9762\\u8bbe\\u7f6e\",\"pageTitle\":\"\\u5546\\u57ce\\u9996\\u9875\",\"bgType\":1,\"bgColor\":\"#f5f5f5\",\"bgStyle\":1,\"bgImg\":\"\\/static\\/admin\\/default\\/image\\/home_bg.png\"}');
INSERT INTO `{PREFIX}sys_setting` VALUES (95, 'integral', '积分抵用开关', 'exchange_open', '1');
INSERT INTO `{PREFIX}sys_setting` VALUES (96, 'integral', '积分抵现比例', 'deduction_ratio', '100');
INSERT INTO `{PREFIX}sys_setting` VALUES (97, 'integral', '积分抵扣上限', 'deduction_limit', '-1');
INSERT INTO `{PREFIX}sys_setting` VALUES (98, 'integral', '下单赠送积分', 'order_send_integral', '1');
INSERT INTO `{PREFIX}sys_setting` VALUES (99, 'integral', '签到奖励开关', 'sign_open', '1');
INSERT INTO `{PREFIX}sys_setting` VALUES (100, 'integral', '签到周期', 'sign_day', '7');
INSERT INTO `{PREFIX}sys_setting` VALUES (101, 'integral', '每日赠送', 'sign_day_table', '[{\"day\":\"\\u7b2c1\\u5929\",\"value\":10},{\"day\":\"\\u7b2c2\\u5929\",\"value\":10},{\"day\":\"\\u7b2c3\\u5929\",\"value\":10},{\"day\":\"\\u7b2c4\\u5929\",\"value\":10},{\"day\":\"\\u7b2c5\\u5929\",\"value\":10},{\"day\":\"\\u7b2c6\\u5929\",\"value\":10},{\"day\":\"\\u7b2c7\\u5929\",\"value\":10}]');
INSERT INTO `{PREFIX}sys_setting` VALUES (102, 'integral', '连续签到奖励', 'continuous_reward', '[{\"day\":7,\"value\":\"20\"}]');
INSERT INTO `{PREFIX}sys_setting` VALUES (103, 'shop_base', '积分兑换未支付取消订单时间', 'integral_unpaid_cancel_time', '1');
INSERT INTO `{PREFIX}sys_setting` VALUES (104, 'wechat', '开发者ID(AppID)', 'wechat_appid', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (105, 'wechat', '开发者密码(AppSecret)', 'wechat_app_secret', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (106, 'wechat', '服务器地址(URL)', 'wechat_url', '{DOMAIN}/addons/wechat/api.index/serve');
INSERT INTO `{PREFIX}sys_setting` VALUES (107, 'wechat', '令牌(Token)', 'wechat_token', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (108, 'wechat', '公众号菜单', 'wechat_menu', '');
INSERT INTO `{PREFIX}sys_setting` VALUES (109, 'diy', '默认主题', 'miniapp_home_theme', 'red');
INSERT INTO `{PREFIX}sys_setting` VALUES (110, 'diy', '分类风格', 'cate_style', '2');
INSERT INTO `{PREFIX}sys_setting` VALUES (111, 'base', '入驻审核短信', 'join_sms', '1');
INSERT INTO `{PREFIX}sys_setting` VALUES (112, 'sms', '入驻通过模板CODE', 'join_pass_code', 'SMS_465385895');
INSERT INTO `{PREFIX}sys_setting` VALUES (113, 'sms', '入驻拒绝模板CODE', 'join_reject_code', 'SMS_465365894');
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}user
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}user`;
CREATE TABLE `{PREFIX}user` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '用户id',
    `parent_spread_id` int(11) DEFAULT '0' COMMENT '上级推广员',
    `code` varchar(32) COLLATE utf8mb4_bin DEFAULT '' COMMENT '用户编号',
    `group_id` int(11) DEFAULT '0' COMMENT '用户分组',
    `source_id` int(11) DEFAULT '0' COMMENT '来源 1:微信公众号 2:微信小程序 3:PC 4:H5 5:APP',
    `open_id` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '微信的openid',
    `nickname` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '昵称',
    `avatar` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '头像',
    `email` varchar(55) COLLATE utf8mb4_bin DEFAULT '' COMMENT '邮箱',
    `sex` tinyint(2) DEFAULT '0' COMMENT '性别 0:未知 1:男  2:女',
    `real_name` varchar(55) COLLATE utf8mb4_bin DEFAULT '' COMMENT '真实姓名',
    `password` varchar(55) COLLATE utf8mb4_bin DEFAULT '' COMMENT '用户密码',
    `phone` varchar(11) COLLATE utf8mb4_bin DEFAULT '' COMMENT '手机号',
    `birthday` varchar(10) COLLATE utf8mb4_bin DEFAULT '' COMMENT '生日',
    `id_card` varchar(18) COLLATE utf8mb4_bin DEFAULT '' COMMENT '身份证',
    `address` text COLLATE utf8mb4_bin COMMENT '用户住址',
    `experience` int(11) DEFAULT '0' COMMENT '用户经验值',
    `vip_level` int(11) DEFAULT '0' COMMENT '用户等级',
    `balance` decimal(10,2) DEFAULT '0.00' COMMENT '用户余额',
    `integral` int(11) DEFAULT '0' COMMENT '可用的积分',
    `status` tinyint(2) DEFAULT '1' COMMENT '状态 1:正常 2:禁用',
    `register_time` datetime DEFAULT NULL COMMENT '注册时间',
    `is_agent` tinyint(2) DEFAULT '2' COMMENT '是否推广员 1:是 2:否',
    `agent_bind_time` datetime DEFAULT NULL COMMENT '推广绑定时间',
    `last_visit_time` datetime DEFAULT NULL COMMENT '上次登陆时间',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_reg` (`register_time`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='商城用户表';

-- ----------------------------
-- Records of {PREFIX}user
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}user` VALUES (1, 0, '66948df807246', 0, 0, '', '小小白', '{DOMAIN}/storage/local/20240724/c3129d4844a663d57798f62d03e97575.png', '', 0, '', '536656109e7e45204f6091d96eb68b49277543df', '15695212895', '', '', '', 600, 0, 9999799.00, 60, 1, '2024-07-15 10:48:07', 1, '2024-07-16 16:16:17', '2024-07-15 11:30:16', '2024-07-15 10:48:24', NULL);
INSERT INTO `{PREFIX}user` VALUES (2, 0, '6694e69139417', 0, 0, '', '张三', '{DOMAIN}/storage/local/20240724/c3129d4844a663d57798f62d03e97575.png', '', 0, '', '536656109e7e45204f6091d96eb68b49277543df', '15695212888', '', '', '', 300, 0, 99969.00, 30, 1, '2024-07-15 17:06:18', 1, '2024-07-16 17:01:24', '2024-07-18 16:57:57', '2024-07-15 17:06:25', NULL);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}user_address
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}user_address`;
CREATE TABLE `{PREFIX}user_address` (
    `id` int(11) unsigned NOT NULL AUTO_INCREMENT COMMENT '用户地址id',
    `user_id` int(11) unsigned DEFAULT '0' COMMENT '用户id',
    `real_name` varchar(32) CHARACTER SET utf8 DEFAULT '' COMMENT '收货人姓名',
    `phone` varchar(16) CHARACTER SET utf8 DEFAULT '' COMMENT '收货人电话',
    `province` varchar(64) CHARACTER SET utf8 DEFAULT '' COMMENT '收货人所在省',
    `city` varchar(64) CHARACTER SET utf8 DEFAULT '' COMMENT '收货人所在市',
    `county` varchar(64) CHARACTER SET utf8 DEFAULT '' COMMENT '收货人所在区',
    `detail` varchar(256) CHARACTER SET utf8 DEFAULT '' COMMENT '收货人详细地址',
    `post_code` int(10) unsigned DEFAULT '0' COMMENT '邮编',
    `longitude` varchar(16) CHARACTER SET utf8 DEFAULT '0' COMMENT '经度',
    `latitude` varchar(16) CHARACTER SET utf8 DEFAULT '0' COMMENT '纬度',
    `is_default` tinyint(2) unsigned DEFAULT '2' COMMENT '是否默认 1:是 2:否',
    `is_del` tinyint(2) unsigned DEFAULT '1' COMMENT '是否删除 1:正常 2:删除',
    `create_time` datetime DEFAULT NULL COMMENT '添加时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `user_id` (`user_id`) USING BTREE,
    KEY `is_default` (`is_default`) USING BTREE,
    KEY `is_del` (`is_del`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='用户地址表';

-- ----------------------------
-- Records of {PREFIX}user_address
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}user_address` VALUES (1, 1, '小白', '15695212893', '北京市', '北京市', '东城区', '123', 123, '0', '0', 1, 1, '2024-07-16 16:04:48', NULL);
INSERT INTO `{PREFIX}user_address` VALUES (2, 2, '测试后1', '15695212897', '北京市', '北京市', '东城区', '123', 0, '0', '0', 1, 1, '2024-07-16 17:00:08', NULL);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}user_agreement
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}user_agreement`;
CREATE TABLE `{PREFIX}user_agreement` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '协议id',
    `type` tinyint(2) DEFAULT '1' COMMENT '协议类型 1:用户协议 2:隐私协议',
    `content` longtext COLLATE utf8mb4_bin COMMENT '协议内容',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_type` (`type`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='用户协议';

-- ----------------------------
-- Table structure for {PREFIX}user_balance_log
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}user_balance_log`;
CREATE TABLE `{PREFIX}user_balance_log` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `type` tinyint(2) DEFAULT '1' COMMENT '类型 1:购买消耗  2:退款退回 3:后台修改 4:自己充值',
    `user_id` int(11) DEFAULT '0' COMMENT '用户id',
    `balance` decimal(10,2) DEFAULT '0.00' COMMENT '变动余额',
    `order_id` int(11) DEFAULT '0' COMMENT '关联的订单id',
    `order_no` varchar(32) COLLATE utf8mb4_bin DEFAULT '' COMMENT '订单号',
    `remark` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '变动事由',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_user` (`user_id`) USING BTREE,
    KEY `idx_total` (`type`,`balance`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=24 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='用户余额变动记录';

-- ----------------------------
-- Table structure for {PREFIX}user_balance_recharge
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}user_balance_recharge`;
CREATE TABLE `{PREFIX}user_balance_recharge` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `recharge_no` varchar(32) COLLATE utf8mb4_bin DEFAULT '' COMMENT '充值订单号',
    `pay_no` varchar(32) COLLATE utf8mb4_bin DEFAULT NULL COMMENT '支付订单号',
    `user_id` int(11) DEFAULT '0' COMMENT '充值用户',
    `username` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '充值用户名',
    `amount` decimal(10,2) DEFAULT '0.00' COMMENT '充值金额',
    `pay_way` tinyint(2) DEFAULT '1' COMMENT '支付方式 1:微信 2:支付宝',
    `status` tinyint(2) DEFAULT '1' COMMENT '状态 1:待支付 2:支付成功 3:支付失败 4:超时关闭',
    `third_no` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '三方订单号',
    `return_msg` text COLLATE utf8mb4_bin COMMENT '三方返回信息',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_order` (`recharge_no`,`user_id`) USING BTREE,
    KEY `idx_notify` (`pay_no`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='用户余额充值订单';

-- ----------------------------
-- Table structure for {PREFIX}user_collection
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}user_collection`;
CREATE TABLE `{PREFIX}user_collection` (
    `id` int(11) NOT NULL AUTO_INCREMENT,
    `user_id` int(11) DEFAULT '0' COMMENT '用户id',
    `goods_id` int(11) DEFAULT '0' COMMENT '商品id',
    `goods_name` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '商品名称',
    `goods_pic` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '商品图片',
    `price` decimal(10,2) DEFAULT '0.00' COMMENT '商品的价格',
    `create_time` datetime DEFAULT NULL COMMENT '收藏时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_user` (`user_id`,`goods_id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='用户收藏表';

-- ----------------------------
-- Table structure for {PREFIX}user_experience_log
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}user_experience_log`;
CREATE TABLE `{PREFIX}user_experience_log` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `user_id` int(11) DEFAULT '0' COMMENT '用户id',
    `experience` int(11) DEFAULT '0' COMMENT '变动积分',
    `order_id` int(11) DEFAULT '0' COMMENT '关联的订单id',
    `order_code` varchar(32) COLLATE utf8mb4_bin DEFAULT '' COMMENT '订单号',
    `remark` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '变动事由',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_user` (`user_id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='用户经验变动记录';

-- ----------------------------
-- Table structure for {PREFIX}user_group
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}user_group`;
CREATE TABLE `{PREFIX}user_group` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '分组id',
    `name` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '分组名称',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='用户分组表';

-- ----------------------------
-- Records of {PREFIX}user_group
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}user_group` VALUES (1, '老客户', '2023-04-14 22:31:55', NULL);
INSERT INTO `{PREFIX}user_group` VALUES (2, '白领', '2023-04-14 22:32:03', NULL);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}user_integral_log
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}user_integral_log`;
CREATE TABLE `{PREFIX}user_integral_log` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `type` tinyint(2) DEFAULT '1' COMMENT '来源 1:签到获取 2:购物赠送 3:后台增加 4:兑换消耗 5:后台减少 6:抽奖获取 7:抽奖消耗 8:退款扣除 9:购物抵扣',
    `user_id` int(11) DEFAULT '0' COMMENT '用户id',
    `username` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '用户名',
    `integral` int(11) DEFAULT '0' COMMENT '变动积分',
    `order_id` int(11) DEFAULT '0' COMMENT '关联的订单id',
    `order_no` varchar(32) COLLATE utf8mb4_bin DEFAULT '' COMMENT '订单号',
    `remark` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '变动事由',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_user` (`user_id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='用户积分变动记录';

-- ----------------------------
-- Table structure for {PREFIX}user_label
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}user_label`;
CREATE TABLE `{PREFIX}user_label` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '标签id',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户id',
    `name` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '标签名',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='用户标签表';

-- ----------------------------
-- Records of {PREFIX}user_label
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}user_label` VALUES (1, 1, '高价值用户', '2023-04-14 00:00:28', NULL);
INSERT INTO `{PREFIX}user_label` VALUES (2, 1, '新人', '2024-07-25 13:54:48', NULL);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}user_label_relation
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}user_label_relation`;
CREATE TABLE `{PREFIX}user_label_relation` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户id',
    `user_id` int(11) DEFAULT '0' COMMENT '用户id',
    `label_id` int(11) DEFAULT '0' COMMENT '标签id',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_userlabel` (`user_id`,`label_id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='用户和标签关联表';

-- ----------------------------
-- Table structure for {PREFIX}user_level
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}user_level`;
CREATE TABLE `{PREFIX}user_level` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '等级ID',
    `title` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '等级名称',
    `level` int(5) DEFAULT '1' COMMENT '等级值',
    `discount` decimal(5,2) DEFAULT '100.00' COMMENT '享受折扣',
    `experience` int(11) DEFAULT '0' COMMENT '经验值',
    `icon` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '图标',
    `card_bg` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '会员等级背景图',
    `status` tinyint(2) DEFAULT '1' COMMENT '是否显示 1:显示 2:隐藏',
    `remark` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '等级说明',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='用户等级表';

-- ----------------------------
-- Records of {PREFIX}user_level
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}user_level` VALUES (1, 'V1', 1, 99.99, 500, '{DOMAIN}/storage/local/20230414/00ddec748361149036c84352f301fbbb.jpeg', '{DOMAIN}/storage/local/20230414/a68b0bfffa7546a701eeebc512e12bc6.jpeg', 1, '会员1级', '2022-06-26 15:27:31', NULL);
INSERT INTO `{PREFIX}user_level` VALUES (2, 'V2', 2, 99.98, 4000, '{DOMAIN}/storage/local/20230414/381ce9c5bddfb2bab039cc8dd1a6d8cd.jpeg', '{DOMAIN}/storage/local/20230414/a4a26564db0a6e971e7d0ce3dfea063a.jpeg', 1, '销售98折', '2022-09-28 09:44:09', NULL);
INSERT INTO `{PREFIX}user_level` VALUES (3, 'V3', 3, 99.97, 8000, '{DOMAIN}/storage/local/20230414/993bc45e7e502306d586a08f723aefa9.jpeg', '{DOMAIN}/storage/local/20230414/2a4dcc669d6053ce15a6d689e1e09f6b.jpeg', 1, 'V3', '2023-03-15 22:21:04', NULL);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}user_pv
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}user_pv`;
CREATE TABLE `{PREFIX}user_pv` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `ip` varchar(15) COLLATE utf8mb4_bin DEFAULT '' COMMENT '访问ip',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户id',
    `goods_id` int(11) DEFAULT '0' COMMENT '访问的商品id',
    `user_agent` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '用户访问头',
    `user_id` int(11) DEFAULT '0' COMMENT '访问者',
    `user_name` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '访问者名',
    `visitor` tinyint(2) DEFAULT '1' COMMENT '是否是游客 1:是 2:否',
    `count` int(11) DEFAULT '0' COMMENT '访问次数',
    `date` date DEFAULT NULL COMMENT '访问时间',
    `create_time` datetime DEFAULT NULL COMMENT '访问时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_time` (`date`) USING BTREE,
    KEY `idx_census` (`ip`,`goods_id`,`date`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='用户访问表';

-- ----------------------------
-- Table structure for {PREFIX}user_seller_relation
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}user_seller_relation`;
CREATE TABLE `{PREFIX}user_seller_relation` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `seller_id` int(11) DEFAULT '0' COMMENT '关联的商户id',
    `user_id` int(11) DEFAULT '0' COMMENT '关联的用户id',
    `order_id` int(11) DEFAULT '0' COMMENT '首次关联订单',
    `last_buy_time` datetime DEFAULT NULL COMMENT '最近消费时间',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_seller_user` (`seller_id`,`user_id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='用户商户关联表';

-- ----------------------------
-- Records of {PREFIX}user_seller_relation
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}user_seller_relation` VALUES (3, 1, 1, 3, '2024-07-16 16:16:17', '2024-07-16 16:16:17', NULL);
INSERT INTO `{PREFIX}user_seller_relation` VALUES (4, 1, 2, 4, '2024-07-16 17:01:24', '2024-07-16 17:01:24', NULL);
INSERT INTO `{PREFIX}user_seller_relation` VALUES (5, 2, 1, 14, '2024-07-19 23:00:47', '2024-07-19 23:00:47', NULL);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}vip_card
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}vip_card`;
CREATE TABLE `{PREFIX}vip_card` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `title` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '会员名',
    `valid_day` int(11) DEFAULT '0' COMMENT '有效时长',
    `price` decimal(10,2) DEFAULT '0.00' COMMENT '售价',
    `free_postage` tinyint(2) DEFAULT '1' COMMENT '是否包邮 1:包邮 2:不包邮',
    `discount` decimal(10,2) DEFAULT '100.00' COMMENT '折扣',
    `integral` decimal(10,2) DEFAULT '1.00' COMMENT '积分赠送倍数',
    `status` tinyint(2) DEFAULT '1' COMMENT '状态 1:启用  2:禁用',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='超级会员卡';

-- ----------------------------
-- Table structure for {PREFIX}vip_card_user
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}vip_card_user`;
CREATE TABLE `{PREFIX}vip_card_user` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `card_id` int(11) DEFAULT '0' COMMENT '会员卡id',
    `order_id` int(11) DEFAULT '0' COMMENT '关联的下单id',
    `user_id` int(11) DEFAULT '0' COMMENT '所属用户id',
    `username` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '所属用户',
    `free_postage` tinyint(2) DEFAULT '1' COMMENT '是否包邮 1:包邮 2:不包邮',
    `discount` decimal(10,2) DEFAULT '100.00' COMMENT '折扣',
    `integral` decimal(10,2) DEFAULT '100.00' COMMENT '赠送积分倍数',
    `start_time` datetime DEFAULT NULL COMMENT '开始时间',
    `end_time` datetime DEFAULT NULL COMMENT '结束时间',
    `status` tinyint(2) DEFAULT '1' COMMENT '状态 1:生效中  2:已失效',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_user` (`user_id`,`status`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='用户会员卡';

-- ----------------------------
-- Table structure for {PREFIX}vip_goods
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}vip_goods`;
CREATE TABLE `{PREFIX}vip_goods` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `seller_id` int(11) DEFAULT '0' COMMENT '所属商户id',
    `goods_id` int(11) DEFAULT '0' COMMENT '商品id',
    `rule_id` int(11) DEFAULT '0' COMMENT '规格id',
    `sku` varchar(191) COLLATE utf8mb4_bin DEFAULT '' COMMENT 'sku',
    `price` decimal(10,2) DEFAULT NULL COMMENT 'vip价格',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_goods` (`goods_id`,`sku`,`price`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='vip商品价格';

-- ----------------------------
-- Table structure for {PREFIX}vip_order
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}vip_order`;
CREATE TABLE `{PREFIX}vip_order` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `card_id` int(11) DEFAULT '0' COMMENT '会员卡id',
    `order_no` varchar(32) COLLATE utf8mb4_bin DEFAULT '' COMMENT '订单号',
    `price` decimal(10,2) DEFAULT '0.00' COMMENT '订单价格',
    `pay_way` tinyint(2) DEFAULT '1' COMMENT '支付方式 1:微信 2:支付宝 3:余额',
    `third_code` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '三方单号',
    `user_id` int(11) DEFAULT '0' COMMENT '下单人id',
    `username` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '下单人名',
    `status` tinyint(2) DEFAULT NULL COMMENT '状态 1:待支付 2:已支付 3:支付失败',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_order_no` (`order_no`,`status`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='会员购买订单表';

-- ----------------------------
-- Table structure for {PREFIX}vip_save_log
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}vip_save_log`;
CREATE TABLE `{PREFIX}vip_save_log` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `order_id` int(11) DEFAULT '0' COMMENT '关联的订单id',
    `user_id` int(11) DEFAULT '0' COMMENT '用户id',
    `amount` decimal(10,2) DEFAULT '0.00' COMMENT '节省金额',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `save_amount` (`user_id`,`amount`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='vip省钱日志';

-- ----------------------------
-- Table structure for {PREFIX}website_links
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}website_links`;
CREATE TABLE `{PREFIX}website_links` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '友链id',
    `name` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '友链标题',
    `url` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '友链地址',
    `target` tinyint(2) DEFAULT '1' COMMENT '打开方式 1:新页面 2:本页面',
    `status` tinyint(2) DEFAULT '1' COMMENT '状态 1:启用 2:禁用',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='友链管理';

-- ----------------------------
-- Table structure for {PREFIX}website_slider
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}website_slider`;
CREATE TABLE `{PREFIX}website_slider` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '轮播id',
    `name` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '轮播描述',
    `position` tinyint(2) DEFAULT '1' COMMENT '位置 1:小程序  2:pc',
    `type` tinyint(2) DEFAULT '1' COMMENT '链接方式 1:指向商品 2:自定义',
    `target_url` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '链接地址',
    `pic_url` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '图片地址',
    `sort` tinyint(2) DEFAULT '0' COMMENT '排序值',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='pc端幻灯管理';

-- ----------------------------
-- Records of {PREFIX}website_slider
-- ----------------------------
BEGIN;
INSERT INTO `{PREFIX}website_slider` VALUES (1, '家电节', 1, 1, '/pages/product/product?id=1&order_type=1', '{DOMAIN}/storage/home/20240714/fcad0873b762f7079e8400c19b4bf04d.png', 0, '2023-04-14 00:02:14', NULL);
INSERT INTO `{PREFIX}website_slider` VALUES (2, '新款路由器', 2, 1, '/pages/product/product?id=4&order_type=1', '{DOMAIN}/storage/local/20240705/9c003f58d0a41a16f2863bd01d9b19fc.png', 0, '2023-05-06 22:15:53', NULL);
INSERT INTO `{PREFIX}website_slider` VALUES (3, '新款手机', 2, 1, '/pages/product/product?id=1&order_type=1', '{DOMAIN}/storage/local/20240705/515646e704a6b55fb1a8d28855f1cc0b.png', 0, '2023-05-06 22:31:00', NULL);
INSERT INTO `{PREFIX}website_slider` VALUES (4, '化妆品', 1, 1, '/pages/product/product?id=1&order_type=1', '{DOMAIN}/storage/local/20240724/3e6d041d8b6eb848907e968877a34f48.jpeg', 0, '2024-07-24 22:45:41', NULL);
COMMIT;

-- ----------------------------
-- Table structure for {PREFIX}wechat_image_text
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}wechat_image_text`;
CREATE TABLE `{PREFIX}wechat_image_text` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '图文id',
    `title` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '标题',
    `author` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '作者',
    `description` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '描述',
    `pic` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '封面',
    `content` longtext COLLATE utf8mb4_bin COMMENT '内容',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='图文消息表';

-- ----------------------------
-- Table structure for {PREFIX}wechat_reply
-- ----------------------------
DROP TABLE IF EXISTS `{PREFIX}wechat_reply`;
CREATE TABLE `{PREFIX}wechat_reply` (
    `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
    `type` tinyint(2) DEFAULT '1' COMMENT '1:关注回复 2:无效词回复 3:关键字',
    `msg_type` tinyint(2) DEFAULT '1' COMMENT '1:文字消息 2:图片消息 3:图文消息 4:声音消息',
    `key_word` varchar(500) COLLATE utf8mb4_bin DEFAULT '' COMMENT '关键字',
    `media_id` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '媒体id',
    `media_url` varchar(155) COLLATE utf8mb4_bin DEFAULT '' COMMENT '资源路径',
    `image_text_id` int(11) DEFAULT '0' COMMENT '图文消息id',
    `content` varchar(255) COLLATE utf8mb4_bin DEFAULT '' COMMENT '消息内容',
    `create_time` datetime DEFAULT NULL COMMENT '创建时间',
    `update_time` datetime DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`) USING BTREE,
    KEY `idx_type` (`type`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin ROW_FORMAT=DYNAMIC COMMENT='微信消息回复';

SET FOREIGN_KEY_CHECKS = 1;
