# -*- coding: utf-8 -*-
"""
比对 客户清单(10.21.xls) 的成品编码 与 nshop_tp8_v2:
  sp_goods.sku / sp_goods.pin[].no   （配合 sp_seller 补卖家名称）

匹配层级（由严到宽）：
  1 精确        —— 字符串完全相同（忽略大小写）
  2 规范化      —— 去掉空格/分隔符/不可见字符后相同（库里有 "MLD-MICRO SIM-01A" 这类写法）
  3 型号族      —— 清单是基础型号，库里是 "基础型号-变体段"（如 HYC242-USBA04-630 → HYC242-USBA04-630-XX）
  4 占位符      —— 库里用 X/N 当变体占位符（xx / xxx / 2XX / JNS2XN），按通配比对
"""
import re, json, collections, datetime, difflib
import xlrd
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill, Border, Side
from openpyxl.utils import get_column_letter

SRC = r"C:\Users\Administrator\Desktop\excel\10.21.xls"
OUT = r"C:\Users\Administrator\Desktop\excel\10.21_SKU与PIN位比对结果.xlsx"
BASE = r"D:\cs\newdzyjzj.com"
HEADER_ROW = 5

def norm(x):
    return re.sub(r'[^0-9A-Z]', '', (x or '').upper())

def toks(x):
    return [t for t in re.split(r'[-/\s\u2010-\u2015]+', (x or '').upper()) if t]

# ---------- 读清单 ----------
wb0 = xlrd.open_workbook(SRC)
sh = wb0.sheet_by_index(0)
cols = {}
for c in range(sh.ncols):
    v = str(sh.cell_value(HEADER_ROW, c)).strip()
    if v: cols[v] = c
C_NO, C_CODE, C_NAME = cols.get('序号', 1), cols.get('成品编码', 2), cols.get('客户品名', 3)
C_UNIT, C_QTY = cols.get('包装单位', 4), cols.get('包装数量', 5)
C_PRICE, C_COST = cols.get('销售最高价', 6), cols.get('成本单价', 7)

excel_rows = []
for r in range(HEADER_ROW + 1, sh.nrows):
    code = str(sh.cell_value(r, C_CODE)).strip()
    if not code: continue
    def cv(ci):
        v = sh.cell_value(r, ci) if ci is not None and ci < sh.ncols else ''
        if isinstance(v, float) and v.is_integer(): v = int(v)
        return v
    excel_rows.append({'row': r + 1, 'no': cv(C_NO), 'code': code, 'name': cv(C_NAME),
                       'unit': cv(C_UNIT), 'qty': cv(C_QTY), 'price': cv(C_PRICE), 'cost': cv(C_COST)})

# ---------- 卖家 ----------
sellers = {}
with open(BASE + r'\.zcode\tmp\seller_dump.tsv', encoding='utf-8', errors='replace') as f:
    for line in f:
        p = line.rstrip('\n').split('\t')
        if len(p) >= 3: sellers[p[0]] = (p[1], p[2])

def seller_label(sid):
    return '%s %s' % sellers[sid] if sid in sellers else sid

# ---------- 商品 ----------
goods = []                 # {id,sku,seller,is_del,status,name,pins[]}
goods_by_id = {}
with open(BASE + r'\.zcode\tmp\goods_dump.tsv', encoding='utf-8', errors='replace') as f:
    for line in f:
        p = line.rstrip('\n').split('\t')
        if len(p) < 7: continue
        pins = []
        try: arr = json.loads(p[6])
        except Exception: arr = []
        if isinstance(arr, list):
            for it in arr:
                if isinstance(it, dict) and str(it.get('no', '')).strip():
                    pins.append({'name': str(it.get('name', '')).strip(), 'no': str(it.get('no', '')).strip()})
        g = {'id': p[0], 'sku': p[1], 'seller': p[2], 'is_del': p[3], 'status': p[4], 'name': p[5], 'pins': pins}
        goods.append(g); goods_by_id[g['id']] = g

# ---------- 索引 ----------
S_exact = collections.defaultdict(list); S_norm = collections.defaultdict(list)
P_exact = collections.defaultdict(list); P_norm = collections.defaultdict(list)
for g in goods:
    S_exact[g['sku'].strip().upper()].append(g)
    S_norm[norm(g['sku'])].append(g)
    for pin in g['pins']:
        rec = (g, pin)
        P_exact[pin['no'].upper()].append(rec)
        P_norm[norm(pin['no'])].append(rec)

