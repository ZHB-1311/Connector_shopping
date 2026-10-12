# -*- coding: utf-8 -*-
"""修复「图片升级写进了乱码目录」的历史遗留（在服务器运行）。

背景
----
早期 `build_plan.py` 在 `json.loads` 之前先 `slider.replace('\\','')`，把 slider_image
里的 `\\u95f4`（JSON 的 unicode 转义）删成了 `u95f4`，于是下载计划里的目录名是
`20P u95f4u8ddd1.0mm u957f15CM u53cdu5411` 这种乱码名。dl.sh 忠实地照此 `mkdir -p`，
结果：

  * 高清原图被下载进**新建的乱码目录**；
  * 真正的中文目录仍是旧的 300×300 缩略图 → 页面上「换了高清还是小图」。

本脚本把每个乱码目录名里的 `uXXXX` 还原成对应字符，找到真实目录，把乱码目录里的
`img_1.jpg` 合并回去（只在「新图更大」时覆盖，旧图先打包备份），然后删掉乱码目录、
并清掉该目录的实时水印缓存（否则页面仍命中升级前的旧缩略图缓存）。

用法
----
    python3 merge_mangled_orphans.py            # dry-run：只统计与写出 map.tsv
    python3 merge_mangled_orphans.py apply      # 执行合并（先备份旧缩略图）

备份/回滚
---------
    /www/wwwroot/backups/goods_img_fix_<日期>/
        map.tsv                  乱码目录 \t 真实目录 \t 状态 \t 旧大小 \t 新大小
        real_thumbs_before.tar.gz 被覆盖的真实目录旧 img_1.jpg（回滚：解包回 storage/product）
"""
import os
import re
import sys
import tarfile
from collections import Counter

ROOT = '/www/wwwroot/new.dzyjzj.com/public/storage/product'
CACHE = '/www/wwwroot/new.dzyjzj.com/public/storage/watermark_image_cache/product'
BACK = sys.argv[2] if len(sys.argv) > 2 else '/www/wwwroot/backups/goods_img_fix'
APPLY = len(sys.argv) > 1 and sys.argv[1] == 'apply'

PAT = re.compile(r'u([0-9a-f]{4})')


def decode(name):
    return PAT.sub(lambda m: chr(int(m.group(1), 16)), name)


def rm_tree(path):
    for root, dirs, files in os.walk(path, topdown=False):
        for fn in files:
            os.remove(os.path.join(root, fn))
        for dn in dirs:
            os.rmdir(os.path.join(root, dn))
    os.rmdir(path)


def main():
    orphans = sorted(
        n for n in os.listdir(ROOT)
        if PAT.search(n) and os.path.isdir(os.path.join(ROOT, n))
    )
    plan = []
    for n in orphans:
        d = decode(n)
        od, rd = os.path.join(ROOT, n), os.path.join(ROOT, d)
        of = os.path.join(od, 'img_1.jpg')
        if not os.path.isdir(rd):
            plan.append((n, d, 'NO_REAL_DIR', 0, 0))
            continue
        if not os.path.exists(of):
            plan.append((n, d, 'NO_ORPHAN_IMG', 0, 0))
            continue
        rf = os.path.join(rd, 'img_1.jpg')
        sr = os.path.getsize(rf) if os.path.exists(rf) else -1
        so = os.path.getsize(of)
        if sr >= 0 and so <= sr:
            plan.append((n, d, 'NOT_BIGGER', sr, so))
            continue
        plan.append((n, d, 'OK', sr, so))

    ok = [p for p in plan if p[2] == 'OK']
    skip = [p for p in plan if p[2] != 'OK']
    print('orphan dirs', len(plan), '| will merge', len(ok), '| skip', len(skip))
    print('skip reasons', dict(Counter(p[2] for p in skip)))

    os.makedirs(BACK, exist_ok=True)
    with open(os.path.join(BACK, 'map.tsv'), 'w') as f:
        for n, d, st, sr, so in plan:
            f.write('%s\t%s\t%s\t%s\t%s\n' % (n, d, st, sr, so))
    print('map ->', os.path.join(BACK, 'map.tsv'))

    if not APPLY:
        print('DRY RUN（加 apply 执行）')
        return

    tb = os.path.join(BACK, 'real_thumbs_before.tar.gz')
    with tarfile.open(tb, 'w:gz') as t:
        for n, d, st, sr, so in ok:
            rf = os.path.join(ROOT, d, 'img_1.jpg')
            if os.path.exists(rf):
                t.add(rf, arcname=os.path.join('product', d, 'img_1.jpg'))
    print('backup ->', tb, os.path.getsize(tb))

    done, errs = 0, []
    for n, d, st, sr, so in ok:
        od, rd = os.path.join(ROOT, n), os.path.join(ROOT, d)
        try:
            os.rename(os.path.join(od, 'img_1.jpg'), os.path.join(rd, 'img_1.jpg'))
            for junk in os.listdir(od):
                os.remove(os.path.join(od, junk))
            os.rmdir(od)
            c = os.path.join(CACHE, d)
            if os.path.isdir(c):
                rm_tree(c)
            done += 1
        except Exception as e:
            errs.append((n, d, str(e)))
    print('merged', done, '| errors', len(errs))
    for e in errs[:20]:
        print('  ERR', e)


if __name__ == '__main__':
    main()
