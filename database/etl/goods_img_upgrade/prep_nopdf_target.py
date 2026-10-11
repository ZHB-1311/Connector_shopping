# -*- coding: utf-8 -*-
"""生成「没有PDF」商品清单（用于删除）。
输入：
  /tmp/nopdf_rows.tsv  id<TAB>sku<TAB>rsku<TAB>Product_Source<TAB>is_show<TAB>is_del<TAB>slider_image
  /tmp/code_pdfmap.tsv 编号<TAB>源站PDF链接
输出：
  /tmp/nopdf_target.tsv   id<TAB>目录<TAB>编号<TAB>来源<TAB>is_show<TAB>是否源站有PDF(1/0)
"""
import io, json, collections

BS = chr(92)
m = {}
for l in io.open('/tmp/code_pdfmap.tsv', encoding='utf-8'):
    l = l.rstrip('\n')
    if '\t' in l:
        k, v = l.split('\t', 1)
        m[k.strip()] = v.strip()


def dir_of(slider):
    s = (slider or '').replace(BS, '')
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


rows = []
for line in io.open('/tmp/nopdf_rows.tsv', encoding='utf-8', errors='replace'):
    line = line.rstrip('\n')
    if not line:
        continue
    p = line.split('\t')
    if len(p) < 7:
        continue
    gid, sku, rsku, src, show, del_, slider = p[0], p[1], p[2], p[3], p[4], p[5], p[6]
    code = rsku.strip().strip('|')
    d = dir_of(slider)
    rows.append((gid, d, code, src, show, '1' if code in m else '0'))

with io.open('/tmp/nopdf_target.tsv', 'w', encoding='utf-8', newline='\n') as f:
    for r in rows:
        f.write('\t'.join(r) + '\n')

print('无PDF商品总数', len(rows))
print('  按来源:', dict(collections.Counter(r[3] for r in rows)))
print('  源站有PDF(没下载):', sum(1 for r in rows if r[5] == '1'))
print('  源站也没有(真没有):', sum(1 for r in rows if r[5] == '0'))
print('  is_show=1(前台可见):', sum(1 for r in rows if r[4] == '1'))
print('  有无目录名:', sum(1 for r in rows if r[1]), '无:', sum(1 for r in rows if not r[1]))
