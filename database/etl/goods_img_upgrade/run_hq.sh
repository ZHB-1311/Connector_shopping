#!/bin/bash
# 等立创升级跑完后，自动接着跑华秋（同一限速策略）
set -u
OUT=/www/wwwroot/backups/goods_img_upgrade_20261010
mkdir -p "$OUT" /tmp/imgup
while pgrep -f run_lcsc.sh >/dev/null 2>&1; do sleep 60; done
echo "LCSC FINISHED $(date +%F_%T) -> start HQ(3436)" >> "$OUT/progress.txt"
bash /tmp/dl_lcsc.sh /tmp/hq_plan.tsv 1 3436
echo "HQ DONE $(date +%F_%T)" >> "$OUT/progress.txt"
