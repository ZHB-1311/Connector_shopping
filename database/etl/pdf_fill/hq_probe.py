# -*- coding: utf-8 -*-
"""探测华秋商品接口返回结构，找 datasheet/PDF 链接字段。
用法: python hq_probe.py <型号> [erp编号]
"""
import sys, os, io, json, urllib.request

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
kw = sys.argv[1]
code = sys.argv[2] if len(sys.argv) > 2 else ''

body = json.dumps({'keyword': kw, 'page': 1, 'limit': 20}).encode('utf-8')
req = urllib.request.Request('https://search.hqchip.com/search/v1/goods',
                             data=body, headers=HDR, method='POST')
with urllib.request.urlopen(req, timeout=30) as r:
    j = json.load(r)

out = io.open(os.path.join(BASE, 'probe_%s.json' % kw), 'w', encoding='utf-8')
out.write(json.dumps(j, ensure_ascii=False, indent=2))
out.close()

gl = ((j.get('result') or {}).get('goodsList') or [])
print('goodsList len =', len(gl))
for g in gl[:3]:
    print('--- erpGoodsSn=', g.get('erpGoodsSn'), 'name=', g.get('goodsName'))
    print('    keys:', sorted(g.keys()))
    for k, v in g.items():
        s = json.dumps(v, ensure_ascii=False)
        if len(s) > 300:
            s = s[:300] + '...'
        print('      %-16s = %s' % (k, s))
