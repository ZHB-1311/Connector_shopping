# -*- coding: utf-8 -*-
"""比对客户清单(10.21.xls) 的成品编码 与 nshop_tp8_v2.sp_goods.sku / sp_goods.pin[].no"""
import re, json, collections, datetime
import xlrd
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill, Border, Side
from openpyxl.utils import get_column_letter

SRC = r"C:\Users\Administrator\Desktop\excel\10.21.xls"
OUT = r"C:\Users\Administrator\Desktop\excel\10.21_SKU与PIN位比对结果.xlsx"
BASE = r"D:\cs\newdzyjzj.com"

def norm(x):
    return re.sub(r'[^0-9A-Z]', '', (x or '').upper())

# ---------- 读 Excel ----------
wb0 = xlrd.open_workbook(SRC)
sh = wb0.sheet_by_index(0)
# 表头在第 5 行(0基)，数据从第 6 行开始
HEADER_ROW = 5
cols = {}
for c in range(sh.ncols):
    v = str(sh.cell_value(HEADER_ROW, c)).strip()
    if v:
        cols[v] = c
print("表头:", cols)
C_NO, C_CODE, C_NAME = cols.get('序号', 1), cols.get('成品编码', 2), cols.get('客户品名', 3)
C_UNIT, C_QTY, C_PRICE = cols.get('包装单位', 4), cols.get('包装数量', 5), cols.get('销售最高价', 6)
C_COST = cols.get('成本单价', 7)

excel_rows = []
for r in range(HEADER_ROW + 1, sh.nrows):
    code = str(sh.cell_value(r, C_CODE)).strip()
    if not code:
        continue
    def cv(ci):
        v = sh.cell_value(r, ci) if ci is not None and ci < sh.ncols else ''
        if isinstance(v, float) and v.is_integer():
            v = int(v)
        return v
    excel_rows.append({
        'row': r + 1,
        'no': cv(C_NO), 'code': code, 'name': cv(C_NAME),
        'unit': cv(C_UNIT), 'qty': cv(C_QTY), 'price': cv(C_PRICE), 'cost': cv(C_COST),
    })

# ---------- 读 sellers ----------
sellers = {}
with open(BASE + r'\.tmp_seller.tsv', encoding='utf-8', errors='replace') as f:
    for line in f:
        p = line.rstrip('\n').split('\t')
        if len(p) >= 3:
            sellers[p[0]] = (p[1], p[2])

def seller_label(sid):
    if sid in sellers:
        return '%s %s' % (sellers[sid][0], sellers[sid][1])
    return sid

# ---------- 读 goods ----------
goods_by_sku = collections.defaultdict(list)   # upper sku -> rows
goods_by_norm = collections.defaultdict(list)  # norm sku -> rows
goods_by_id = {}
with open(BASE + r'\.tmp_goods2.tsv', encoding='utf-8', errors='replace') as f:
    for line in f:
        p = line.rstrip('\n').split('\t')
        if len(p) < 6:
            continue
        rec = {'id': p[0], 'sku': p[1], 'seller': p[2], 'is_del': p[3], 'status': p[4], 'name': p[5]}
        goods_by_id[rec['id']] = rec
        goods_by_sku[rec['sku'].strip().upper()].append(rec)
        goods_by_norm[norm(rec['sku'])].append(rec)

# ---------- 读 pin ----------
goods_pins = {}            # goods id -> [ {name,no} ]
pin_index = collections.defaultdict(list)  # upper no -> [(goods, pin)]
pin_index_norm = collections.defaultdict(list)
with open(BASE + r'\.tmp_pin2.tsv', encoding='utf-8', errors='replace') as f:
    for line in f:
        p = line.rstrip('\n').split('\t')
        if len(p) < 5:
            continue
        try:
            arr = json.loads(p[4])
        except Exception:
            continue
        if not isinstance(arr, list):
            continue
        lst = []
        for it in arr:
            if isinstance(it, dict) and str(it.get('no', '')).strip():
                pin = {'name': str(it.get('name', '')).strip(), 'no': str(it.get('no', '')).strip()}
                lst.append(pin)
                pin_index[pin['no'].upper()].append((p[0], p[1], p[2], pin))
                pin_index_norm[norm(pin['no'])].append((p[0], p[1], p[2], pin))
        if lst:
            goods_pins[p[0]] = lst

print('excel 行:', len(excel_rows), '走商品:', len(goods_by_sku), '含PIN商品:', len(goods_pins),
      'PIN位:', sum(len(v) for v in goods_pins.values()))

