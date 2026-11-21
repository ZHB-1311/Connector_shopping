-- +----------------------------------------------------------------------
-- | 合作伙伴数据搬迁回滚脚本（2026-11-21，配套 decoration_partner_migrate_20261121.sql）
-- | 迁移前 sp_decoration MAX(id)=498，本次插入的行 id 全部 > 498，
-- | 只删本次搬进来的 position=3 且 brand_type=2 的行，不碰任何原有数据。
-- | 执行前先核对：SELECT COUNT(*) 应为 18；执行后应为 0。
-- +----------------------------------------------------------------------

-- 执行前核对（应 18）
SELECT COUNT(*) AS before_delete FROM sp_decoration
WHERE position = 3 AND brand_type = 2 AND id > 498;

DELETE FROM sp_decoration
WHERE position = 3 AND brand_type = 2 AND id > 498;

-- 执行后核对（应 0）
SELECT COUNT(*) AS after_delete FROM sp_decoration
WHERE position = 3 AND brand_type = 2 AND id > 498;
