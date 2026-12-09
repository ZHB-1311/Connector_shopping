-- +----------------------------------------------------------------------
-- | 用户日志 → 后台独立信息单（type=5）
-- | 1) sp_cart.type=5 作为后台信息单，与前台 type=1/2/3/4 隔离
-- | 2) sp_userlog_info_sheet 存「生成信息单」弹窗的表单数据（可保存）
-- | 前置：先跑 ① dry-run 确认表不存在、sp_cart 无 type=5 记录
-- | 备份：bash scripts/backup_db.sh sp_cart（整库更安全：bash scripts/backup_db.sh）
-- | 回滚：见文件末尾 DROP TABLE（执行前先确认表内无运营保存的数据）
-- +----------------------------------------------------------------------

SET NAMES utf8mb4;

-- ① dry-run：确认新表不存在；确认 sp_cart 当前没有 type=5 记录
SHOW TABLES LIKE 'sp_userlog_info_sheet';
SELECT COUNT(*) AS type5_rows_before FROM sp_cart WHERE type = 5;

START TRANSACTION;

-- ② 建表：一张表单一条记录，按 user_id + 操作人隔离
CREATE TABLE IF NOT EXISTS `sp_userlog_info_sheet` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键',
  `user_id` int NOT NULL DEFAULT '0' COMMENT '关联的前台用户ID',
  `admin_id` int NOT NULL DEFAULT '0' COMMENT '保存表单的后台操作人ID',
  `name` varchar(155) NOT NULL DEFAULT '' COMMENT '公司名称',
  `username` varchar(100) NOT NULL DEFAULT '' COMMENT '联系人',
  `tel` varchar(100) NOT NULL DEFAULT '' COMMENT '联系电话',
  `fax` varchar(100) NOT NULL DEFAULT '' COMMENT '传真电话',
  `address` varchar(500) NOT NULL DEFAULT '' COMMENT '联系地址',
  `po` varchar(255) NOT NULL DEFAULT '' COMMENT '网络联系方式',
  `address1` varchar(500) NOT NULL DEFAULT '' COMMENT '交货地址',
  `address2` varchar(500) NOT NULL DEFAULT '' COMMENT '付款地址',
  `ctype` tinyint NOT NULL DEFAULT '1' COMMENT '模板：1模板一 2模板二',
  `create_time` datetime DEFAULT NULL,
  `update_time` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户日志-后台信息单表单';

-- ③ 校验：应返回 1 行
SHOW TABLES LIKE 'sp_userlog_info_sheet';
COMMIT;

-- 回滚（先确认表内无运营保存的数据，再执行）：
-- DROP TABLE IF EXISTS `sp_userlog_info_sheet`;
-- 注：sp_cart 的 type=5 记录如需清理，按 id 精确 DELETE（先 SELECT 核对）；前台 type=1/2/3/4 不受影响。
