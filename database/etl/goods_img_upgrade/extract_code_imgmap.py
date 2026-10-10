# -*- coding: utf-8 -*-
"""本地扫描爬虫产出的 Excel，提取「商品编号 -> 首选图片URL」。

用途：为立创商品找回原图 URL（配合 build_plan.py 的 --breviary 换目录）。
输入：桌面及子目录下所有 .xlsx（爬虫「销量排序」导出，含「商品编号」「轮播图图片链接」列）。
输出：code_imgmap.tsv（每行：商品编号<TAB>图片URL；C 开头=立创，G 开头=华秋）
用法：python extract_code_imgmap.py [扫描根目录] [输出文件]
"""
import openpyxl, glob, io, sys, collections

ROOT = sys.argv[1] if len(sys.argv) > 1 else r'C:/Users/Administrator/Desktop'
OUT = sys.argv[2] if len(sys.argv) > 2 else 'code_imgmap.tsv'

files = sorted(f for f in glob.glob(ROOT + '/**/*.xlsx', recursive=True) if '~$' not in f)
print('扫描 xlsx:', len(files), flush=True)

imgmap = {}
for n, f in enumerate(files):
    try:
        wb = openpyxl.load_workbook(f, read_only=True)
    except Exception:
        continue
    for sn in wb.sheetnames:
        ws = wb[sn]
        try:
            hdr = [c.value for c in next(ws.iter_rows(min_row=1, max_row=1))]
        except StopIteration:
            continue
        if not hdr:
            continue
        ci = [i for i, h in enumerate(hdr) if h and '商品编号' in str(h)]
        ii = [i for i, h in enumerate(hdr) if h and '图' in str(h) and '链接' in str(h)]
        if not ci:
            continue
        ci = ci[0]
        ii = ii[0] if ii else -1
        for row in ws.iter_rows(min_row=2, values_only=True):
            if ci >= len(row) or row[ci] is None:
                continue
            code = str(row[ci]).strip()
            if not (code.startswith('C') or code.startswith('G')):
                continue
            if ii >= 0 and ii < len(row) and row[ii]:
                u = str(row[ii]).split('|')[0].strip()
                if code not in imgmap and u.startswith('http'):
                    imgmap[code] = u
    wb.close()
    if n % 400 == 0:
        print('已扫描', n, flush=True)

with io.open(OUT, 'w', encoding='utf-8', newline='\n') as f:
    for k, v in sorted(imgmap.items()):
        f.write('%s\t%s\n' % (k, v))

c = collections.Counter(k[0] for k in imgmap)
print('输出:', OUT, '共', len(imgmap), '条', dict(c))
