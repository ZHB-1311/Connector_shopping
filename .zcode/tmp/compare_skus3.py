# -*- coding: utf-8 -*-
"""
SKU / PIN 位比对（合并版）
- 快路径：精确 SKU / PIN 位料号 → 规范化（去空格分隔符）
- 其余按旧站 app/admin/service/PinPriceService.php 的四通道原样移植：
    通道1 canon+mask（数字段 #，模板字母段可通配；名称门控）
    通道2 family 正则（N→数字、X→任意段、尾 G/W 可选、a/b 二选一、spec 取最大）
    通道3 前缀族（首个 N/X 前字面前缀 ≥12，余下空或短变体码）
    通道4 名称兜底（首 X 前前缀 + 源名称包含商品名）
模板范围与旧逻辑一致：sp_goods.sku LIKE 'HYC%'
"""
import re, json, collections, datetime
import xlrd
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill, Border, Side
from openpyxl.utils import get_column_letter

SRC = r"C:\Users\Administrator\Desktop\excel\10.21.xls"
OUT = r"C:\Users\Administrator\Desktop\excel\10.21_SKU与PIN位比对结果.xlsx"
BASE = r"D:\cs\newdzyjzj.com"
GOODS = BASE + r'\.zcode\tmp\goods_dump.tsv'
SELLERS = BASE + r'\.zcode\tmp\seller_dump.tsv'
HEADER_ROW = 5

# 人工确认覆盖（来源：10.21_SKU与PIN位比对结果(2).xlsx「人工筛选」sheet，合并单元格已展开）。
# MLD-* 是客户品牌料号，与库内 HYC 系列没有字符级对应关系；同规格存在多个系列（如 0.5PH 1.5H
# 翻盖下接有 HYC2C/3C/4C/5C），只能由人工指定归属，故用白名单覆盖。
# HYC-DZX87 人工也未找到对应商品，不在此表。
MANUAL_MATCH = {
    'MLD-FPC-03F-15P-H10': 'HYC4C-03FPCXX-100',
    'MLD-FPC-05-24P-H20': 'HYCD-05FPCXX-200',
    'MLD-FPC-05-26P-H20': 'HYCD-05FPCXX-200',
    'MLD-FPC-05-30P-H20': 'HYCD-05FPCXX-200',
    'MLD-FPC-05-32P-H20': 'HYCD-05FPCXX-200',
    'MLD-FPC-05-36P-H20': 'HYCD-05FPCXX-200',
    'MLD-FPC-05-40P-H20': 'HYCD-05FPCXX-200',
    'MLD-FPC-05-50P-H20': 'HYCD-05FPCXX-200',
    'MLD-FPC-05-60P-H20': 'HYCD-05FPCXX-200',
    'MLD-FPC-05-6P-H20': 'HYCD-05FPCXX-200',
    'MLD-FPC-05F-14P-H20': 'HYCC-05FPCXX-200',
    'MLD-FPC-05F-26P-H20': 'HYCC-05FPCXX-200',
    'MLD-FPC-05-10P-H20': 'HYCD-05FPCXX-200',
    'MLD-FPC-05-12P-H20': 'HYCD-05FPCXX-200',
    'MLD-FPC-05-16P-H20': 'HYCD-05FPCXX-200',
    'MLD-FPC-05-20P-H20': 'HYCD-05FPCXX-200',
    'MLD-FPC-05-5P-H20': 'HYCD-05FPCXX-200',
    'MLD-FPC-05-8P-H20': 'HYCD-05FPCXX-200',
    'MLD-FPC-05F-12P-H15': 'HYC4C-05FPCXX-150',
    'MLD-FPC-05F-13P-H15': 'HYC4C-05FPCXX-150',
    'MLD-FPC-05F-18P-H15': 'HYC4C-05FPCXX-150',
    'MLD-FPC-05F-20P-H15': 'HYC4C-05FPCXX-150',
    'MLD-FPC-05F-24P-H15': 'HYC4C-05FPCXX-150',
    'MLD-FPC-05F-26P-H15': 'HYC4C-05FPCXX-150',
    'MLD-FPC-05F-28P-H20': 'HYC4C-05FPCXX-150',
    'MLD-FPC-05F-30P-H15': 'HYC4C-05FPCXX-150',
    'MLD-FPC-05F-36P-H20': 'HYC4C-05FPCXX-150',
    'MLD-FPC-05F-40P-H15': 'HYC4C-05FPCXX-150',
    'MLD-FPC-05F-45P-H20': 'HYC4C-05FPCXX-150',
    'MLD-FPC-05F-6P-H15': 'HYC4C-05FPCXX-150',
    'MLD-FPC-05F-8P-H15': 'HYC4C-05FPCXX-150',
}

