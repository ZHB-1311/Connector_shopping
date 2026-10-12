# -*- coding: utf-8 -*-
"""构建「目标目录 -> 原图URL」下载计划（在服务器运行）。
用法: python3 build_plan.py <rows.tsv> <code_imgmap.tsv> <out.tsv> [--breviary]
rows.tsv 每行: rsku<TAB>slider_image(JSON)
--breviary 时把 URL 里的 /breviary/ 换成 /source/（立创原图）
"""
import sys, json

BS = chr(92)
TAB = chr(9)
NL = chr(10)
rows_f, map_f, out_f = sys.argv[1], sys.argv[2], sys.argv[3]
brev = '--breviary' in sys.argv

imgmap = {}
for line in open(map_f, encoding='utf-8'):
    line = line.rstrip(NL)
    if TAB in line:
        k, v = line.split(TAB, 1)
        imgmap[k.strip()] = v.strip()


def dir_of(slider):
    # 先按 JSON 解析（勿先删反斜杠：那会把 \u95f4 变成 u95f4，目录名就被写坏）。
    s = slider.strip()
    try:
        a = json.loads(s)
        if isinstance(a, list):
            s = a[0] if a else ''
        elif isinstance(a, str):
            s = a
        else:
            s = ''
    except Exception:
        s = s.strip('[]')
    s = str(s).strip().strip('"')
    # 库里少数行是「双重转义」（列里存的是字面 \uXXXX），再解一层
    if BS in s:
        try:
            s = json.loads('"' + s + '"')
        except Exception:
            s = s.replace(BS, '')
    parts = [p for p in s.split('/') if p]
    if len(parts) >= 3 and parts[0] == 'storage' and parts[1] == 'product':
        return parts[2]
    return ''


plan = []
stat = dict(n=0, ok=0, nocode=0, nomap=0, badpath=0, nonbrev=0)
seen = set()
for line in open(rows_f, encoding='utf-8'):
    line = line.rstrip(NL)
    if not line:
        continue
    stat['n'] += 1
    if TAB not in line:
        continue
    rsku, slider = line.split(TAB, 1)
    d = dir_of(slider)
    if not d:
        stat['badpath'] += 1
        continue
    code = rsku.strip().strip('|')
    if not code:
        stat['nocode'] += 1
        continue
    u = imgmap.get(code)
    if not u:
        stat['nomap'] += 1
        continue
    if brev:
        if '/breviary/' not in u:
            stat['nonbrev'] += 1
            continue
        u = u.replace('/breviary/', '/source/')
    if d in seen:
        continue
    seen.add(d)
    plan.append(d + TAB + u)
    stat['ok'] += 1

with open(out_f, 'w', encoding='utf-8') as f:
    f.write(NL.join(plan) + NL)
print('stat', stat, 'plan rows', len(plan))
