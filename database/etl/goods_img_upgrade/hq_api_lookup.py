# -*- coding: utf-8 -*-
"""用华秋搜索 API 查剩余商品的原始图片。
用法: python3 hq_api_lookup.py <missing.tsv> <out_plan.tsv> [limit] [sleep]
missing.tsv 每行: 目录<TAB>华秋编号<TAB>型号
按型号搜索，取 erpGoodsSn 与编号精确相等的记录，读 image.goodsImg[0]；
若为华秋占位图(nos.png)或无匹配则记为无图。
输出 out_plan.tsv: 目录<TAB>图片URL（仅有图的行）；无图清单写 out_plan.tsv.noimg
"""
import sys, json, time, io, urllib.request, urllib.parse

MISS, OUT = sys.argv[1], sys.argv[2]
LIMIT = int(sys.argv[3]) if len(sys.argv) > 3 else 0
SLEEP = float(sys.argv[4]) if len(sys.argv) > 4 else 1.5

cookie = io.open('/tmp/hq_cookie.txt', encoding='utf-8').read().strip()
API = 'https://search.hqchip.com/search/v1/goods'
UA = ('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
      '(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36')
HDR = {
    'Content-Type': 'application/json',
    'Origin': 'https://www.hqchip.com',
    'Referer': 'https://www.hqchip.com/search.html',
    'User-Agent': UA,
    'Cookie': cookie,
}


def search(kw):
    body = json.dumps({'keyword': kw, 'page': 1, 'limit': 20}).encode('utf-8')
    req = urllib.request.Request(API, data=body, headers=HDR, method='POST')
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def pick(j, code):
    for g in (j.get('result') or {}).get('goodsList') or []:
        if str(g.get('erpGoodsSn') or '').strip() == code:
            imgs = ((g.get('image') or {}).get('goodsImg') or [])
            u = imgs[0] if imgs else ''
            return u, g.get('detailUrl', ''), g.get('goodsName', '')
    return '', '', ''


rows = []
for line in io.open(MISS, encoding='utf-8'):
    line = line.rstrip('\n')
    if not line:
        continue
    parts = line.split('\t')
    if len(parts) < 3:
        continue
    rows.append((parts[0], parts[1], parts[2]))
if LIMIT:
    rows = rows[:LIMIT]

plan, noimg = [], []
stat = {'ok': 0, 'nos': 0, 'nomatch': 0, 'err': 0}
for n, (d, code, model) in enumerate(rows):
    kw = model or code
    try:
        j = search(kw)
        u, detail, name = pick(j, code)
        if not u:
            stat['nomatch'] += 1
            noimg.append('%s\t%s\t%s\tnomatch' % (d, code, model))
        elif 'nos.png' in u or '/Public/img/' in u:
            stat['nos'] += 1
            noimg.append('%s\t%s\t%s\tnos' % (d, code, model))
        else:
            if u.startswith('//'):
                u = 'https:' + u
            elif u.startswith('http://'):
                u = 'https://' + u[7:]
            stat['ok'] += 1
            plan.append('%s\t%s' % (d, u))
    except Exception as e:
        stat['err'] += 1
        noimg.append('%s\t%s\t%s\terr:%s' % (d, code, model, type(e).__name__))
    if (n + 1) % 25 == 0:
        print('进度 %d/%d %s' % (n + 1, len(rows), stat), flush=True)
    time.sleep(SLEEP)

io.open(OUT, 'w', encoding='utf-8', newline='\n').write('\n'.join(plan) + ('\n' if plan else ''))
io.open(OUT + '.noimg', 'w', encoding='utf-8', newline='\n').write('\n'.join(noimg) + '\n')
print('完成', stat, 'plan', len(plan), 'noimg', len(noimg))