# ---------------- 读清单 ----------------
wb0 = xlrd.open_workbook(SRC)
sh = wb0.sheet_by_index(0)
cols = {}
for c in range(sh.ncols):
    v = str(sh.cell_value(HEADER_ROW, c)).strip()
    if v: cols[v] = c
C_NO, C_CODE, C_NAME = cols['序号'], cols['成品编码'], cols['客户品名']
C_UNIT, C_QTY, C_PRICE, C_COST = cols['包装单位'], cols['包装数量'], cols['销售最高价'], cols['成本单价']
rows = []
for r in range(HEADER_ROW + 1, sh.nrows):
    code = str(sh.cell_value(r, C_CODE)).strip()
    if not code: continue
    def cv(ci):
        v = sh.cell_value(r, ci)
        if isinstance(v, float) and v.is_integer(): v = int(v)
        return v
    rows.append({'row': r + 1, 'no': cv(C_NO), 'code': code, 'name': str(cv(C_NAME) or '').strip(),
                 'unit': cv(C_UNIT), 'qty': cv(C_QTY), 'price': cv(C_PRICE), 'cost': cv(C_COST)})

sellers = {}
for line in open(SELLERS, encoding='utf-8', errors='replace'):
    p = line.rstrip('\n').split('\t')
    if len(p) >= 3: sellers[p[0]] = (p[1], p[2])
def slabel(sid): return '%s %s' % sellers[sid] if sid in sellers else sid

goods = {}
for line in open(GOODS, encoding='utf-8', errors='replace'):
    p = line.rstrip('\n').split('\t')
    if len(p) < 7: continue
    try: arr = json.loads(p[6])
    except Exception: arr = []
    pins = [{'name': str(x.get('name', '')).strip(), 'no': str(x.get('no', '')).strip()}
            for x in (arr if isinstance(arr, list) else []) if isinstance(x, dict) and str(x.get('no', '')).strip()]
    g = {'id': p[0], 'sku': p[1], 'seller': p[2], 'is_del': p[3], 'status': p[4], 'name': p[5], 'pins': pins}
    goods[g['id']] = g
print('商品:', len(goods), '带PIN:', sum(1 for g in goods.values() if g['pins']))

# 快路径索引
S_UP, S_NM = collections.defaultdict(list), collections.defaultdict(list)
P_UP, P_NM = collections.defaultdict(list), collections.defaultdict(list)
def nm(x): return re.sub(r'[^0-9A-Z]', '', x.upper())
for g in goods.values():
    S_UP[g['sku'].strip().upper()].append(g)
    S_NM[nm(g['sku'])].append(g)
    for pin in g['pins']:
        P_UP[pin['no'].upper()].append((g, pin))
        P_NM[nm(pin['no'])].append((g, pin))

# ---------------- 旧站匹配器移植 ----------------
def tokenize(s):
    toks = []; i = 0; n = len(s)
    while i < n:
        c = s[i]
        if c.isalpha() and c.isascii():
            toks.append(('let', c)); i += 1
        elif c.isdigit():
            j = i
            while j < n and s[j].isdigit(): j += 1
            toks.append(('dig', s[i:j])); i = j
        else:
            toks.append(('oth', c)); i += 1
    return toks

def canon(toks, nl, mask):
    out = []; lc = 0; i = 0; n = len(toks)
    while i < n:
        t = toks[i]
        if t[0] == 'let':
            wid = (mask >> lc) & 1; lc += 1; j = i + 1
            if wid:
                while j < n and toks[j][0] == 'let' and lc < nl and ((mask >> lc) & 1):
                    lc += 1; j += 1
                out.append('#')
            else:
                while j < n and toks[j][0] == 'let' and lc < nl and not ((mask >> lc) & 1):
                    lc += 1; j += 1
                for k in range(i, j): out.append(toks[k][1])
            i = j
        elif t[0] == 'dig':
            out.append('#'); i += 1
        else:
            out.append(t[1]); i += 1
    return ''.join(out)

def dcanon(toks):
    return ''.join('#' if t[0] == 'dig' else t[1] for t in toks)