# ---------- 比对 ----------
for er in excel_rows:
    code = er['code']
    up = code.upper()
    nm = norm(code)
    sku_hits = []
    pin_hits = []
    method = ''
    if up in goods_by_sku:
        sku_hits = goods_by_sku[up]
        method = '精确SKU'
    elif nm and nm in goods_by_norm:
        sku_hits = goods_by_norm[nm]
        method = 'SKU(忽略大小写/空格)'
    if up in pin_index:
        pin_hits = pin_index[up]
        pmethod = 'PIN位料号'
    elif nm and nm in pin_index_norm:
        pin_hits = pin_index_norm[nm]
        pmethod = 'PIN位料号(忽略大小写/空格)'
    else:
        pmethod = ''
    er['sku_hits'] = sku_hits
    er['pin_hits'] = pin_hits
    er['method'] = method
    er['pmethod'] = pmethod
    if sku_hits and pin_hits:
        er['status'] = '已导入商品(同时是PIN位)'
    elif sku_hits:
        er['status'] = '已导入商品'
    elif pin_hits:
        er['status'] = '未导入商品-仅作PIN位'
    else:
        er['status'] = '未找到'

cnt = collections.Counter(er['status'] for er in excel_rows)
uniq = collections.Counter()
seen = set()
for er in excel_rows:
    if er['code'].upper() in seen:
        continue
    seen.add(er['code'].upper())
    uniq[er['status']] += 1
print('按行:', dict(cnt))
print('按唯一编码:', dict(uniq))

# ---------- 写 Excel ----------
wb = Workbook()
thin = Side(style='thin', color='D9D9D9')
border = Border(left=thin, right=thin, top=thin, bottom=thin)
head_fill = PatternFill('solid', fgColor='1F4E78')
head_font = Font(bold=True, color='FFFFFF')
status_fill = {
    '已导入商品': PatternFill('solid', fgColor='E2EFDA'),
    '已导入商品(同时是PIN位)': PatternFill('solid', fgColor='DDEBF7'),
    '未导入商品-仅作PIN位': PatternFill('solid', fgColor='FFF2CC'),
    '未找到': PatternFill('solid', fgColor='FCE4E4'),
}

def style_sheet(ws, widths, freeze='A2'):
    for i, w in enumerate(widths, 1):
        ws.column_dimensions[get_column_letter(i)].width = w
    for c in ws[1]:
        c.fill = head_fill
        c.font = head_font
        c.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)
    ws.freeze_panes = freeze
    ws.auto_filter.ref = ws.dimensions
    for row in ws.iter_rows(min_row=2):
        for c in row:
            c.border = border
            c.alignment = Alignment(vertical='center', wrap_text=False)

# --- 汇总 ---
ws = wb.active
ws.title = '汇总'
ws.append(['项目', '数量', '说明'])
ws.append(['客户清单行数', len(excel_rows), '源文件 10.21.xls / Sheet1'])
ws.append(['唯一成品编码数', len(seen), '有 1 个编码重复出现'])
for k in ['已导入商品', '已导入商品(同时是PIN位)', '未导入商品-仅作PIN位', '未找到']:
    ws.append([k, uniq.get(k, 0), ''])
