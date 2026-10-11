# -*- coding: utf-8 -*-
"""量 cate/409 页面所有商品图的真实像素尺寸（本地文件）。"""
import re, struct, io, os, urllib.parse, collections

html = io.open('/tmp/c409.html', encoding='utf-8', errors='replace').read()
srcs = re.findall(r'src="/storage/watermark_image_cache/([^"]+)"', html)
seen, out = set(), []
for s in srcs:
    if s not in seen:
        seen.add(s)
        out.append(s)
print('页面引用的不重复图片数:', len(out))

ROOT = '/www/wwwroot/new.dzyjzj.com/public/storage/watermark_image_cache/'
ORIG = '/www/wwwroot/new.dzyjzj.com/public/storage/'


def dims(path):
    try:
        with open(path, 'rb') as f:
            b = f.read(8192)
    except Exception:
        return None
    if b[:8] == b'\x89PNG\r\n\x1a\n':
        return struct.unpack('>II', b[16:24])
    if b[:2] == b'\xff\xd8':
        i = 2
        while i < len(b) - 9:
            if b[i] != 0xFF:
                i += 1
                continue
            m = b[i + 1]
            if m in (0xC0, 0xC1, 0xC2, 0xC3):
                h, w = struct.unpack('>HH', b[i + 5:i + 9])
                return (w, h)
            if m in (0xD8, 0xD9) or 0xD0 <= m <= 0xD7:
                i += 2
                continue
            ln = struct.unpack('>H', b[i + 2:i + 4])[0]
            i += 2 + ln
    return None


c = collections.Counter()
samples = []
for rel in out:
    rel = urllib.parse.unquote(rel)
    cw = dims(ROOT + rel)
    ow = dims(ORIG + rel)
    key = ('cache:' + ('none' if not cw else str(max(cw)))) + ' | orig:' + ('none' if not ow else str(max(ow)))
    c[key] += 1
    if len(samples) < 12:
        samples.append((rel, cw, ow))
for k, v in c.most_common(12):
    print('  %-42s %d' % (k, v))
print('--- 样例 (路径, 缓存尺寸, 原图尺寸)')
for r, cw, ow in samples:
    print('  %-46s %s %s' % (r[:46], cw, ow))