def extract(dtoks, sku_toks, nl, mask):
    names = []; lc = 0; st = 0; dt = 0
    sn, dn = len(sku_toks), len(dtoks)
    while st < sn and dt < dn:
        s = sku_toks[st]; d = dtoks[dt]
        if s[0] == 'let':
            if (mask >> lc) & 1:
                if d[0] != 'dig': return None
                names.append(d[1]); dt += 1; st += 1; lc += 1
                while st < sn and sku_toks[st][0] == 'let' and lc < nl and ((mask >> lc) & 1):
                    lc += 1; st += 1
            else:
                if d[0] != 'let' or d[1] != s[1]: return None
                dt += 1; st += 1; lc += 1
        elif s[0] == 'dig':
            if d[0] != 'dig' or d[1] != s[1]: return None
            dt += 1; st += 1
        else:
            if d[0] != 'oth' or d[1] != s[1]: return None
            dt += 1; st += 1
    return names if dt == dn and st == sn else None

NAME_RE = re.compile(r'[\u4e00-\u9fff]+|[A-Za-z]{3,}')
def name_tokens(s):
    return [t.lower() for t in NAME_RE.findall(s or '')]
def name_agree(a, b):
    ta, tb = name_tokens(a), name_tokens(b)
    if not ta or not tb: return True
    sb = set(tb)
    return any(t in sb for t in ta)
def name_agree_strict(a, b):
    ta, tb = name_tokens(a), name_tokens(b)
    if not ta or not tb: return False
    sb = set(tb)
    return any(t in sb for t in ta)
def name_norm(s): return re.sub(r'\s+', '', s or '').lower()

def scan_pattern(s, alts):
    pat = []; gi = 0; has = False; i = 0; n = len(s)
    while i < n:
        c = s[i]
        if c == '\x01':
            a = alts[gi]; gi += 1
            pat.append('(?:' + re.escape(a[0]) + '|' + re.escape(a[1]) + ')'); i += 1
        elif c == 'N':
            pat.append('([0-9]+)'); has = True; i += 1
            if i < n and s[i].isalpha() and s[i] != 'X':
                pat.append('[A-Za-z]'); i += 1
        elif c == 'X':
            pat.append('([A-Za-z0-9]*)'); has = True; i += 1
        elif c.isalpha():
            if i == n - 1 and c in 'GW': pat.append(c + '?')
            else: pat.append(re.escape(c))
            i += 1
        elif c == '-' and i + 1 < n and s[i + 1] == 'X':
            pat.append('-?'); i += 1
        else:
            pat.append(re.escape(c)); i += 1
    return ''.join(pat), has

def family_regex(sku):
    parts = sku.split('/')
    if len(parts) > 1 and all(p and p.upper().startswith('HYC') for p in parts):
        pats = []; anyw = False
        for p in parts:
            pt, w = scan_pattern(p, [])
            anyw = anyw or w; pats.append(pt)
        if not anyw: return None
        return re.compile('^(?:' + '|'.join(pats) + ')[GW]?$')
    alts = []
    def repl(m):
        left, right = m.group(1), m.group(2)
        keep = ''
        if len(left) > len(right):
            keep = left[:-len(right)]
            left = left[-len(right):]
        alts.append((left, right)); return keep + chr(1)
    s2 = re.sub(r'([A-Za-z0-9.]+)/([A-Za-z0-9.]+)', repl, sku)
    pt, w = scan_pattern(s2, alts)
    if not w: return None
    return re.compile('^' + pt + '[GW]?$')

# 模板（旧逻辑只取 HYC 前缀 sku）
HYC = list(goods.values())   # 不再限定 HYC：全库商品都作为模板
meta = {}
for g in HYC:
    toks = tokenize(g['sku'].strip().upper())
    meta[g['id']] = {'toks': toks, 'nl': sum(1 for t in toks if t[0] == 'let'), 'sku': g['sku'].strip().upper()}
print('HYC 模板:', len(HYC))

code_keys = collections.defaultdict(list)
for idx, r in enumerate(rows):
    code_keys[dcanon(tokenize(r['code'].upper()))].append(idx)