ws.append([])
ws.append(['库内统计', '', ''])
ws.append(['sp_goods 总商品数', len(goods_by_id), 'nshop_tp8_v2'])
ws.append(['sp_goods 不同 SKU 数', len(goods_by_sku), ''])
ws.append(['含 PIN 位商品数', len(goods_pins), 'pin 字段 JSON 数组非空'])
ws.append(['PIN 位总数', sum(len(v) for v in goods_pins.values()), ''])
ws.append(['不同 PIN 位料号数', len(pin_index), ''])
ws.append([])
ws.append(['口径说明', '', ''])
ws.append(['状态=已导入商品', '', '清单编码能在 sp_goods.sku 中找到（含忽略大小写/空格的次级匹配）'])
ws.append(['状态=未导入商品-仅作PIN位', '', '清单编码不是独立商品，但等于某个商品 pin 数组里某项的 no'])
ws.append(['状态=未找到', '', 'sku 与 pin.no 都没有命中'])
ws.append(['来源', '', 'sp_seller + sp_goods(sku,pin) @ nshop_tp8_v2（mysql8-new:3307）'])
ws.append(['生成时间', datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'), ''])
for i, w in enumerate([26, 14, 78], 1):
    ws.column_dimensions[get_column_letter(i)].width = w
for c in ws[1]:
    c.fill = head_fill
    c.font = head_font
    c.alignment = Alignment(horizontal='center')
for row in ws.iter_rows(min_row=2):
    for c in row:
        c.alignment = Alignment(vertical='center', wrap_text=False)

# --- 比对明细 ---
ws = wb.create_sheet('比对明细')
HEAD = ['Excel行号', '序号', '成品编码', '客户品名', '包装单位', '包装数量', '销售最高价', '成本单价',
        '比对结果', 'SKU匹配方式', '匹配商品数', '商品ID', '商品SKU', '商品名称', '卖家ID', '卖家(简码 名称)',
        'PIN位名称', 'PIN位所属商品ID', 'PIN位所属商品SKU', 'PIN位所属商品名称', 'PIN位所属商品卖家']
ws.append(HEAD)
for er in excel_rows:
    sh_ = er['sku_hits']
    ph = er['pin_hits']
    pin_names = '；'.join(sorted(set(x[3]['name'] for x in ph)))
    ws.append([
        er['row'], er['no'], er['code'], er['name'], er['unit'], er['qty'], er['price'], er['cost'],
        er['status'], er['method'] or er['pmethod'], len(sh_),
        '；'.join(sorted(set(r['id'] for r in sh_))),
        '；'.join(sorted(set(r['sku'] for r in sh_))),
        '；'.join(sorted(set(r['name'] for r in sh_)))[:300],
        '；'.join(sorted(set(r['seller'] for r in sh_))),
        '；'.join(sorted(set(seller_label(r['seller']) for r in sh_))),
        pin_names,
        '；'.join(sorted(set(x[0] for x in ph))),
        '；'.join(sorted(set(x[1] for x in ph))),
        '；'.join(sorted(set(goods_by_id.get(x[0], {}).get('name', '') for x in ph)))[:300],
        '；'.join(sorted(set(seller_label(x[2]) for x in ph))),
    ])
style_sheet(ws, [9, 7, 26, 42, 10, 10, 11, 10, 22, 18, 10, 12, 30, 42, 8, 26, 16, 16, 30, 42, 26])
for row in ws.iter_rows(min_row=2):
    fill = status_fill.get(row[8].value)
    if fill:
        for c in row:
            c.fill = fill

# --- 已导入商品 ---
ws = wb.create_sheet('已导入商品')
ws.append(['Excel行号', '序号', '成品编码', '客户品名', '包装单位', '包装数量', '销售最高价', '成本单价',
           '匹配方式', '商品ID', '商品SKU', '商品名称', '卖家ID', '卖家(简码 名称)', '是否同时为PIN位料号'])
for er in excel_rows:
    if not er['status'].startswith('已导入商品'):
        continue
    ws.append([er['row'], er['no'], er['code'], er['name'], er['unit'], er['qty'], er['price'], er['cost'],
               er['method'],
               '；'.join(sorted(set(r['id'] for r in er['sku_hits']))),
               '；'.join(sorted(set(r['sku'] for r in er['sku_hits']))),
               '；'.join(sorted(set(r['name'] for r in er['sku_hits'])))[:300],
               '；'.join(sorted(set(r['seller'] for r in er['sku_hits']))),
               '；'.join(sorted(set(seller_label(r['seller']) for r in er['sku_hits']))),
               '是' if er['pin_hits'] else '否'])
style_sheet(ws, [9, 7, 26, 42, 10, 10, 11, 10, 18, 12, 30, 42, 8, 26, 14])

# --- 仅PIN位 ---
ws = wb.create_sheet('未导入-仅作PIN位')
ws.append(['Excel行号', '序号', '成品编码', '客户品名', '包装单位', '包装数量', '销售最高价', '成本单价',
           'PIN位名称', 'PIN位所属商品ID', 'PIN位所属商品SKU', 'PIN位所属商品名称', '卖家(简码 名称)'])
for er in excel_rows:
    if not er['status'].startswith('未导入商品-仅作PIN位'):
        continue
    seen_g = set()
    for (gid, gsku, gseller, pin) in er['pin_hits']:
        if gid in seen_g:
            continue
        seen_g.add(gid)
        rec = goods_by_id.get(gid, {})
        ws.append([er['row'], er['no'], er['code'], er['name'], er['unit'], er['qty'], er['price'], er['cost'],
                   pin['name'], gid, gsku, rec.get('name', ''), seller_label(gseller)])
style_sheet(ws, [9, 7, 26, 42, 10, 10, 11, 10, 14, 14, 30, 42, 26])

# --- 完全未找到 ---
ws = wb.create_sheet('未找到')
ws.append(['Excel行号', '序号', '成品编码', '客户品名', '包装单位', '包装数量', '销售最高价', '成本单价'])
for er in excel_rows:
    if er['status'] == '未找到':
        ws.append([er['row'], er['no'], er['code'], er['name'], er['unit'], er['qty'], er['price'], er['cost']])
style_sheet(ws, [9, 7, 30, 48, 10, 10, 11, 10])

# --- 商品PIN位一览 ---
ws = wb.create_sheet('商品PIN位一览')
ws.append(['商品ID', '商品SKU', '商品名称', '卖家ID', '卖家(简码 名称)', 'PIN位总数',
           'PIN位名称列表', 'PIN位料号列表', '命中本清单的PIN位数'])
matched_pin = set()
for er in excel_rows:
    for (gid, gsku, gseller, pin) in er['pin_hits']:
        matched_pin.add(pin['no'].upper())
for gid, plist in sorted(goods_pins.items(), key=lambda kv: int(kv[0])):
    g = goods_by_id.get(gid)
    if not g:
        continue
    ws.append([gid, g['sku'], g['name'], g['seller'], seller_label(g['seller']), len(plist),
               '；'.join(p['name'] for p in plist),
               '；'.join(p['no'] for p in plist),
               sum(1 for p in plist if p['no'].upper() in matched_pin)])
style_sheet(ws, [10, 34, 46, 8, 30, 10, 36, 50, 14])

wb.save(OUT)
print('已写入:', OUT)
