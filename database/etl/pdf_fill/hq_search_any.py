# -*- coding: utf-8 -*-
"""按任意关键词查华秋搜索，列出 erpGoodsSn/goodsName/goodsDesc/docUrl。
用法: python hq_search_any.py <关键词>
"""
import sys, os, io, json, urllib.request

BASE = os.environ.get('HQ_BASE', r'C:\Users\Administrator\AppData\Local\Temp\hqpdf')
COOKIE = io.open(os.path.join(BASE, 'cookie.txt'), encoding='utf-8').read().strip()
UA = ('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
      '(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36')
HDR = {'Content-Type': 'application/json', 'Origin': 'https://www.hqchip.com',
       'Referer': 'https://www.hqchip.com/search.html', 'User-Agent': UA, 'Cookie': COOKIE}
kw = sys.argv[1]
body = json.dumps({'keyword': kw, 'page': 1, 'limit': 30}).encode('utf-8')
req = urllib.request.Request('https://search.hqchip.com/search/v1/goods',
                             data=body, headers=HDR, method='POST')
with urllib.request.urlopen(req, timeout=30) as r:
    j = json.load(r)
gl = ((j.get('result') or {}).get('goodsList') or [])
print('len =', len(gl))
for g in gl:
    print('%-12s %-28s %-40s %s' % (g.get('erpGoodsSn'), g.get('goodsName'),
                                    g.get('goodsDesc'), g.get('docUrl')))