# 通道1：canon+mask 索引（只保留能命中清单 dcanon 的 key）
ch1 = collections.defaultdict(list)
masks = 0
for g in HYC:
    m = meta[g['id']]; nl = m['nl']
    if nl == 0 or nl > 14: continue
    keys = {}
    for a in range(nl):
        mask = 0; mask |= (1 << a)
        for b in range(a, nl):
            if b > a: mask |= (1 << b)
            if mask == (1 << nl) - 1: continue   # 全字母通配 → 纯数字串，易误配
            k = canon(m['toks'], nl, mask)
            if k in code_keys and k not in keys:
                keys[k] = mask
    for k, mask in keys.items():
        ch1[k].append((g['id'], mask)); masks += 1
print('通道1 索引条目(命中清单的):', masks)

# 通道2/4：family 正则 + 名称兜底
fam = []; namefam = []
for g in HYC:
    sku = g['sku'].strip().upper()
    rx = family_regex(sku)
    if rx is None: continue
    spec = len(sku.replace('N', '').replace('X', ''))
    pre = sku.split('N')[0].split('X')[0]
    fam.append({'gid': g['id'], 're': rx, 'spec': spec, 'sku': sku, 'pre': pre,
                'raw_pre': pre})
    xp = sku.find('X')
    xpre = sku[:xp] if xp >= 0 else ''
    nn = name_norm(g['name'])
    if xpre and len(xpre) >= 3 and len(nn) >= 4:
        namefam.append({'gid': g['id'], 'prefix': xpre, 'nameNorm': nn, 'sku': sku})
print('通道2 模板:', len(fam), ' 通道4 模板:', len(namefam))

# 通道2 按“首个 N/X 前字面前缀”分桶，避免逐条全扫
fam_bucket = collections.defaultdict(list); fam_rest = []
for f in fam:
    pre = f['pre']
    if '/' in pre or len(pre) < 1:
        fam_rest.append(f)
    else:
        fam_bucket[pre if len(pre) <= 12 else pre[:12]].append(f)

# 通道3：前缀族
pres = []
for g in HYC:
    sku = g['sku'].strip().upper()
    lit = ''
    for ch in sku:
        if ch in 'NX': break
        lit += ch
    lit = lit.rstrip('-')
    if len(lit) >= 12 and '/' not in lit:
        pres.append((lit, g['id'], sku))
pre_bucket = collections.defaultdict(list)
for lit, gid, sku in pres:
    pre_bucket[lit[:8]].append((lit, gid, sku))
print('通道3 前缀:', len(pres))

# 通道4 前缀分桶
nf_bucket = collections.defaultdict(list)
for f in namefam:
    nf_bucket[f['prefix'][:3]].append(f)

REM_RE = re.compile(r'^-?[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$')

# ---- 补充通道：型号族 / 占位符（旧逻辑之外，取并集） ----
def toks2(x):
    return [t for t in re.split(r'[-/\s‐-―]+', (x or '').upper()) if t]

S_fam2 = collections.defaultdict(list); P_fam2 = collections.defaultdict(list)
for k in S_UP:
    kt = toks2(k)
    for cut in (len(kt) - 1, len(kt) - 2):
        if cut < 2: continue
        ex = kt[cut:]
        if len(ex) <= 2 and all(len(e) <= 5 for e in ex):
            S_fam2[tuple(kt[:cut])].append(k)
for k in P_UP:
    kt = toks2(k)
    for cut in (len(kt) - 1, len(kt) - 2):
        if cut < 2: continue
        ex = kt[cut:]
        if len(ex) <= 2 and all(len(e) <= 5 for e in ex):
            P_fam2[tuple(kt[:cut])].append(k)

S_len2 = collections.defaultdict(list); P_len2 = collections.defaultdict(list)
for k in S_NM: S_len2[len(k)].append(k)
for k in P_NM: P_len2[len(k)].append(k)

def wild2(a, bb, maxd=4, minlit=6):
    if len(a) != len(bb): return False
    d = 0; lit = 0
    for x, y in zip(a, bb):
        if x == y: lit += 1; continue
        if x in 'XN' or y in 'XN': d += 1; continue
        return False
    return 0 < d <= maxd and lit >= minlit

S_PAR = collections.defaultdict(list); P_PAR = collections.defaultdict(list)
S_O0 = collections.defaultdict(list); P_O0 = collections.defaultdict(list)
for k, lst in S_NM.items():
    S_O0[k.replace('O', '0')].extend(lst)
for k, lst in P_NM.items():
    P_O0[k.replace('O', '0')].extend(lst)
