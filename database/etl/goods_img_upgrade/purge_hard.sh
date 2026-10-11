#!/bin/bash
# 物理删除：无PDF商品(1,982) + 清理其关联行
set -u
OUT=/www/wwwroot/backups/nopdf_purge_20261011
mkdir -p "$OUT"

echo "=== 0) 建立待删 id 辅助表"
python3 - <<'PY'
import io
ids=[l.strip() for l in io.open('/tmp/purge_ids.txt',encoding='utf-8') if l.strip()]
sql=("DROP TABLE IF EXISTS nshop_tp8_v2._purge_ids;\n"
     "CREATE TABLE nshop_tp8_v2._purge_ids (id BIGINT PRIMARY KEY);\n"
     "INSERT INTO nshop_tp8_v2._purge_ids VALUES %s;\n" % ','.join('(%s)'%i for i in ids))
io.open('/tmp/step0.sql','w',encoding='utf-8',newline='\n').write(sql)
print('待处理 id 数:', len(ids))
PY
docker exec -i mysql8-new mysql -uroot -phuayu2024 --default-character-set=utf8mb4 nshop_tp8_v2 < /tmp/step0.sql 2>/dev/null

echo "=== 1) 备份关联行"
for t in sp_goods_rule_selected sp_user_pv sp_census_goods_detail; do
  docker exec mysql8-new mysqldump -uroot -phuayu2024 --default-character-set=utf8mb4 \
    --no-create-info --skip-add-locks --skip-disable-keys \
    nshop_tp8_v2 "$t" --where="goods_id IN (SELECT id FROM nshop_tp8_v2._purge_ids)" 2>/dev/null \
    | gzip > "$OUT/${t}_refs.sql.gz"
  echo "  $t -> $(stat -c %s "$OUT/${t}_refs.sql.gz") bytes"
done

echo "=== 2) 备份 sp_goods 待删行（当前态）"
docker exec mysql8-new mysqldump -uroot -phuayu2024 --default-character-set=utf8mb4 \
  --no-create-info --skip-add-locks --skip-disable-keys nshop_tp8_v2 sp_goods \
  --where="id IN (SELECT id FROM nshop_tp8_v2._purge_ids)" 2>/dev/null | gzip > "$OUT/sp_goods_purge_rows_before_delete.sql.gz"
echo "  -> $(stat -c %s "$OUT/sp_goods_purge_rows_before_delete.sql.gz") bytes"

echo "=== 3) 执行物理删除"
cat > /tmp/hard.sql <<'SQL'
START TRANSACTION;
DELETE FROM sp_goods_rule_selected WHERE goods_id IN (SELECT id FROM nshop_tp8_v2._purge_ids);
SELECT ROW_COUNT() AS 删规格行;
DELETE FROM sp_user_pv            WHERE goods_id IN (SELECT id FROM nshop_tp8_v2._purge_ids);
DELETE FROM sp_census_goods_detail WHERE goods_id IN (SELECT id FROM nshop_tp8_v2._purge_ids);
DELETE FROM sp_goods              WHERE id       IN (SELECT id FROM nshop_tp8_v2._purge_ids);
SELECT ROW_COUNT() AS 删商品行;
COMMIT;
DROP TABLE nshop_tp8_v2._purge_ids;
SQL
docker exec -i mysql8-new mysql -uroot -phuayu2024 --default-character-set=utf8mb4 nshop_tp8_v2 < /tmp/hard.sql 2>/dev/null

echo "=== 4) 删除后核对"
docker exec mysql8-new mysql -uroot -phuayu2024 --default-character-set=utf8mb4 -N nshop_tp8_v2 -e "
SELECT CONCAT('商品总数: ', COUNT(*)) FROM sp_goods;
SELECT CONCAT('在售(is_del=2): ', COUNT(*)) FROM sp_goods WHERE is_del=2;
SELECT CONCAT('回收站(is_del=1): ', COUNT(*)) FROM sp_goods WHERE is_del=1;
SELECT CONCAT('辅助表是否已删: ', COUNT(*)) FROM information_schema.TABLES WHERE TABLE_SCHEMA='nshop_tp8_v2' AND TABLE_NAME='_purge_ids';
" 2>/dev/null
