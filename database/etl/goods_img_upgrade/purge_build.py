# -*- coding: utf-8 -*-
"""生成清理清单（含共用目录安全检查）。
输入:
  /tmp/nopdf_target.tsv   id<TAB>dir<TAB>code<TAB>source<TAB>is_show<TAB>src_has_pdf
  /tmp/all_slider.tsv     id<TAB>slider_image   （全库）
输出:
  /tmp/purge_ids.txt      要软删的商品 id
  /tmp/purge_dirs.txt     要删的磁盘目录（已排除被保留商品共用的）
  打印统计
"""
import io, json, collections

BS = chr(92)


def dir_of(s):
    s = (s or '').replace(BS, '')
    try:
        a = json.loads(s)
        if isinstance(a, list) and a:
            s = a[0]
    except Exception:
        s = s.strip('[]"')
    parts = [p for p in s.strip('"').split('/') if p]
    if len(parts) >= 3 and parts[0] == 'storage' and parts[1] == 'product':
        return parts[2]
    return ''


# 全库 目录 -> 引用它的商品 id 集合
dir2ids = collections.defaultdict(set)
for line in io.open('/tmp/all_slider.tsv', encoding='utf-8', errors='replace'):
    p = line.rstrip('\n').split('\t')
    if len(p) < 2:
        continue
    d = dir_of(p[1])
    if d:
        dir2ids[d].add(p[0])

# 目标
target_ids = set()
target_dirs = collections.defaultdict(set)
rows = []
for line in io.open('/tmp/nopdf_target.tsv', encoding='utf-8'):
    p = line.rstrip('\n').split('\t')
    if len(p) < 6:
        continue
    gid, d, code, src, show, haspdf = p[0], p[1], p[2], p[3], p[4], p[5]
    if src not in ('2', '3'):
        continue          # 自营(s=1) 不碰
    if haspdf != '0':
        continue          # 源站有PDF的(17条) 保留
    target_ids.add(gid)
    if d:
        target_dirs[d].add(gid)
        rows.append((gid, d))

# 安全检查：目录还被其它"非目标"商品引用 -> 不能删
keep_dirs, del_dirs, shared = [], [], []
for d, ids in target_dirs.items():
    others = dir2ids.get(d, set()) - target_ids
    if others:
        shared.append((d, sorted(others)[:3]))
        keep_dirs.append(d)
    else:
        del_dirs.append(d)

io.open('/tmp/purge_ids.txt', 'w', encoding='utf-8', newline='\n').write('\n'.join(sorted(target_ids)) + '\n')
io.open('/tmp/purge_dirs.txt', 'w', encoding='utf-8', newline='\n').write('\n'.join(sorted(del_dirs)) + '\n')
io.open('/tmp/purge_dirs_shared.txt', 'w', encoding='utf-8', newline='\n').write(
    '\n'.join('%s\t%s' % (d, ','.join(o)) for d, o in shared) + '\n')

print('软删商品数:', len(target_ids))
print('可删目录数:', len(del_dirs))
print('因被保留商品共用而跳过的目录数:', len(shared))
for d, o in shared[:5]:
    print('   共用跳过:', d, '-> 其它引用商品', o)