for g in goods.values():
    b = re.sub(r'\([^)]*\)', '', g['sku'])
    if b != g['sku']: S_PAR[nm(b)].append(g)
    for pin in g['pins']:
        b = re.sub(r'\([^)]*\)', '', pin['no'])
        if b != pin['no']: P_PAR[nm(b)].append((g, pin))

def alt_hits(nc, NM, PAR, O0):
    """前后缀 / 去括号 / 形近字符（O↔0）——保守匹配"""
    if nc in PAR:
        return '去括号', PAR[nc]
    for L in range(len(nc) - 1, 7, -1):          # sku 是料号的前缀（料号多了后缀）
        if nc[:L] in NM:
            if len(nc) - L <= 8: return '前后缀', NM[nc[:L]]
    for L in range(len(nc) - 1, 7, -1):          # sku 是料号的后缀（料号多了品牌前缀）
        if nc[-L:] in NM:
            rem = nc[:len(nc) - L]
            if 2 <= len(rem) <= 6 and re.fullmatch(r'[A-Z]{2,6}', rem):
                return '前后缀', NM[nc[-L:]]
    o = nc.replace('O', '0')
    if o != nc and o in O0:
        return '形近字符', O0[o]
    return None, []

def mid_hit(nc, src_name):
    """非HYC：品牌前缀 + 库内 SKU + 变体后缀（如 GAP-ABA-SAT-054-K02）"""
    for i in range(2, 7):
        pre = nc[:i]
        if not re.fullmatch(r'[A-Z]{2,6}', pre): continue
        for L in range(len(nc) - i, 7, -1):
            suf = nc[i + L:]
            if len(suf) > 8: continue
            if suf and not re.fullmatch(r'[A-Z0-9]+', suf): continue
            key = nc[i:i + L]
            if key in S_NM:
                for g in S_NM[key]:
                    if name_agree_strict(src_name, g['name']):
                        return '包含', [g]
    return None, []

def sup_match(code, src_name=''):
    up = code.upper(); nc = nm(code); ct = tuple(toks2(code))
    # sku
    if ct in S_fam2:
        tier = '型号族'; sg = [g for k in S_fam2[ct] for g in S_UP[k]]
    else:
        tier = '占位符'; sg = []
        for k in S_len2.get(len(nc), []):
            if wild2(nc, k): sg.extend(S_NM[k])
    if not sg:
        t2, g2 = alt_hits(nc, S_NM, S_PAR, S_O0)
        if g2: tier, sg = t2, list(g2)
    if not sg and not up.startswith('HYC') and src_name:
        t4, g4 = mid_hit(nc, src_name)
        if g4: tier, sg = t4, g4
    sg = list({g['id']: g for g in sg}.values())
    # pin
    if ct in P_fam2:
        ptier = '型号族'; pp = [r for k in P_fam2[ct] for r in P_UP[k]]
    else:
        ptier = '占位符'; pp = []
        for k in P_len2.get(len(nc), []):
            if wild2(nc, k): pp.extend(P_NM[k])
    if not pp:
        t3, p3 = alt_hits(nc, P_NM, P_PAR, P_O0)
        if p3: ptier, pp = t3, list(p3)
    seen = set(); pp2 = []
    for g, p in pp:
        key = (g['id'], p['no'].upper())
        if key in seen: continue
        seen.add(key); pp2.append((g, p))
    return (tier if sg else ''), sg, (ptier if pp2 else ''), pp2

