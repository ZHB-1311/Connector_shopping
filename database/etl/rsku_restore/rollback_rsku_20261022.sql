-- 回滚 2026-10-22 的 sp_goods.rsku 补回操作
-- 备份表 sp_goods_rsku_bak_20261022_173210 记录了被补回行的原值（均为空）
UPDATE sp_goods t
JOIN sp_goods_rsku_bak_20261022_173210 b ON b.id = t.id
SET t.rsku = COALESCE(b.rsku, '');
