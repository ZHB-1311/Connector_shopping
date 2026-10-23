-- 回滚 2026-10-23 的「还原 rsku + PS=2/3 写入 rsku_hidden」操作
-- 注意：回滚到的是本次操作前的状态，该状态下 PS=2/3 的 rsku 已被整体覆盖成 |C259786|
UPDATE sp_goods t
JOIN sp_goods_rsku_hidden_bak_20261023_084841 b ON b.id = t.id
SET t.rsku = COALESCE(b.rsku, ''),
    t.rsku_hidden = COALESCE(b.rsku_hidden, '');
