-- 缺失二级分类按父级分组，看父级模板有多大（项数/值数）
SELECT c.pid AS parent_id, p.name AS parent_name, COUNT(*) AS missing_child_cnt,
       MAX(pt.id) AS parent_tpl_id,
       (SELECT COUNT(*) FROM sp_goods_rule_item i WHERE i.rule_tpl_id = MAX(pt.id)) AS parent_item_cnt,
       (SELECT COUNT(*) FROM sp_goods_rule_option o JOIN sp_goods_rule_item i2 ON o.rule_item_id = i2.id WHERE i2.rule_tpl_id = MAX(pt.id)) AS parent_option_cnt
FROM sp_goods_cate c
JOIN sp_goods_cate p ON p.id = c.pid
LEFT JOIN sp_goods_rule_tpl pt ON pt.cid = c.pid
WHERE c.status = 1 AND c.pid <> 0
  AND NOT EXISTS (SELECT 1 FROM sp_goods_rule_tpl t WHERE t.cid = c.id)
GROUP BY c.pid, p.name
ORDER BY missing_child_cnt DESC;

-- 已存在模板的二级分类，它们的模板规模（作为「正常二级模板」参照）
SELECT t.id AS tpl_id, t.cid, t.name,
       (SELECT COUNT(*) FROM sp_goods_rule_item i WHERE i.rule_tpl_id = t.id) AS item_cnt,
       (SELECT COUNT(*) FROM sp_goods_rule_option o JOIN sp_goods_rule_item i2 ON o.rule_item_id = i2.id WHERE i2.rule_tpl_id = t.id) AS option_cnt
FROM sp_goods_rule_tpl t
JOIN sp_goods_cate c ON c.id = t.cid AND c.pid <> 0
ORDER BY item_cnt ASC LIMIT 12;
