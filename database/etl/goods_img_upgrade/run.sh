#!/bin/bash
# 立创商品图片升级 - 分批串行执行器（每批内部 4 并发）
# 可中断/可重跑：分批推进，重复执行同一批只是幂等覆盖。
set -u
PLAN=/tmp/lcsc_plan.tsv
OUT=/www/wwwroot/backups/goods_img_upgrade_20261010
BATCH=4000
mkdir -p "$OUT" /tmp/imgup
TOTAL=$(wc -l < "$PLAN")
i=1
echo "START $(date +%F_%T) total=$TOTAL" >> "$OUT/progress.txt"
while [ "$i" -le "$TOTAL" ]; do
  j=$((i + BATCH - 1))
  echo "batch $i-$j $(date +%F_%T)" >> "$OUT/progress.txt"
  bash /tmp/dl_lcsc.sh "$PLAN" "$i" "$j"
  i=$((j + 1))
done
echo "ALL DONE $(date +%F_%T)" >> "$OUT/progress.txt"