def build_fam_index(keys):
    idx = collections.defaultdict(list)
    for k in keys:
        kt = toks(k)
        for cut in (len(kt) - 1, len(kt) - 2):
            if cut < 2: continue
            extra = kt[cut:]
            if len(extra) <= 2 and all(len(e) <= 5 for e in extra):
                idx[tuple(kt[:cut])].append(k)
    return idx
S_fam = build_fam_index(list(S_exact.keys()))
P_fam = build_fam_index(list(P_exact.keys()))

S_len = collections.defaultdict(list); P_len = collections.defaultdict(list)
for n in S_norm: S_len[len(n)].append(n)
for n in P_norm: P_len[len(n)].append(n)

def wild_match(a, bb, maxd=4, minlit=6):
    if len(a) != len(bb): return -1
    d = 0; lit = 0
    for x, y in zip(a, bb):
        if x == y: lit += 1; continue
        if x in 'XN' or y in 'XN': d += 1; continue
        return -1
    return d if 0 < d <= maxd and lit >= minlit else -1

def wild_codes(nc, lenmap, normmap):
    out = []
    for n in lenmap.get(len(nc), []):
        if wild_match(nc, n) > 0: out.extend(normmap[n])
    return out

# ---------- 逐条匹配 ----------
def match_code(code):
    up, nc = code.upper(), norm(code)
    out = {}
    # --- sku ---
    if up in S_exact:            out['sku'] = ('精确', S_exact[up])
    elif nc in S_norm:           out['sku'] = ('规范化', S_norm[nc])
    else:
        fam = S_fam.get(tuple(toks(code)))
        if fam:                  out['sku'] = ('型号族', [g for k in fam for g in S_exact[k]])
        else:
            w = wild_codes(nc, S_len, S_norm)
            if w:                out['sku'] = ('占位符', w)
    # --- pin ---
    if up in P_exact:            out['pin'] = ('精确', P_exact[up])
    elif nc in P_norm:           out['pin'] = ('规范化', P_norm[nc])
    else:
        fam = P_fam.get(tuple(toks(code)))
        if fam:                  out['pin'] = ('型号族', [r for k in fam for r in P_exact[k]])
        else:
            w = wild_codes(nc, P_len, P_norm)
            if w:                out['pin'] = ('占位符', w)
    return out

STATUS_FILL = {
    '已导入-独立商品': 'E2EFDA',
    '已导入-独立商品(同时是PIN位)': 'DDEBF7',
    '已导入-型号族+PIN位': 'D9EAD3',
    '已导入-型号族': 'EDF3E1',
    '已导入-型号族(变体未建PIN位)': 'FFE699',
    '未导入-仅作PIN位': 'FFF2CC',
    '未找到': 'FCE4E4',
}

def uniq_goods(recs):
    seen, out = set(), []
    for g in recs:
        if g['id'] not in seen:
            seen.add(g['id']); out.append(g)
    return out

def uniq_pins(recs):
    seen, out = set(), []
    for g, pin in recs:
        key = (g['id'], pin['no'].upper())
        if key not in seen:
            seen.add(key); out.append((g, pin))
    return out

for er in excel_rows:
    m = match_code(er['code'])
    sku_tier, sku_recs = m.get('sku', ('', []))
    pin_tier, pin_recs = m.get('pin', ('', []))
    sku_g, pin_p = uniq_goods(sku_recs), uniq_pins(pin_recs)
    er.update(sku_tier=sku_tier, pin_tier=pin_tier, sku_g=sku_g, pin_p=pin_p)
    if sku_g and pin_p:
        er['status'] = '已导入-独立商品(同时是PIN位)' if sku_tier in ('精确', '规范化') else '已导入-型号族+PIN位'
    elif sku_g:
        if sku_tier in ('型号族', '占位符'):
            if sku_tier == '占位符':
                er['status'] = '已导入-型号族(变体未建PIN位)'
            else:
                er['status'] = '已导入-型号族'
        else:
            er['status'] = '已导入-独立商品'
    elif pin_p:
        er['status'] = '未导入-仅作PIN位'
    else:
        er['status'] = '未找到'
    # 变体 PIN 位状态
    if not sku_g and pin_p:
        er['var'] = '仅PIN位料号'
    elif sku_tier == '占位符':
        er['var'] = '已建PIN位' if pin_p else '无对应PIN位'
    elif sku_tier == '型号族':
        er['var'] = '基础型号(含%d个PIN位)' % len(pin_p) if pin_p else '基础型号(无PIN位)'
    elif pin_p:
        er['var'] = '已建PIN位'
    else:
        er['var'] = '-'

