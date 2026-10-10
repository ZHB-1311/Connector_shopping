#!/bin/bash
# 彻底清理所有下载相关进程，然后重启「立创->华秋」顺序任务链
set -u
OUT=/www/wwwroot/backups/goods_img_upgrade_20261010
STORE=/www/wwwroot/new.dzyjzj.com/public/storage/product
pkill -f "run_all\.sh" 2>/dev/null
pkill -f "run_hq\.sh" 2>/dev/null
pkill -f "dl_lcsc\.sh" 2>/dev/null
pkill -f "run_lcsc\.sh" 2>/dev/null
pkill -x xargs 2>/dev/null
pkill -x curl 2>/dev/null
sleep 3
echo "残留: curl=$(pgrep -x curl | wc -l) xargs=$(pgrep -x xargs | wc -l) dl=$(pgrep -f 'dl_lcsc\.sh' | wc -l)"
find "$STORE" -maxdepth 2 -name '.img1.tmp.*' -delete 2>/dev/null
touch /tmp/imgup/log.txt
nohup nice -n 19 ionice -c3 bash /tmp/run_all.sh > /tmp/imgup/run_all.out 2>&1 &
sleep 25
echo "--- progress"; tail -3 "$OUT/progress.txt"
echo "--- curl 数"; pgrep -x curl | wc -l
echo "--- run_all"; pgrep -af 'run_all\.sh' | head -1
