#!/bin/bash
# 华秋「按尺寸择优」下载器：只有当华秋新图明显大于现有图时才替换。
# 用法: bash dl_hq_api.sh <plan.tsv> <start> <end>
#   plan.tsv 每行: <目录><TAB><图片URL>
# 注意: 与 dl.sh 不同——这里不能按“文件大小>=60KB就跳过”，必须比对像素尺寸择优。
set -u
PLAN="${1:?plan}"
START="${2:-1}"
END="${3:-999999999}"
ROOT=/www/wwwroot/new.dzyjzj.com/public/storage/product
LOG=/tmp/imgup/hq_api_log.txt
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
REF='https://www.hqchip.com/'
mkdir -p /tmp/imgup "$ROOT"

export ROOT UA REF LOG
sed -n "${START},${END}p" "$PLAN" | xargs -d '\n' -P 2 -I {} bash -c '
  IFS=$'"'"'\t'"'"' read -r dir url <<< "$1"
  [ -z "$dir" ] && exit 0
  [ -z "$url" ] && exit 0
  # file.huaqiu.com 会 403，换成同 CDN 可用镜像 file1.huaqiu.com
  case "$url" in *file.huaqiu.com*) url="${url/file.huaqiu.com/file1.huaqiu.com}" ;; esac
  D="$ROOT/$dir"
  F="$D/img_1.jpg"
  mkdir -p "$D" 2>/dev/null
  T="$D/.img1.hq.$$"
  if ! nice -n 19 ionice -c3 curl -fsSL -A "$UA" -e "$REF" \
        --limit-rate 300k --max-time 90 --retry 2 --retry-delay 2 -o "$T" "$url"; then
    rm -f "$T"; echo "FAIL	$dir	$url" >> "$LOG"; exit 1
  fi
  newmax=$(php -r "\$s=@getimagesize(\$argv[1]); echo \$s?max(\$s[0],\$s[1]):0;" "$T" 2>/dev/null)
  curmax=$(php -r "\$s=@getimagesize(\$argv[1]); echo \$s?max(\$s[0],\$s[1]):0;" "$F" 2>/dev/null)
  newmax=${newmax:-0}; curmax=${curmax:-0}
  sz=$(stat -c %s "$T" 2>/dev/null || echo 0)
  if [ "$newmax" -ge 400 ] && [ "$newmax" -gt "$curmax" ] && [ "$sz" -ge 8000 ]; then
    mv -f "$T" "$F"; chown www:www "$F" 2>/dev/null
    echo "OK	$dir	${curmax}px->${newmax}px	$sz" >> "$LOG"
    exit 0
  fi
  rm -f "$T"
  echo "SKIP	$dir	cur=${curmax}px new=${newmax}px" >> "$LOG"
  exit 0
' _ {}
echo "RANGE $START-$END DONE"
