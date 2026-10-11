# -*- coding: utf-8 -*-
"""在桌面所有 Excel 里查某个商品编号的行，打印关键列（图片链接/详情链接/数据手册PDF链接）。"""
import openpyxl, glob, sys

CODE = sys.argv[1] if len(sys.argv) > 1 else 'C724161'
ROOT = r'C:/Users/Administrator/Desktop'
files = sorted(f for f in glob.glob(ROOT + '/**/*.xlsx', recursive=True) if '~$' not in f)
found = 0
for f in files:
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
        if not hdr or '商品编号' not in hdr:
            continue
        ci = hdr.index('商品编号')
        for row in ws.iter_rows(min_row=2, values_only=True):
            if ci < len(row) and row[ci] and str(row[ci]).strip() == CODE:
                found += 1
                print('=== 文件:', f.split(chr(92))[-1], '| sheet:', sn)
                for h, v in zip(hdr, row):
                    if any(k in h for k in ('型号', '编号', '图片', '详情', 'PDF', 'atasheet', '描述')):
                        print('   %-14s = %s' % (h, str(v)[:130]))
                break
    wb.close()
print('命中行数:', found)
