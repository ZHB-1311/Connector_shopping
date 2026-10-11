# -*- coding: utf-8 -*-
"""核对最终覆盖率：统计计划目录里 img_1.jpg 的实际像素尺寸分布。"""
import struct, sys, io

ROOT = '/www/wwwroot/new.dzyjzj.com/public/storage/product/'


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


def report(plan, label):
    tot = big = small = miss = unknown = 0
    smallish = []
    for line in io.open(plan, encoding='utf-8'):
        line = line.rstrip('\n')
        if not line:
            continue
        d = line.split('\t')[0]
        if not d:
            continue
        tot += 1
        wh = dims(ROOT + d + '/img_1.jpg')
        if not wh:
            miss += 1
            continue
        mx = max(wh)
        if mx >= 600:
            big += 1
        else:
            small += 1
            if len(smallish) < 8:
                smallish.append((d, wh))
    print('%s: 计划 %d 条 | >=600px %d | <600px %d | 缺图 %d' % (label, tot, big, small, miss))
    if smallish:
        print('   仍小的样例:', smallish)


report('/tmp/lcsc_plan.tsv', '立创')
report('/tmp/hq_plan.tsv', '华秋(Excel)')
report('/tmp/hq_api_plan.tsv', '华秋(API)')
