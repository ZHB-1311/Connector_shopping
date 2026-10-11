# -*- coding: utf-8 -*-
"""从爬虫 Excel 提取「商品编号 -> 数据手册PDF链接」。
兼容列名：数据手册PDF链接 / Datasheet链接
输出 code_pdfmap.tsv
"""
import openpyxl, glob, io, sys, collections

ROOT = sys.argv[1] if len(sys.argv) > 1 else r'C:/Users/Administrator/Desktop'
OUT = sys.argv[2] if len(sys.argv) > 2 else 'code_pdfmap.tsv'
files = sorted(f for f in glob.glob(ROOT + '/**/*.xlsx', recursive=True) if '~$' not in f)
print('扫描 xlsx:', len(files), flush=True)

m = {}
for n, f in enumerate(files):
    try:
        wb = openpyxl.load_workbook(f, read_only=True)
    except Exception:
        continue
    for sn in wb.sheetnames:
        ws = wb[sn]
        try:
            hdr = [str(c.value) if c.value is not None else '' for c in next(ws.iter_rows(min_row=1, max_row=1))]
        except StopIteration:
            continue
        if not hdr:
            continue
        ci = next((i for i, h in enumerate(hdr) if '商品编号' in h), -1)
        di = next((i for i, h in enumerate(hdr) if 'PDF' in h or 'atasheet' in h), -1)
        if ci < 0 or di < 0:
            continue
        for row in ws.iter_rows(min_row=2, values_only=True):
            if ci >= len(row) or row[ci] is None:
                continue
            code = str(row[ci]).strip()
            if not code or not code[0].isalpha():
                continue
            if di < len(row) and row[di]:
                u = str(row[di]).strip()
                if code not in m and u.startswith('http'):
                    m[code] = u
    wb.close()
    if n % 400 == 0:
        print('已扫描', n, flush=True)

with io.open(OUT, 'w', encoding='utf-8', newline='\n') as fo:
    for k, v in sorted(m.items()):
        fo.write('%s\t%s\n' % (k, v))
print('输出:', OUT, '共', len(m), '条', dict(collections.Counter(k[0] for k in m)))
