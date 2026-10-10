# -*- coding: utf-8 -*-
"""全盘扫描 xlsx，提取「商品编号 -> 首选图片URL」。
兼容两种列名：爬虫「销量排序」用「轮播图图片链接」，华秋/ickey 采集用「图片1」。
输出 code_imgmap.tsv：商品编号<TAB>图片URL（C=立创 G=华秋 其它前缀也保留）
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
        hs = [str(h) if h is not None else '' for h in hdr]
        ci = next((i for i, h in enumerate(hs) if '商品编号' in h), -1)
        # 图片列：优先 图片1，其次任意含「图」且含「链接」的列
        ii = next((i for i, h in enumerate(hs) if h.strip() == '图片1'), -1)
        if ii < 0:
            ii = next((i for i, h in enumerate(hs) if '图' in h and '链接' in h), -1)
        if ci < 0 or ii < 0:
            continue
        for row in ws.iter_rows(min_row=2, values_only=True):
            if ci >= len(row) or row[ci] is None:
                continue
            code = str(row[ci]).strip()
            if not code or not code[0].isalpha():
                continue
            if ii < len(row) and row[ii]:
                u = str(row[ii]).split('|')[0].strip()
                if code not in imgmap and u.startswith('http'):
                    imgmap[code] = u
    wb.close()
    if n % 400 == 0:
        print('已扫描', n, flush=True)

with io.open(OUT, 'w', encoding='utf-8', newline='\n') as fo:
    for k, v in sorted(imgmap.items()):
        fo.write('%s\t%s\n' % (k, v))

print('输出:', OUT, '共', len(imgmap), '条', dict(collections.Counter(k[0] for k in imgmap)))