cnt_all = collections.Counter(er['status'] for er in excel_rows)
seen = set(); cnt_uniq = collections.Counter()
for er in excel_rows:
    if er['code'].upper() in seen: continue
    seen.add(er['code'].upper()); cnt_uniq[er['status']] += 1
print('按唯一编码:', dict(cnt_uniq))

# ---------- 疑似匹配（未命中的再做近似，供人工确认） ----------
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

S_by_pre = collections.defaultdict(set); S_by_suf = collections.defaultdict(set)
for n in S_norm:
    S_by_pre[n[:6]].add(n); S_by_suf[n[-6:]].add(n)
P_by_pre = collections.defaultdict(set); P_by_suf = collections.defaultdict(set)
for n in P_norm:
    P_by_pre[n[:6]].add(n); P_by_suf[n[-6:]].add(n)

suspects = []
for er in excel_rows:
    if er['status'] != '未找到': continue
    nc = norm(er['code'])
    cands = set()
    for idx, pre in ((S_by_pre, nc[:6]), (S_by_suf, nc[-6:])): cands |= idx.get(pre, set())
    for idx, pre in ((P_by_pre, nc[:6]), (P_by_suf, nc[-6:])): cands |= idx.get(pre, set())
    scored = []
    for c in cands:
        d = lev(nc, c)
        if d <= 2:
            scored.append((d, c))
    scored.sort()
    if not scored: continue
    er['suspect'] = scored[:3]
    suspects.append(er)

# ---------- 写 Excel ----------
wb = Workbook()
thin = Side(style='thin', color='D9D9D9')
border = Border(left=thin, right=thin, top=thin, bottom=thin)
head_fill = PatternFill('solid', fgColor='1F4E78')
head_font = Font(bold=True, color='FFFFFF')

def style_sheet(ws, widths):
    for i, w in enumerate(widths, 1):
        ws.column_dimensions[get_column_letter(i)].width = w
    for c in ws[1]:
        c.fill = head_fill; c.font = head_font
        c.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)
    ws.freeze_panes = 'A2'
    ws.auto_filter.ref = ws.dimensions
    for row in ws.iter_rows(min_row=2):
        for c in row:
            c.border = border
            c.alignment = Alignment(vertical='center')

# 汇总
ws = wb.active; ws.title = '汇总'
ws.append(['项目', '数量', '说明'])
ws.append(['清单行数', len(excel_rows), '10.21.xls / Sheet1（数据自第 7 行起）'])
ws.append(['唯一成品编码数', len(seen), ''])
for k in ['已导入-独立商品', '已导入-独立商品(同时是PIN位)', '已导入-型号族+PIN位', '已导入-型号族',
          '已导入-型号族(变体未建PIN位)', '未导入-仅作PIN位', '未找到']:
    ws.append([k, cnt_uniq.get(k, 0), ''])
imp = sum(cnt_uniq.get(k, 0) for k in ['已导入-独立商品', '已导入-独立商品(同时是PIN位)',
                                       '已导入-型号族+PIN位', '已导入-型号族', '已导入-型号族(变体未建PIN位)'])
ws.append(['已导入合计', imp, '含型号族/占位符补匹配'])
ws.append(['其中靠型号族/占位符补回', cnt_uniq.get('已导入-型号族+PIN位', 0) + cnt_uniq.get('已导入-型号族', 0)
           + cnt_uniq.get('已导入-型号族(变体未建PIN位)', 0),
           '精确/规范化匹配不到，按库内 XX/X/N 占位符与“基础型号-变体段”补回'])
