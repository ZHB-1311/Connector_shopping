SELECT id,sku,rsku,Product_Source,ppdf,SUBSTRING(name,1,40) AS nm
FROM sp_goods
WHERE name LIKE '%弯插%' OR sku LIKE '%弯插%' OR sku LIKE '%不带LED%' OR name LIKE '%不带LED%'
LIMIT 40;
SELECT '=== src3 no-pdf with CJK/nonascii sku ===' AS sep;
SELECT id,sku,rsku,LENGTH(sku) AS l
FROM sp_goods
WHERE Product_Source=3 AND (ppdf='' OR ppdf IS NULL) AND sku REGEXP '[^ -~]';
