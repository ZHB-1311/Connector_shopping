-- 20261009 sp_seller.product_source 第二轮：把按名称模糊命中的商户也置 1
-- 库: nshop_tp8_v2（服务器 docker 容器 mysql8-new:3307）
-- 来源: 桌面 Excel 中与 sp_seller.code 精确匹配失败的 51 个值，
--       对其在 name/code/contacts/name1/address 等字段做 LIKE 模糊匹配，
--       24 个值命中候选商户；其中 id=367 已在第一轮精确命中，本次新增 25 行。
-- 回滚: 见 20261009_seller_product_source_rollback.sql（整列 DROP）
--       或按 id 精确回滚: UPDATE sp_seller SET product_source=NULL WHERE id IN (...);

UPDATE sp_seller SET product_source = 1
WHERE id IN (
  93,142,233,251,255,289,304,319,327,427,464,467,468,469,473,474,480,483,484,490,492,1578,1611,2006,2038
);
