#!/bin/bash
# 立创商品图片升级：把 CDN 缩略图(breviary)换成原图(source)。
# 用法: bash dl_lcsc.sh <plan.tsv> <start_line> <end_line>
#   plan.tsv 每行: <目录名><TAB><原图URL>
# 特点: 4 并发、每连接限速 400k、nice 19 + ionice idle(最低优先级)、
#       先写临时文件再 mv 原子替换(不会出现半截图)、单文件失败不影响其它、可重复执行。
set -u
PLAN="${1:?plan}"
START="${2:-1}"
END="${3:-999999999}"
ROOT=/www/wwwroot/new.dzyjzj.com/public/storage/product
LOG=/tmp/imgup/log.txt
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
REF='https://item.szlcsc.com/'
mkdir -p /tmp/imgup "$ROOT"

export ROOT UA REF LOG
sed -n "${START},${END}p" "$PLAN" | xargs -d '\n' -P 4 -I {} bash -c '
  IFS=$'"'"'\t'"'"' read -r dir url <<< "$1"
  [ -z "$dir" ] && exit 0
  [ -z "$url" ] && exit 0
  D="$ROOT/$dir"
  F="$D/img_1.jpg"
  # 已是原图则跳过（缩略图 ~5-20KB，原图普遍 >60KB），便于中断后续跑
  cur=$(stat -c %s "$F" 2>/dev/null || echo 0)
  [ "$cur" -ge 60000 ] && exit 0
  # 按图源选择 Referer
  ref="$REF"
  case "$url" in *huaqiu*) ref="https://item.hqchip.com/" ;; esac
  mkdir -p "$D" 2>/dev/null
  T="$D/.img1.tmp.$$"
  if nice -n 19 ionice -c3 curl -fsSL -A "$UA" -e "$ref" \
        --limit-rate 400k --max-time 120 --retry 2 --retry-delay 2 \
        -o "$T" "$url"; then
    sz=$(stat -c %s "$T" 2>/dev/null || echo 0)
    magic=$(head -c 3 "$T" 2>/dev/null | od -An -tx1 | tr -d " \n")
    if [ "$sz" -ge 8000 ] && { [ "$magic" = "ffd8ff" ] || [ "$magic" = "89504e" ]; }; then
      mv -f "$T" "$F"
      chown www:www "$F" 2>/dev/null
      if [ "$sz" -lt 30000 ]; then
        echo "SMALL	$sz	$dir" >> "$LOG"
      fi
      exit 0
    fi
    rm -f "$T"
    echo "BADFILE	$sz	$dir	$url" >> "$LOG"
    exit 1
  fi
  rm -f "$T"
  echo "FAIL	$dir	$url" >> "$LOG"
  exit 1
' _ {}
echo "RANGE $START-$END DONE"
