#!/bin/bash
# 立创 → 华秋 顺序执行（单进程，无需跨进程等待）
# 可中断/可重跑：dl.sh 内已做「已是原图则跳过」。
set -u
OUT=/www/wwwroot/backups/goods_img_upgrade_20261010
BATCH=4000
mkdir -p "$OUT" /tmp/imgup

run_plan() {  # $1=名字 $2=plan文件
  local name="$1" plan="$2" total i j
  total=$(wc -l < "$plan")
  echo "START $name $(date +%F_%T) total=$total" >> "$OUT/progress.txt"
  i=1
  while [ "$i" -le "$total" ]; do
    j=$((i + BATCH - 1))
    echo "  $name batch $i-$j $(date +%F_%T)" >> "$OUT/progress.txt"
    bash /tmp/dl_lcsc.sh "$plan" "$i" "$j"
    i=$((j + 1))
  done
  echo "DONE $name $(date +%F_%T)" >> "$OUT/progress.txt"
}

run_plan lcsc /tmp/lcsc_plan.tsv
run_plan hq   /tmp/hq_plan.tsv
echo "ALL DONE $(date +%F_%T)" >> "$OUT/progress.txt"