def channel_match(code, src_name):
    """返回 (通道, [(gid, variant)], 备注)"""
    up = code.upper()
    toks = tokenize(up)
    # 通道1
    hits = {}
    for gid, mask in ch1.get(dcanon(toks), []):
        m = meta[gid]
        names = extract(toks, m['toks'], m['nl'], mask)
        if names is None: continue
        var = ''.join(names)
        if var == '': continue
        if goods[gid]['sku'].upper().startswith('HYC'):
            if src_name and not name_agree(src_name, goods[gid]['name']): continue
        else:
            if not src_name or not name_agree_strict(src_name, goods[gid]['name']): continue
        hits[gid] = var
    if hits:
        return '通道1', list(hits.items()), ''
    # 通道2
    cands = list(fam_rest)
    for L in range(1, min(12, len(up)) + 1):
        cands.extend(fam_bucket.get(up[:L], []))
    best = None; bestspec = -1; bestvar = ''; bestsku = ''
    for f in cands:
        mm = f['re'].match(up)
        if not mm: continue
        if not f['sku'].startswith('HYC'):
            if not src_name or not name_agree_strict(src_name, goods[f['gid']]['name']): continue
        if up == f['sku']: continue
        last_t = f['sku'][-1]
        if last_t in 'GW':
            last_c = up[-1]
            if last_c.upper() != last_t and last_c.isalpha(): continue
        var = ''.join(x or '' for x in mm.groups())
        if var == '': continue
        if f['spec'] > bestspec:
            bestspec = f['spec']; best = f['gid']; bestvar = var; bestsku = f['sku']
    if best:
        return '通道2', [(best, bestvar)], ''
    # 通道3
    bp = None; bplen = 0
    for lit, gid, sku in pre_bucket.get(up[:8], []):
        if len(lit) <= bplen or not up.startswith(lit): continue
        if up == sku: continue
        rem = up[len(lit):]
        if rem != '' and (len(rem) > 8 or not REM_RE.match(rem)): continue
        bp = (gid, sku, rem); bplen = len(lit)
    if bp:
        return '通道3', [(bp[0], code)], ('基础型号' if bp[2] == '' else '')
    # 通道4
    hits = []
    for f in nf_bucket.get(up[:3], []):
        if not up.startswith(f['prefix']): continue
        if not src_name: continue
        if up == f['sku']: continue
        if f['nameNorm'] not in name_norm(src_name): continue
        hits.append((f['gid'], code))
    if hits:
        return '通道4', hits, ''
    return None, [], ''

# ---------------- 逐条判定 ----------------
FILL = {
    '已导入-独立商品': 'E2EFDA',
    '已导入-独立商品(同时是PIN位)': 'DDEBF7',
    '已导入-商品匹配·PIN位已建': 'D9EAD3',
    '已导入-商品匹配·基础型号': 'EDF3E1',
    '已导入-商品匹配·变体未建PIN位': 'FFE699',
    '已导入-补充匹配': 'EDF3E1',
    '未导入-仅作PIN位': 'FFF2CC',
    '未找到': 'FCE4E4',
}

def uq(lst):
    seen = set(); out = []
    for x in lst:
        k = x['id']
        if k in seen: continue
        seen.add(k); out.append(x)
    return out

for r in rows:
    code = r['code']; up = code.upper()
    sku_hits = S_UP.get(up) or S_NM.get(nm(code)) or []
    pin_hits = P_UP.get(up) or P_NM.get(nm(code)) or []
    r['sku_g'] = uq(sku_hits)
    r['pin_p'] = []
    seen = set()
    for g, p in pin_hits:
        if (g['id'], p['no'].upper()) not in seen:
            seen.add((g['id'], p['no'].upper())); r['pin_p'].append((g, p))
    r['chan'] = ''; r['chan_g'] = []; r['var'] = ''; r['note'] = ''
    r['sku_tier'] = '精确' if up in S_UP else ('规范化' if nm(code) in S_NM else '')
    manual_sku = MANUAL_MATCH.get(up)
    manual_g = None
    if manual_sku:
        cands = S_UP.get(manual_sku.upper(), [])
        if cands:
            # 同名 SKU 若有多条，优先取已建 PIN 位的那条
            manual_g = sorted(cands, key=lambda g: (0 if g['pins'] else 1, str(g['id'])))[0]
        else:
            r['note'] = '人工筛选目标不存在: ' + manual_sku
    if manual_g:
        r['sku_g'] = [manual_g]
        r['chan'] = '人工筛选'
        r['var'] = ''
        r['status'] = '已导入-商品匹配·变体未建PIN位'
    elif r['sku_g']:
        r['status'] = '已导入-独立商品(同时是PIN位)' if r['pin_p'] else '已导入-独立商品'
    else:
        ch, hits, note = channel_match(code, r['name'])
        if ch:
            r['chan'] = ch; r['note'] = note
            gids = []
            for gid, var in hits:
                gids.append(gid)
                if var and len(hits) == 1: r['var'] = var
            r['chan_g'] = [goods[g] for g in dict.fromkeys(gids)]
            if len(hits) > 1: r['var'] = '；'.join(v for _, v in hits[:10])
            pin_ok = any(code.upper() == p['no'].upper() for g in r['chan_g'] for p in g['pins'])
            if pin_ok or r['pin_p']:
                r['status'] = '已导入-商品匹配·PIN位已建'
            elif note == '基础型号':
                r['status'] = '已导入-商品匹配·基础型号'
            else:
                r['status'] = '已导入-商品匹配·变体未建PIN位'
        else:
            stier, sg, ptier, pp2 = sup_match(code, r['name'])
            if sg or pp2:
                r['sup_tier'] = stier or ptier
                r['sku_g'] = sg
                r['pin_p'] = pp2
                if sg:
                    r['chan'] = '补充-' + (stier or ptier)
                    r['status'] = '已导入-补充匹配'
                else:
                    r['chan'] = '补充-' + ptier
                    r['status'] = '未导入-仅作PIN位'
            elif r['pin_p']:
                r['status'] = '未导入-仅作PIN位'
            else:
                r['status'] = '未找到'
        if not up.startswith('HYC') and r['status'] == '未找到':
            r['note'] = '非HYC：已做精确/前后缀/包含等匹配，仍无对应商品'

