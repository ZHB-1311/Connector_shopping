#!/usr/bin/env python3
"""生成 imglist/img3dlist -> /storage/product/<子目录> 的迁移计划（只读，不修改）。

用法: python3 plan.py /tmp/imglists.tsv [--write plan.tsv]
输出诊断：源文件缺失 / 目标目录不存在 / 目标同名文件冲突 / 已是目标路径。
"""
import json, os, sys

DOCROOT = '/www/wwwroot/new.dzyjzj.com/public'

def arr(v):
    if not v or v in ('null', '[]'):
        return []
    return json.loads(v)

def dir_from(p):
    if p and p.startswith('/storage/product/'):
        rel = p[len('/storage/product/'):]
        return rel.rsplit('/', 1)[0] if '/' in rel else ''
    return None

def main():
    tsv = sys.argv[1]
    with open(tsv, encoding='utf-8') as f:
        rows = [l.rstrip('\n').split('\t') for l in f][1:]
    plan, issues = [], []
    for r in rows:
        gid, sku, ppdf, slider, imglist, img3dlist = r[:6]
        d = dir_from(ppdf)
        origin = 'ppdf'
        if not d:
            for x in arr(slider):
                d = dir_from(x)
                if d:
                    origin = 'slider_image'
                    break
        if not d:
            d = sku
            origin = 'sku(fallback)'
        issues.append(f'DIR\t{gid}\t{sku}\tsubdir={d!r}\tfrom={origin}\texists={os.path.isdir(os.path.join(DOCROOT, "storage/product", d))}')
        for field, val in (('imglist', imglist), ('img3dlist', img3dlist)):
            for i, src in enumerate(arr(val)):
                base = src.rsplit('/', 1)[-1]
                dst = f'/storage/product/{d}/{base}'
                sp = os.path.join(DOCROOT, src.lstrip('/'))
                dp = os.path.join(DOCROOT, dst.lstrip('/'))
                status = []
                if not os.path.isfile(sp):
                    status.append('SRC_MISSING')
                if not os.path.isdir(os.path.dirname(dp)):
                    status.append('DIR_MISSING')
                elif os.path.isfile(dp) and os.path.getsize(dp) != (os.path.getsize(sp) if os.path.isfile(sp) else -1):
                    status.append('NAME_CONFLICT_SIZE')
                elif os.path.isfile(dp):
                    status.append('TARGET_EXISTS_SAME_SIZE')
                if src == dst:
                    status.append('ALREADY_TARGET')
                plan.append((gid, field, i, src, dst, ','.join(status) or 'OK'))
    for line in issues:
        print(line)
    print('--- plan rows:', len(plan))
    bad = [p for p in plan if p[5] not in ('OK', 'TARGET_EXISTS_SAME_SIZE')]
    print('--- problem rows:', len(bad))
    for p in bad:
        print('PROBLEM\t%s\t%s\t%s\t%s\t%s\t%s' % p)
    if '--write' in sys.argv:
        out = sys.argv[sys.argv.index('--write') + 1]
        with open(out, 'w', encoding='utf-8') as f:
            f.write('gid\tfield\tidx\tsrc\tdst\tstatus\n')
            for p in plan:
                f.write('\t'.join(map(str, p)) + '\n')
        print('written', out)

if __name__ == '__main__':
    main()
