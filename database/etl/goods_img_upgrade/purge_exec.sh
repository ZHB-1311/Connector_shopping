#!/bin/bash
# 执行清理：软删除商品(is_del=1) + 删除磁盘目录
set -u
OUT=/www/wwwroot/backups/nopdf_purge_20261011
STORE=/www/wwwroot/new.dzyjzj.com/public/storage/product

echo "=== 删除前统计"
docker exec mysql8-new mysql -uroot -phuayu2024 --default-character-set=utf8mb4 -N nshop_tp8_v2 \
  -e "SELECT CONCAT('is_del=1 行数: ', COUNT(*)) FROM sp_goods WHERE is_del=1;" 2>/dev/null

echo "=== 生成 UPDATE ... SET is_del=1"
python3 - <<'PY'
import io
ids = [l.strip() for l in io.open('/tmp/purge_ids.txt', encoding='utf-8') if l.strip()]
sql = ("START TRANSACTION;\n"
       "UPDATE nshop_tp8_v2.sp_goods SET is_del=1, update_time=NOW() WHERE id IN ("
       + ','.join(ids) + ");\n"
       "SELECT ROW_COUNT() AS 影响行数;\nCOMMIT;\n")
io.open('/tmp/purge.sql', 'w', encoding='utf-8', newline='\n').write(sql)
print('待软删 id 数:', len(ids))
PY
docker exec -i mysql8-new mysql -uroot -phuayu2024 --default-character-set=utf8mb4 nshop_tp8_v2 < /tmp/purge.sql 2>/dev/null

echo "=== 删除磁盘目录"
python3 - <<'PY'
import io, os, shutil, collections
STORE = '/www/wwwroot/new.dzyjzj.com/public/storage/product'
dirs = [l.rstrip('\n') for l in io.open('/tmp/purge_dirs.txt', encoding='utf-8') if l.strip()]
st = collections.Counter()
for d in dirs:
    p = os.path.join(STORE, d)
    try:
        if os.path.isdir(p):
            shutil.rmtree(p)
            st['deleted'] += 1
        else:
            st['not_found'] += 1
    except Exception as e:
        st['error'] += 1
print('删除目录结果:', dict(st))
PY

echo "=== 删除后统计"
docker exec mysql8-new mysql -uroot -phuayu2024 --default-character-set=utf8mb4 -N nshop_tp8_v2 \
  -e "SELECT CONCAT('is_del=1 行数: ', COUNT(*)) FROM sp_goods WHERE is_del=1;" 2>/dev/null
df -h /www | tail -1