cnt = collections.Counter(r['status'] for r in rows)
print('按行:', dict(cnt))

# ---------------- 疑似（未命中，编辑距离≤2） ----------------
def lev(a, b, maxd=2):
    if abs(len(a) - len(b)) > maxd: return maxd + 1
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        if min(cur) > maxd: return maxd + 1
        prev = cur
    return prev[-1]

Spre, Ssuf = collections.defaultdict(set), collections.defaultdict(set)
for n in S_NM: Spre[n[:6]].add(n); Ssuf[n[-6:]].add(n)
Ppre, Psuf = collections.defaultdict(set), collections.defaultdict(set)
for n in P_NM: Ppre[n[:6]].add(n); Psuf[n[-6:]].add(n)

for r in rows:
    if r['status'] != '未找到': continue
    nc = nm(r['code']); cands = set()
    cands |= Spre.get(nc[:6], set()); cands |= Ssuf.get(nc[-6:], set())
    cands |= Ppre.get(nc[:6], set()); cands |= Psuf.get(nc[-6:], set())
    sc = sorted((lev(nc, c), c) for c in cands if lev(nc, c) <= 2)
    r['suspect'] = sc[:3]

# ---------------- 写 Excel ----------------
wb = Workbook()
thin = Side(style='thin', color='D9D9D9'); border = Border(left=thin, right=thin, top=thin, bottom=thin)
hf = PatternFill('solid', fgColor='1F4E78'); hfont = Font(bold=True, color='FFFFFF')

def style(ws, widths):
    for i, w in enumerate(widths, 1):
        ws.column_dimensions[get_column_letter(i)].width = w
    for c in ws[1]:
        c.fill = hf; c.font = hfont; c.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)
    ws.freeze_panes = 'A2'; ws.auto_filter.ref = ws.dimensions
    for row in ws.iter_rows(min_row=2):
        for c in row:
            c.border = border; c.alignment = Alignment(vertical='center')

uniq = collections.Counter(); seen = set()
for r in rows:
    if r['code'].upper() in seen: continue
    seen.add(r['code'].upper()); uniq[r['status']] += 1

ws = wb.active; ws.title = '汇总'
ws.append(['项目', '数量', '说明'])
ws.append(['清单行数', len(rows), '10.21.xls / Sheet1'])
ws.append(['唯一成品编码数', len(seen), ''])
for k in ['已导入-独立商品', '已导入-独立商品(同时是PIN位)', '已导入-商品匹配·PIN位已建',
          '已导入-商品匹配·基础型号', '已导入-商品匹配·变体未建PIN位', '已导入-补充匹配',
          '未导入-仅作PIN位', '未找到']:
    ws.append([k, uniq.get(k, 0), ''])
imp = sum(uniq.get(k, 0) for k in ['已导入-独立商品', '已导入-独立商品(同时是PIN位)', '已导入-商品匹配·PIN位已建',
                                   '已导入-商品匹配·基础型号', '已导入-商品匹配·变体未建PIN位',
                                   '已导入-补充匹配'])
ws.append(['已导入合计', imp, ''])
ws.append(['疑似匹配(需人工确认)', sum(1 for r in rows if r.get('suspect')), '未命中但编辑距离≤2，见「疑似匹配」'])
ws.append([])
ws.append(['通道命中数', '', ''])
for ch in ['通道1', '通道2', '通道3', '通道4']:
    ws.append([ch, sum(1 for r in rows if r['chan'] == ch), ''])
