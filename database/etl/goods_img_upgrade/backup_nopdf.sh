#!/bin/bash
# 备份「无PDF商品」的数据库行与磁盘目录（删除前的强制备份）
set -u
OUT=/www/wwwroot/backups/nopdf_purge_20261011
STORE=/www/wwwroot/new.dzyjzj.com/public/storage/product
mkdir -p "$OUT"

echo "=== 1) 数据库备份（这批行）"
docker exec mysql8-new mysqldump -uroot -phuayu2024 --default-character-set=utf8mb4 \
  --no-create-info --skip-add-locks --skip-disable-keys \
  nshop_tp8_v2 sp_goods \
  --where="(ppdf IS NULL OR ppdf='') AND (epdf IS NULL OR epdf='')" 2>/dev/null | gzip > "$OUT/sp_goods_nopdf_rows.sql.gz"
ls -la "$OUT/sp_goods_nopdf_rows.sql.gz"

echo "=== 2) 磁盘目录备份（tar）"
cut -f2 /tmp/nopdf_target.tsv | grep -v '^$' | sort -u > "$OUT/dirs.txt"
wc -l "$OUT/dirs.txt"
tar -czf "$OUT/dirs.tar.gz" -C "$STORE" -T "$OUT/dirs.txt" 2>/dev/null
ls -la "$OUT/dirs.tar.gz"

echo "=== 3) 回滚说明"
cat > "$OUT/README.txt" <<'EOF'
无PDF商品清理 —— 备份与回滚
- sp_goods_nopdf_rows.sql.gz : 被删除商品行的 INSERT（回滚：zcat ... | mysql）
- dirs.txt                   : 被删目录名清单
- dirs.tar.gz                : 这些目录的完整备份（回滚：tar -xzf dirs.tar.gz -C storage/product）
- 回滚 SQL 生成：见同目录 rollback_note.txt
EOF
echo "备份完成: $OUT"
