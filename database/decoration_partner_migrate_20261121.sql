-- +----------------------------------------------------------------------
-- | 合作伙伴数据搬迁（2026-11-21）
-- | 把 sp_partner(type=2, status=1) 的 18 条「合作伙伴」搬进 sp_decoration：
-- |   position=3, brand_type=2, 名称/logo/链接/排序原样带过来
-- | 迁移前基线：sp_decoration MAX(id)=498；pos3 现有 46 条全是 brand_type=1
-- | 回滚：DELETE FROM sp_decoration WHERE position=3 AND brand_type=2 AND id > 498;
-- |       （见 decoration_partner_migrate_20261121_rollback.sql）
-- | 备份：/www/wwwroot/backups/new.dzyjzj.com/database/tables_20261121_145609.sql.gz
-- | 幂等：NOT EXISTS 按 name+pic_url 去重，重复执行不会重复插
-- +----------------------------------------------------------------------

-- dry-run：应输出 18
SELECT COUNT(*) AS will_insert FROM sp_partner p
WHERE p.type = 2 AND p.status = 1
  AND NOT EXISTS (
    SELECT 1 FROM sp_decoration d
    WHERE d.position = 3 AND d.brand_type = 2
      AND d.name = IFNULL(p.name, '') AND d.pic_url = IFNULL(p.pic, '')
  );

START TRANSACTION;

INSERT INTO sp_decoration
  (position, sub_position, name, pic_url, target_url, sort, status, brand_type, create_time, update_time)
SELECT
  3, 2, IFNULL(p.name, ''), IFNULL(p.pic, ''), IFNULL(p.url, ''), p.sort, p.status, 2,
  UNIX_TIMESTAMP(), UNIX_TIMESTAMP()
FROM sp_partner p
WHERE p.type = 2 AND p.status = 1
  AND NOT EXISTS (
    SELECT 1 FROM sp_decoration d
    WHERE d.position = 3 AND d.brand_type = 2
      AND d.name = IFNULL(p.name, '') AND d.pic_url = IFNULL(p.pic, '')
  );

-- 校验：inserted 应为 18；分组应为 1→46、2→18
SELECT COUNT(*) AS inserted FROM sp_decoration WHERE position = 3 AND brand_type = 2;
SELECT brand_type, COUNT(*) AS cnt FROM sp_decoration WHERE position = 3 GROUP BY brand_type;

COMMIT;
