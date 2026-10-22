# -*- coding: utf-8 -*-
"""型号族/占位符 匹配可行性分析（优化版）"""
import xlrd, json, re, collections

b = xlrd.open_workbook(r"C:\Users\Administrator\Desktop\excel\10.21.xls")
s = b.sheet_by_index(0)
codes = [str(s.cell_value(r, 2)).strip() for r in range(6, s.nrows) if str(s.cell_value(r, 2)).strip()]
codeset = sorted(set(codes))

def norm(x): return re.sub(r'[^0-9A-Z]', '', x.upper())
def toks(x): return [t for t in re.split(r'[-/\s]+', x.upper()) if t]

S, P = {}, {}
for line in open('.tmp_g2.tsv', encoding='utf-8', errors='replace'):
    p = line.rstrip('\n').split('\t')
    if len(p) < 7: continue
    S[p[1].upper()] = (p[0], p[1], p[2], p[3], p[4])
    try: arr = json.loads(p[6])
    except Exception: continue
    if isinstance(arr, list):
        for it in arr:
            if isinstance(it, dict) and str(it.get('no', '')).strip():
                P[str(it['no']).strip().upper()] = (p[0], p[1], p[2], p[3], p[4])

Snorm, Pnorm = collections.defaultdict(list), collections.defaultdict(list)
for k, v in S.items(): Snorm[norm(k)].append((k, v))
for k, v in P.items(): Pnorm[norm(k)].append((k, v))

# 型号族索引
def build_family_index(keys):
    idx = collections.defaultdict(list)
    for k in keys:
        kt = toks(k)
        for cut in (len(kt) - 1, len(kt) - 2):
            if cut < 2: continue
            extra = kt[cut:]
            if len(extra) <= 2 and all(len(e) <= 5 for e in extra):
                idx[tuple(kt[:cut])].append(k)
    return idx
Sfam, Pfam = build_family_index(S.keys()), build_family_index(P.keys())

# 占位符索引（按长度分桶）
def build_len_bucket(normmap):
    d = collections.defaultdict(list)
    for n, vs in normmap.items(): d[len(n)].append(n)
    return d
Slen, Plen = build_len_bucket(Snorm), build_len_bucket(Pnorm)

def wild_match(a, bb, maxd=4):
    if len(a) != len(bb): return -1
    d = 0; lit = 0
    for x, y in zip(a, bb):
        if x == y: lit += 1; continue
        if x in 'XN' or y in 'XN': d += 1; continue
        return -1
    return d if 0 < d <= maxd and lit >= 6 else -1

def wild_hits(c):
    nc = norm(c); sk, pk = [], []
    for n in Slen.get(len(nc), []):
        if wild_match(nc, n) > 0: sk += [v[0] for v in Snorm[n]]
    for n in Plen.get(len(nc), []):
        if wild_match(nc, n) > 0: pk += [v[0] for v in Pnorm[n]]
    return sk, pk

miss = [c for c in codeset if c.upper() not in S and c.upper() not in P
        and norm(c) not in Snorm and norm(c) not in Pnorm]
print('missing base:', len(miss))
fam, wld = [], []
for c in miss:
    ct = tuple(toks(c))
    sk = [x for x in Sfam.get(ct, [])]
    pk = [x for x in Pfam.get(ct, [])]
    if sk or pk: fam.append((c, sorted(set(sk))[:3], sorted(set(pk))[:3]))
    x, y = wild_hits(c)
    if x or y: wld.append((c, sorted(set(x))[:3], sorted(set(y))[:3]))
fc = {z[0] for z in fam}; wc = {z[0] for z in wld}
print('family:', len(fam), 'wildcard:', len(wld), 'overlap:', len(fc & wc), 'union:', len(fc | wc))
print('--- family samples ---')
for z in fam[:15]: print(z)
print('--- wildcard samples ---')
for z in wld[:15]: print(z)
print('--- wildcard not family ---')
for z in [z for z in wld if z[0] not in fc][:15]: print(z)
print('--- norm-only exacts (already matched) ---')
n = 0
for c in codeset:
    if c.upper() not in S and c.upper() not in P and (norm(c) in Snorm or norm(c) in Pnorm):
        n += 1
        if n <= 10: print(c, Snorm.get(norm(c), [('',)])[0][0], Pnorm.get(norm(c), [('',)])[0][0])
print('norm-only total:', n)
