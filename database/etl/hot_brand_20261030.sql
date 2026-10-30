-- 热销品牌（独立于商品品牌 sp_goods_brands）
-- 数据来源：C:\Users\Administrator\Desktop\excel\热销品牌\{digikey_suppliers,华秋品牌}.xlsx
-- 导入：database/etl/hot_brand_import.php dry|run（全量重建，幂等）
-- 页面：/store/type（frontend/web/pages/store/type.vue），品牌点击直达 link 外链
CREATE TABLE IF NOT EXISTS `sp_hot_brand` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'id',
  `name` varchar(155) NOT NULL DEFAULT '' COMMENT '公司名（品牌名）',
  `code` char(1) NOT NULL DEFAULT '#' COMMENT '首字母 A-Z；数字/中文为 #',
  `summary` text COMMENT '公司简介',
  `link` varchar(512) NOT NULL DEFAULT '' COMMENT '公司链接（外链，点击直达）',
  `logo` varchar(512) NOT NULL DEFAULT '' COMMENT '品牌 logo（/storage/hot_brands_logo/xxx，URL 编码）',
  `source` tinyint NOT NULL DEFAULT 1 COMMENT '来源 1=DigiKey 2=华秋 3=e络盟 4=贸泽 5=立创',
  `sort` int NOT NULL DEFAULT 0 COMMENT '排序，值越大越靠前（热门推荐取前 12）',
  `status` tinyint NOT NULL DEFAULT 1 COMMENT '1 显示 2 隐藏',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_name` (`name`),
  KEY `idx_code` (`code`),
  KEY `idx_sort` (`sort`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='热销品牌（独立于商品品牌）';