ws.append(['疑似匹配(需人工确认)', len(suspects), '未命中但与库内编码编辑距离≤2，见「疑似匹配」页'])
ws.append([])
ws.append(['库内统计', '', ''])
ws.append(['sp_goods 商品数', len(goods), ''])
ws.append(['不同 SKU 数', len(S_exact), ''])
ws.append(['含 PIN 位商品数', sum(1 for g in goods if g['pins']), 'pin 字段 JSON 数组非空'])
ws.append(['PIN 位总数', sum(len(g['pins']) for g in goods), ''])
ws.append(['不同 PIN 位料号数', len(P_exact), ''])
ws.append([])
ws.append(['匹配规则', '', ''])
for a, bb in [('1 精确', 'SKU / PIN 位料号完全相同（忽略大小写）'),
              ('2 规范化', '去除空格、分隔符、不可见字符后相同'),
              ('3 型号族', '清单是基础型号，库内为“基础型号-变体段”（HYC242-USBA04-630 → HYC242-USBA04-630-XX）'),
              ('4 占位符', '库内用 X/N 作变体位（XX、XXX、2XX、JNS2XN）时按通配比对'),
              ('变体PIN位状态', '型号族命中且清单带具体变体时，判断该变体是否已建为 PIN 位')]:
    ws.append([a, '', bb])
