#!/bin/bash
# 用 ghostscript 补做 PDF 水印（root 定时任务）
#
# 背景：new.dzyjzj.com 的 php-fpm 禁用了 exec 等进程函数、open_basedir 也不含 /usr/bin，
# PHP 无法调用 ghostscript；而免费版 FPDI 读不了约 1/3 的存量 PDF（压缩交叉引用表/加密/xref
# 损坏）。运行时策略是「FPDI 失败 → 把原文件复制进 watermark_image_cache（等于打上"待补"标记）」
# 让用户先拿到文件；本脚本再把缓存里这些「与原文件逐字节相同」的 PDF 用 gs 重新合成水印版并覆盖。
#
# 幂等：gs 结果与源文件必然不同，覆盖后下次运行自动跳过。
# 手工执行：bash watermark_pdf_gs.sh [每次最大处理数，默认 40]
set -u

ROOT=/www/wwwroot/new.dzyjzj.com
STORAGE="$ROOT/public/storage"
CACHE="$STORAGE/watermark_image_cache"
GS=/usr/bin/gs
LOCK=/tmp/watermark_pdf_gs.lock
LOG="$ROOT/runtime/watermark_pdf_gs.log"
MAX="${1:-40}"

# 每页左下起 45° 灰色文字水印（与 FPDI/后台风格一致）
# 每页 45° 平铺多行灰色水印（与 FPDI 分支同款参数：28pt / 行距 130）
PS='<< /BeginPage { gsave 0.8 setgray /Helvetica-Bold findfont 28 scalefont setfont 45 rotate -1100 130 1100 { /yy exch def -1100 yy moveto (WWW.DZYJZJ.COM  WWW.DZYJZJ.COM  WWW.DZYJZJ.COM  WWW.DZYJZJ.COM  WWW.DZYJZJ.COM  WWW.DZYJZJ.COM  WWW.DZYJZJ.COM  WWW.DZYJZJ.COM  WWW.DZYJZJ.COM  WWW.DZYJZJ.COM  WWW.DZYJZJ.COM  WWW.DZYJZJ.COM) show } for grestore } bind >> setpagedevice'

[ -x "$GS" ] || exit 0
[ -d "$CACHE" ] || exit 0
mkdir -p "$ROOT/runtime"

# 防重叠
exec 9>"$LOCK"
flock -n 9 || exit 0

log() { echo "[$(date '+%F %T')] $*" >> "$LOG"; }

# gs_watermark：把 <源 PDF> 打成水印版写到 <输出>，失败时自动「先修复再打水印」
# 为什么需要两遍：部分 PDF 自身 q/Q 不平衡（gs 警告 "unbalanced q/Q operators"），
# 直接注入 BeginPage 水印会崩在 /invalidaccess in --.beginpage--；
# 先用同一套 pdfwrite 无损重写一遍把 q/Q 配平，第二遍就能正常打水印（实测 PJ-307C 两遍法 OK）
gs_watermark() {
    local src="$1" out="$2"
    timeout 180 "$GS" -q -dNOPAUSE -dBATCH -dSAFER -dAutoRotatePages=/None \
        -sDEVICE=pdfwrite -sOutputFile="$out" -c "$PS" -f "$src" >>"$LOG" 2>&1 && return 0
    # 第一遍失败 → 修复重建到临时文件，再对修复后的文件打水印
    local fix="$out.fix.$$.pdf"
    timeout 180 "$GS" -q -dNOPAUSE -dBATCH -dSAFER -sDEVICE=pdfwrite -sOutputFile="$fix" -f "$src" >>"$LOG" 2>&1
    if [ -s "$fix" ]; then
        timeout 180 "$GS" -q -dNOPAUSE -dBATCH -dSAFER -dAutoRotatePages=/None \
            -sDEVICE=pdfwrite -sOutputFile="$out" -c "$PS" -f "$fix" >>"$LOG" 2>&1 && { rm -f "$fix"; return 0; }
    fi
    rm -f "$fix"
    return 1
}

candidates=0; updated=0; failed=0
while IFS= read -r -d '' cache; do
    [ "$updated" -ge "$MAX" ] && break
    rel="${cache#$CACHE/}"
    src="$STORAGE/$rel"
    if [ ! -f "$src" ]; then
        # 缓存 PDF 名为 <name>_watermark.pdf（与源目录里的原 PDF 区分），反推原图：
        # product/303254/datasheet_watermark.pdf -> product/303254/datasheet.pdf
        case "$rel" in
            */*) d="${rel%/*}"; b="${rel##*/}" ;;
            *)   d="";          b="$rel" ;;
        esac
        stem="${b%.*}"
        ext="${b##*.}"
        case "$stem" in
            *_watermark)
                cand="${stem%_watermark}.$ext"
                if [ -n "$d" ]; then cand="$d/$cand"; fi
                if [ -f "$STORAGE/$cand" ]; then src="$STORAGE/$cand"; fi
                ;;
        esac
    fi
    [ -f "$src" ] || continue
    # 只处理「缓存与原文件完全相同」的（= FPDI 失败后的回退副本）
    cmp -s "$src" "$cache" || continue
    candidates=$((candidates + 1))

    tmp="$cache.gs.$$.pdf"
    if gs_watermark "$src" "$tmp"; then
        if [ -s "$tmp" ]; then
            mv -f "$tmp" "$cache"
            chown www:www "$cache" 2>/dev/null
            updated=$((updated + 1))
        else
            rm -f "$tmp"; failed=$((failed + 1)); log "gs 产出为空: $rel"
        fi
    else
        rm -f "$tmp"; failed=$((failed + 1)); log "gs 失败: $rel"
    fi
done < <(find "$CACHE" -type f -iname '*.pdf' -print0 2>/dev/null)

[ "$candidates" -gt 0 ] && log "candidates=$candidates updated=$updated failed=$failed"
exit 0
