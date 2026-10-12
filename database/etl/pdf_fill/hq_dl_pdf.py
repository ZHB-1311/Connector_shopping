# -*- coding: utf-8 -*-
"""下载华秋 datasheet PDF 到本地临时目录。
用法: python hq_dl_pdf.py <docs.tsv> <outdir>
docs.tsv 每行: id<TAB>sku<TAB>code<TAB>docUrl<TAB>...
若 file.huaqiu.com 403，则镜像替换为 file1.huaqiu.com（同路径）。
"""
import sys, os, io, time, hashlib, urllib.request

BASE = os.environ.get('HQ_BASE', r'C:\Users\Administrator\AppData\Local\Temp\hqpdf')
COOKIE = io.open(os.path.join(BASE, 'cookie.txt'), encoding='utf-8').read().strip()
UA = ('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
      '(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36')

DOCS, OUTDIR = sys.argv[1], sys.argv[2]
if not os.path.isdir(OUTDIR):
    os.makedirs(OUTDIR)


def fetch(url, referer):
    hdr = {'User-Agent': UA, 'Referer': referer, 'Cookie': COOKIE,
           'Accept': 'application/pdf,*/*'}
    req = urllib.request.Request(url, headers=hdr)
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


ok, fail = [], []
n = 0
for line in io.open(DOCS, encoding='utf-8'):
    line = line.rstrip('\n')
    if not line:
        continue
    p = line.split('\t')
    gid, sku, code, url = p[0], p[1], p[2], p[3]
    if not url:
        fail.append((gid, sku, 'NOURL'))
        continue
    n += 1
    referer = 'https://www.hqchip.com/'
    data = None
    last = ''
    for attempt_url in [url, url.replace('file.huaqiu.com', 'file1.huaqiu.com'),
                        url.replace('file1.huaqiu.com', 'file.huaqiu.com')]:
        try:
            data = fetch(attempt_url, referer)
            if data[:5] == b'%PDF-':
                ok.append((gid, sku, attempt_url, len(data)))
                break
            last = 'NOTPDF:%r' % data[:16]
            data = None
        except Exception as e:
            last = '%s:%s' % (type(e).__name__, e)
            data = None
    if data is None:
        fail.append((gid, sku, last))
        print('FAIL', gid, sku, last, flush=True)
    else:
        fn = os.path.join(OUTDIR, '%s.pdf' % sku.replace('/', '_'))
        with open(fn, 'wb') as f:
            f.write(data)
        sha = hashlib.sha256(data).hexdigest()[:16]
        print('OK  %-6s %-22s %8d bytes  sha=%s' % (gid, sku, len(data), sha), flush=True)
    time.sleep(0.5)

print('--- downloaded %d, failed %d' % (len(ok), len(fail)))
with io.open(os.path.join(OUTDIR, '_result.tsv'), 'w', encoding='utf-8', newline='\n') as f:
    for r in ok:
        f.write('OK\t%s\t%s\t%s\t%s\n' % r)
    for r in fail:
        f.write('FAIL\t%s\t%s\t%s\n' % r)
