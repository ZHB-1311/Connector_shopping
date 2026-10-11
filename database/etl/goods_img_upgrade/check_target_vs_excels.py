# -*- coding: utf-8 -*-
"""核对：无PDF清单里的编号，是否出现在用户指定的两个「新爬取」Excel里，以及那里 PDF 列是否有值。"""
import openpyxl, io, collections, os

FILES = [
    r'C:/Users/Administrator/Desktop/excel/华秋商品数据_category_线材_电缆_杜邦线_热缩套管_20261009_103012.xlsx',
    r'C:/Users/Administrator/Desktop/excel/立创商品数据_category_线对板针座_胶壳(线对板 _ 线对线)_胶壳端子_20261008_160529.xlsx',
]

target = set()
for l in io.open(r'C:/Users/Administrator/Desktop/excel/_work/_unused', 'r', encoding='utf-8') \
        if False else []:
    pass

# 目标编号从服务器导出后的文件读（本地拷贝）
tp = 'nopdf_target_local.tsv'
target = set()
for l in io.open(tp, encoding='utf-8'):
    p = l.rstrip('\n').split('\t')
    if len(p) >= 3 and p[2]:
        target.add(p[2])
print('目标编号数', len(target))

for f in FILES:
    if not os.path.exists(f):
        print('缺文件', f)
        continue
    codes = {}
    wb = openpyxl.load_workbook(f, read_only=True)
    for sn in wb.sheetnames:
        ws = wb[sn]
        hdr = [str(c.value) if c.value is not None else '' for c in next(ws.iter_rows(min_row=1, max_row=1))]
        if '商品编号' not in hdr:
            continue
        ci = hdr.index('商品编号')
        di = next((i for i, h in enumerate(hdr) if 'PDF' in h), -1)
        for row in ws.iter_rows(min_row=2, values_only=True):
            if ci < len(row) and row[ci]:
                codes[str(row[ci]).strip()] = (str(row[di]).strip() if di >= 0 and di < len(row) and row[di] else '')
    wb.close()
    inter = set(codes) & target
    withpdf = sum(1 for c in inter if codes[c].startswith('http'))
    print('===', os.path.basename(f))
    print('   文件内商品数', len(codes), '| 与目标交集', len(inter), '| 其中PDF列有链接', withpdf)