ws.append([])
ws.append(['数据来源', '', 'nshop_tp8_v2：sp_goods(sku, pin) + sp_seller（docker mysql8-new:3307）'])
ws.append(['生成时间', datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'), ''])
for i, w in enumerate([28, 12, 90], 1): ws.column_dimensions[get_column_letter(i)].width = w
for c in ws[1]:
    c.fill = head_fill; c.font = head_font; c.alignment = Alignment(horizontal='center')

# 比对明细
DETAIL_HEAD = ['Excel行号', '序号', '成品编码', '客户品名', '包装单位', '包装数量', '销售最高价', '成本单价',
               '比对结果', 'SKU匹配层级', 'PIN匹配层级', '变体PIN位状态', '匹配商品数',
               '商品ID', '商品SKU', '商品名称', '卖家ID', '卖家(简码 名称)',
               'PIN位名称', 'PIN位料号', 'PIN位所属商品ID', 'PIN位所属商品SKU', 'PIN位所属商品名称']
ws = wb.create_sheet('比对明细')
ws.append(DETAIL_HEAD)
for er in excel_rows:
    ws.append([
        er['row'], er['no'], er['code'], er['name'], er['unit'], er['qty'], er['price'], er['cost'],
        er['status'], er['sku_tier'] or er['pin_tier'], er['pin_tier'], er['var'], len(er['sku_g']),
        '；'.join(g['id'] for g in er['sku_g'][:10]),
        '；'.join(g['sku'] for g in er['sku_g'][:10]),
        '；'.join(g['name'] for g in er['sku_g'][:10])[:300],
        '；'.join(sorted(set(g['seller'] for g in er['sku_g']))[:10]),
        '；'.join(sorted(set(seller_label(g['seller']) for g in er['sku_g'])))[:300],
        '；'.join(p['name'] for g, p in er['pin_p'][:10]),
        '；'.join(p['no'] for g, p in er['pin_p'][:10]),
        '；'.join(sorted(set(g['id'] for g, p in er['pin_p']))[:10]),
        '；'.join(sorted(set(g['sku'] for g, p in er['pin_p']))[:10]),
        '；'.join(sorted(set(g['name'] for g, p in er['pin_p'])))[:300],
    ])
style_sheet(ws, [9, 7, 26, 38, 10, 10, 11, 10, 24, 14, 14, 20, 10, 12, 30, 40, 8, 26, 14, 34, 14, 30, 40])
for row in ws.iter_rows(min_row=2):
    f = STATUS_FILL.get(row[8].value)
    if f:
        fill = PatternFill('solid', fgColor=f)
        for c in row: c.fill = fill

def add_subset(title, pred, head, widths, mapper):
    ws = wb.create_sheet(title)
    ws.append(head)
    for er in excel_rows:
        if pred(er): ws.append(mapper(er))
    style_sheet(ws, widths)
    return ws

add_subset('已导入商品',
           lambda er: er['status'].startswith('已导入'),
           ['Excel行号', '序号', '成品编码', '客户品名', '包装单位', '包装数量', '销售最高价', '成本单价',
            '匹配层级', '变体PIN位状态', '商品ID', '商品SKU', '商品名称', '卖家(简码 名称)', 'PIN位料号'],
           [9, 7, 26, 38, 10, 10, 11, 10, 12, 20, 12, 30, 40, 26, 34],
           lambda er: [er['row'], er['no'], er['code'], er['name'], er['unit'], er['qty'], er['price'], er['cost'],
                       er['sku_tier'] or er['pin_tier'], er['var'],
                       '；'.join(g['id'] for g in er['sku_g'][:10]),
                       '；'.join(g['sku'] for g in er['sku_g'][:10]),
                       '；'.join(g['name'] for g in er['sku_g'][:10])[:300],
                       '；'.join(sorted(set(seller_label(g['seller']) for g in er['sku_g'])))[:300],
                       '；'.join(p['no'] for g, p in er['pin_p'][:10])])

add_subset('未导入-仅作PIN位',
           lambda er: er['status'] == '未导入-仅作PIN位',
           ['Excel行号', '序号', '成品编码', '客户品名', '包装单位', '包装数量', '销售最高价', '成本单价',
            '匹配层级', 'PIN位名称', 'PIN位料号', 'PIN位所属商品ID', 'PIN位所属商品SKU', 'PIN位所属商品名称', '卖家(简码 名称)'],
           [9, 7, 26, 38, 10, 10, 11, 10, 12, 14, 34, 14, 30, 40, 26],
           lambda er: [er['row'], er['no'], er['code'], er['name'], er['unit'], er['qty'], er['price'], er['cost'],
                       er['pin_tier'], '；'.join(p['name'] for g, p in er['pin_p'][:10]),
                       '；'.join(p['no'] for g, p in er['pin_p'][:10]),
                       er['pin_p'][0][0]['id'], er['pin_p'][0][0]['sku'], er['pin_p'][0][0]['name'],
                       seller_label(er['pin_p'][0][0]['seller'])])

add_subset('未找到',
           lambda er: er['status'] == '未找到',
           ['Excel行号', '序号', '成品编码', '客户品名', '包装单位', '包装数量', '销售最高价', '成本单价'],
           [9, 7, 30, 46, 10, 10, 11, 10],
           lambda er: [er['row'], er['no'], er['code'], er['name'], er['unit'], er['qty'], er['price'], er['cost']])

ws = wb.create_sheet('疑似匹配')
ws.append(['Excel行号', '成品编码', '客户品名', '销售最高价', '疑似库内编码', '编辑距离', '所在位置', '匹配商品ID', '匹配商品名称'])
for er in suspects:
    for d, c in er.get('suspect', []):
        ids = [g['id'] for g in S_norm.get(c, [])] + [g['id'] for g, p in P_norm.get(c, [])]
        names = [g['name'] for g in S_norm.get(c, [])] + [g['name'] for g, p in P_norm.get(c, [])]
        where = 'SKU' if c in S_norm else 'PIN位料号'
        ws.append([er['row'], er['code'], er['name'], er['price'], c, d, where,
                   '；'.join(sorted(set(ids))[:5]), '；'.join(sorted(set(names)))[:200]])
style_sheet(ws, [9, 28, 40, 11, 30, 8, 12, 14, 40])

ws = wb.create_sheet('商品PIN位一览')
ws.append(['商品ID', '商品SKU', '商品名称', '卖家(简码 名称)', 'PIN位总数',
           'PIN位名称列表', 'PIN位料号列表', '命中本清单的PIN位数'])
matched_pin = set()
for er in excel_rows:
    for g, p in er['pin_p']:
        matched_pin.add(p['no'].upper())
for g in sorted(goods, key=lambda x: int(x['id'])):
    if not g['pins']: continue
    ws.append([g['id'], g['sku'], g['name'], seller_label(g['seller']), len(g['pins']),
               '；'.join(p['name'] for p in g['pins']),
               '；'.join(p['no'] for p in g['pins']),
               sum(1 for p in g['pins'] if p['no'].upper() in matched_pin)])
style_sheet(ws, [10, 34, 44, 28, 10, 34, 50, 14])

wb.save(OUT)
print('已写入:', OUT)
print('疑似:', len(suspects))
