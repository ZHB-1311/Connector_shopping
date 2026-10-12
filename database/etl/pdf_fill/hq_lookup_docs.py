# -*- coding: utf-8 -*-
"""批量查询华秋商品的数据手册(docUrl)链接。
用法: python hq_lookup_docs.py <in.tsv> <out.tsv>
in.tsv 每行: id<TAB>sku<TAB>rsku(带竖线)<TAB>Product_Source
out.tsv 每行: id<TAB>sku<TAB>code<TAB>docUrl<TAB>detailUrl<TAB>goodsName<TAB>goodsDesc
"""
import sys, os, io, json, time, urllib.request

BASE = os.environ.get('HQ_BASE', r'C:\Users\Administrator\AppData\Local\Temp\hqpdf')
COOKIE = io.open(os.path.join(BASE, 'cookie.txt'), encoding='utf-8').read().strip()
UA = ('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
      '(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36')
HDR = {
    'Content-Type': 'application/json',
    'Origin': 'https://www.hqchip.com',
    'Referer': 'https://www.hqchip.com/search.html',
    'User-Agent': UA,
    'Cookie': COOKIE,
}
API = 'https://search.hqchip.com/search/v1/goods'


def search(kw):
    body = json.dumps({'keyword': kw, 'page': 1, 'limit': 20}).encode('utf-8')
    req = urllib.request.Request(API, data=body, headers=HDR, method='POST')
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def pick(j, code):
    for g in ((j.get('result') or {}).get('goodsList') or []):
        if str(g.get('erpGoodsSn') or '').strip() == code:
            return g
    return None


IN, OUT = sys.argv[1], sys.argv[2]
rows = []
for line in io.open(IN, encoding='utf-8'):
    line = line.rstrip('\n')
    if not line:
        continue
    p = line.split('\t')
    rows.append(p)

res = []
for p in rows:
    gid, sku, rsku = p[0], p[1], p[2]
    code = rsku.strip().strip('|')
    kw = sku or code
    try:
        j = search(kw)
        g = pick(j, code)
        if g is None:
            res.append([gid, sku, code, '', '', '', 'NOMATCH'])
            print('NOMATCH', gid, sku, code, flush=True)
        else:
            doc = g.get('docUrl') or ''
            if doc.startswith('//'):
                doc = 'https:' + doc
            elif doc.startswith('http://'):
                doc = 'https://' + doc[7:]
            res.append([gid, sku, code, doc, g.get('detailUrl', ''),
                        g.get('goodsName', ''), g.get('goodsDesc', '')])
            print('OK', gid, sku, code, doc, '|', g.get('goodsDesc', ''), flush=True)
    except Exception as e:
        res.append([gid, sku, code, '', '', '', 'ERR:%s' % type(e).__name__])
        print('ERR', gid, sku, type(e).__name__, e, flush=True)
    time.sleep(1.0)

with io.open(OUT, 'w', encoding='utf-8', newline='\n') as f:
    for r in res:
        f.write('\t'.join(x.replace('\t', ' ') for x in r) + '\n')
print('done ->', OUT, len(res))
