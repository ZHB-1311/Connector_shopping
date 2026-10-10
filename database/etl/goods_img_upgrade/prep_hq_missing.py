# -*- coding: utf-8 -*-
"""生成华秋待补清单：库内有编号但本地 Excel 没图的那批。
输入: /tmp/hq_rows.tsv(rsku<TAB>slider_image) /tmp/code_imgmap2.tsv(code<TAB>url) /tmp/hq_sku_rows.tsv(sku<TAB>rsku)
输出: /tmp/hq_missing.tsv  每行: 目录<TAB>华秋编号<TAB>型号
"""
import json
BS = chr(92); TAB = chr(9); NL = chr(10)

m = {}
for line in open('/tmp/code_imgmap2.tsv', encoding='utf-8'):
    line = line.rstrip(NL)
    if TAB in line:
        k, v = line.split(TAB, 1)
        m[k.strip()] = v.strip()

sku_by_code = {}
for line in open('/tmp/hq_sku_rows.tsv', encoding='utf-8'):
    line = line.rstrip(NL)
    if TAB in line:
        sku, rsku = line.split(TAB, 1)
        sku_by_code[rsku.strip().strip('|')] = sku.strip()


def dir_of(slider):
    s = slider.replace(BS, '')
    try:
        a = json.loads(s)
        if isinstance(a, list) and a:
            s = a[0]
    except Exception:
        s = s.strip('[]"')
    parts = [p for p in s.strip('"').split('/') if p]
    if len(parts) >= 3 and parts[0] == 'storage' and parts[1] == 'product':
        return parts[2]
    return ''


out = []
for line in open('/tmp/hq_rows.tsv', encoding='utf-8'):
    line = line.rstrip(NL)
    if TAB not in line:
        continue
    rsku, slider = line.split(TAB, 1)
    code = rsku.strip().strip('|')
    if not code or code in m:
        continue
    d = dir_of(slider)
    if not d:
        continue
    out.append(d + TAB + code + TAB + sku_by_code.get(code, ''))

with open('/tmp/hq_missing.tsv', 'w', encoding='utf-8') as f:
    f.write(NL.join(out) + NL)
print('待补', len(out))