ws.append(['补充匹配', sum(1 for r in rows if r['chan'].startswith('补充-')), ''])
ws.append([])
ws.append(['匹配规则', '', ''])
for a, b in [('快路径1 精确', 'SKU / PIN 位料号完全相同（忽略大小写）'),
             ('快路径2 规范化', '去空格、分隔符、不可见字符后相同'),
             ('通道1 canon+mask', '字母逐字符/数字整段/符号单列；数字段→#；模板任一段连续字母可作通配（料号该位必须是数字）；名称门控'),
             ('通道2 family 正则', 'N→数字、N 后字母可变、X→任意段（前横线可省）、尾 G/W 可选、a/b 二选一（保留公共前缀，如 HYC57M/F 解析为 HYC57(M|F)）；多命中取字面量最多'),
             ('通道3 前缀族', '模板首个 N/X 前字面前缀（≥12、不含 /）；余下为空或 ≤8 字符短变体码；取最长前缀'),
             ('通道4 名称兜底', '模板首个 X 前前缀（≥3）+ 源名称包含商品名'),
             ('补充匹配（四通道后兜底）', '四通道没命中时兜底：型号族、XX/X/N 占位符、去括号、前后缀（品牌前缀/后缀）、O↔0 形近字符、非HYC 中间包含'),
             ('人工筛选覆盖', 'MLD-FPC-* 31 条按 2026-10-22 人工确认结果指定 HYC 系列（同规格存在多个系列，规则无法唯一判定）')]:
    ws.append([a, '', b])
ws.append([])
ws.append(['数据来源', '', 'nshop_tp8_v2：sp_goods(sku,pin) + sp_seller；匹配器移植自旧站 PinPriceService'])
ws.append(['生成时间', datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'), ''])
for i, w in enumerate([26, 12, 100], 1): ws.column_dimensions[get_column_letter(i)].width = w

def subset(title, pred, mapper, widths):
    ws = wb.create_sheet(title)
    ws.append(mapper['head'])
    for r in rows:
        if pred(r): ws.append(mapper['row'](r))
    style(ws, widths)

subset('已导入商品', lambda r: r['status'].startswith('已导入'),
       {'head': ['Excel行号', '序号', '成品编码', '客户品名', '销售最高价', '比对结果', '匹配方式', '变体名',
                 '商品ID', '商品SKU', '商品名称', '卖家(简码 名称)', '已有PIN位料号'],
        'row': lambda r: [r['row'], r['no'], r['code'], r['name'], r['price'], r['status'],
                          r['chan'] or r['sku_tier'], r['var'],
                          '；'.join(g['id'] for g in (r['sku_g'] or r['chan_g'])[:10]),
                          '；'.join(g['sku'] for g in (r['sku_g'] or r['chan_g'])[:10]),
                          '；'.join(g['name'] for g in (r['sku_g'] or r['chan_g'])[:10])[:300],
                          '；'.join(sorted(set(slabel(g['seller']) for g in (r['sku_g'] or r['chan_g']))))[:300],
                          '；'.join(p['no'] for g in (r['sku_g'] or r['chan_g'])[:10] for p in g['pins'][:20])[:400]]},
       [9, 7, 26, 38, 11, 30, 14, 16, 14, 30, 40, 30, 46])


subset('未找到', lambda r: r['status'] == '未找到',
       {'head': ['Excel行号', '序号', '成品编码', '客户品名', '包装单位', '包装数量', '销售最高价', '成本单价', '备注'],
        'row': lambda r: [r['row'], r['no'], r['code'], r['name'], r['unit'], r['qty'], r['price'], r['cost'], r['note']]},
       [9, 7, 30, 46, 10, 10, 11, 10, 24])


ws = wb.create_sheet('商品PIN位一览')
ws.append(['商品ID', '商品SKU', '商品名称', '卖家(简码 名称)', 'PIN位总数', 'PIN位名称列表', 'PIN位料号列表', '命中本清单的PIN位数'])
matched = set()
for r in rows:
    for g, p in r['pin_p']:
        matched.add(p['no'].upper())
for g in sorted(goods.values(), key=lambda x: int(x['id'])):
    if not g['pins']: continue
    ws.append([g['id'], g['sku'], g['name'], slabel(g['seller']), len(g['pins']),
               '；'.join(p['name'] for p in g['pins']), '；'.join(p['no'] for p in g['pins']),
               sum(1 for p in g['pins'] if p['no'].upper() in matched)])
style(ws, [10, 34, 44, 28, 10, 34, 50, 14])

wb.save(OUT)
print('已写入', OUT)
