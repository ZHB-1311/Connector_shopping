-- +----------------------------------------------------------------------
-- | sp_decoration 加列 brand_type（2026-11-21）
-- | 用途：Logo墙管理「热门品牌/合作品牌」页签（position=3）给每条数据打类型，
-- |       后台可按类型筛选/编辑；本次只改后台，前台 /partner 行为不变。
-- | 取值：1=热门品牌 2=合作品牌；旧数据默认 1（热门品牌），前台展示不变。
-- | 回滚：ALTER TABLE `sp_decoration` DROP COLUMN `brand_type`;
-- | 备份：scripts/backup_db.sh sp_decoration（执行前已跑，见
-- |       /www/wwwroot/backups/new.dzyjzj.com/database/tables_*.sql.gz）
-- | 幂等：重复执行会报 Duplicate column，属预期，说明列已存在可跳过。
-- +----------------------------------------------------------------------

ALTER TABLE `sp_decoration`
  ADD COLUMN `brand_type` TINYINT UNSIGNED NOT NULL DEFAULT 1
  COMMENT '仅position=3用:1热门品牌 2合作品牌' AFTER `sub_position`;

-- 验证：应输出一行 `1 | 全部条数`
SELECT brand_type, COUNT(*) AS cnt FROM `sp_decoration` GROUP BY brand_type;
