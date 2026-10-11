# -*- coding: utf-8 -*-
"""检查 sp_goods 里引用的 PDF 在磁盘上是否存在。
输入 /tmp/pdf_rows.tsv: id<TAB>Product_Source<TAB>ppdf<TAB>epdf
输出统计 + 缺失样例（按来源）。
"""
import os, collections

ROOT = '/www/wwwroot/new.dzyjzj.com/public'


def norm(p):
    if not p:
        return ''
    p = p.replace('\\', '').strip().strip('"')
    if p.startswith('http'):
        return ''
    return p.lstrip('/')


stat = collections.Counter()
miss_by_src = collections.Counter()
total_by_src = collections.Counter()
miss_samples = []
n = 0
for line in open('/tmp/pdf_rows.tsv', encoding='utf-8', errors='replace'):
    line = line.rstrip('\n')
    if not line:
        continue
    parts = line.split('\t')
    if len(parts) < 4:
        continue
    gid, src, ppdf, epdf = parts[0], parts[1], parts[2], parts[3]
    n += 1
    total_by_src[src] += 1
    paths = [norm(ppdf), norm(epdf)]
    exists = [p for p in paths if p and os.path.exists(os.path.join(ROOT, p))]
    if exists:
        stat['有文件'] += 1
    else:
        stat['无文件'] += 1
        miss_by_src[src] += 1
        if len(miss_samples) < 15:
            miss_samples.append((gid, src, norm(ppdf) or norm(epdf)))

print('检查行数', n)
print(dict(stat))
print('各来源总数:', dict(total_by_src))
print('各来源缺文件:', dict(miss_by_src))
print('--- 缺失样例 (id, source, 路径)')
for s in miss_samples:
    print('  ', s)
