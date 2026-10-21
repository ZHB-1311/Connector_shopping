#!/usr/bin/env python3
"""把 sp_goods.imglist / img3dlist 的源文件搬到 /storage/product/<商品子目录>/，
并改写数据库里的路径。

用法:
  python3 apply.py /tmp/imglists.tsv --dry
  python3 apply.py /tmp/imglists.tsv --run [--delete-source]

需要以 root 运行（目标子目录与 /www/wwwroot/backups 归 root），
脚本只读写 sp_goods 两个字段，不改 runtime。
"""
import hashlib, json, os, shutil, subprocess, sys, tarfile, time

DOCROOT = '/www/wwwroot/new.dzyjzj.com/public'
BACKUP_DIR = '/www/wwwroot/backups/new.dzyjzj.com/database'
CONTAINER = 'mysql8-new'
DB = 'nshop_tp8_v2'
DBPW = 'huayu2024'


def arr(v):
    if not v or v in ('null', '[]'):
        return []
    return json.loads(v)


def dir_from(p):
    if p and p.startswith('/storage/product/'):
        rel = p[len('/storage/product/'):]
        return rel.rsplit('/', 1)[0] if '/' in rel else ''
    return None


def load(path):
    with open(path, encoding='utf-8') as f:
        return [l.rstrip('\n').split('\t') for l in f][1:]


def md5(path):
    h = hashlib.md5()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()


def sql_file(statements, path):
    with open(path, 'w', encoding='utf-8') as f:
        f.write("SET NAMES utf8mb4;\n")
        for s in statements:
            f.write(s + '\n')


def run_sql(path):
    with open(path, 'rb') as f:
        p = subprocess.run(
            ['docker', 'exec', '-i', CONTAINER, 'mysql', '-uroot', '-p' + DBPW,
             '--default-character-set=utf8mb4', DB],
            stdin=f, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if p.returncode != 0:
        raise SystemExit('SQL failed: ' + p.stderr.decode('utf-8', 'replace')[:2000])
    return p.stdout.decode('utf-8', 'replace')


def main():
    dry = '--dry' in sys.argv
    delete_source = '--delete-source' in sys.argv
    rows = load(sys.argv[1])
    ts = time.strftime('%Y%m%d_%H%M%S')

    changes = []   # (gid, field, src, dst)
    rowmap = {}    # gid -> (sku, imglist, img3dlist, dir)
    for r in rows:
        gid, sku, ppdf, slider, imglist, img3dlist = r[:6]
        d = dir_from(ppdf)
        if not d:
            for x in arr(slider):
                d = dir_from(x)
                if d:
                    break
        d = d if d is not None else sku
        rowmap[gid] = (sku, imglist, img3dlist, d)
        for field, val in (('imglist', imglist), ('img3dlist', img3dlist)):
            for src in arr(val):
                base = src.rsplit('/', 1)[-1]
                changes.append((gid, field, src, '/storage/product/%s/%s' % (d, base)))

    print('rows=%d changes=%d' % (len(rowmap), len(changes)))
    if dry:
        for c in changes[:5]:
            print('  %s %s\n    %s\n -> %s' % c)
        print('(dry) no changes made')
        return

    os.makedirs(BACKUP_DIR, exist_ok=True)
    tag = 'imglist_to_product_%s' % ts
    bkdir = os.path.join(BACKUP_DIR, tag)
    os.makedirs(bkdir, exist_ok=True)

    # 1) 数据行备份（整行）
    ids = ','.join(sorted(rowmap, key=int))
    dump = os.path.join(bkdir, 'sp_goods_rows.sql.gz')
    cmd = ('docker exec %s mysqldump -uroot -p%s --default-character-set=utf8mb4 '
           '--no-create-info --skip-add-locks --skip-disable-keys --complete-insert '
           '%s sp_goods --where="id IN (%s)" 2>/dev/null | gzip > %s'
           % (CONTAINER, DBPW, DB, ids, dump))
    subprocess.run(cmd, shell=True, check=True)
    print('backup/rows:', dump, os.path.getsize(dump))

    # 2) 源文件备份
    srctar = os.path.join(bkdir, 'source_files.tar.gz')
    with tarfile.open(srctar, 'w:gz') as tf:
        seen = set()
        for _, _, src, _ in changes:
            if src in seen:
                continue
            seen.add(src)
            tf.add(os.path.join(DOCROOT, src.lstrip('/')),
                   arcname=src.lstrip('/'))
    print('backup/files:', srctar, os.path.getsize(srctar))

    # 3) 复制（先全部复制并校验，不动源文件）
    for gid, field, src, dst in changes:
        sp = os.path.join(DOCROOT, src.lstrip('/'))
        dp = os.path.join(DOCROOT, dst.lstrip('/'))
        os.makedirs(os.path.dirname(dp), exist_ok=True)
        if not os.path.isfile(sp):
            raise SystemExit('源文件缺失: ' + sp)
        if os.path.isfile(dp):
            if md5(sp) != md5(dp):
                raise SystemExit('目标已存在且内容不同: ' + dp)
        else:
            shutil.copy2(sp, dp)
            os.chown(dp, 1000, 1000)
        if md5(sp) != md5(dp):
            raise SystemExit('复制校验失败: ' + dp)
    print('copied+verified:', len(changes))

    # 4) 数据库更新
    upd, rb = [], []
    for gid, (sku, imglist, img3dlist, d) in rowmap.items():
        sets = []
        for field, val in (('imglist', imglist), ('img3dlist', img3dlist)):
            items = arr(val)
            if not items:
                continue
            new = [('/storage/product/%s/%s' % (d, x.rsplit('/', 1)[-1])) for x in items]
            newjson = json.dumps(new, ensure_ascii=False)
            sets.append((field, newjson, json.dumps(items, ensure_ascii=False)))
        if not sets:
            continue
        upd.append('UPDATE sp_goods SET %s WHERE id=%s;' % (
            ', '.join('%s=_utf8mb4 0x%s' % (f, v.encode('utf-8').hex()) for f, v, _ in sets), gid))
        rb.append('UPDATE sp_goods SET %s WHERE id=%s;' % (
            ', '.join('%s=_utf8mb4 0x%s' % (f, o.encode('utf-8').hex()) for f, _, o in sets), gid))
    updf = os.path.join(bkdir, 'update.sql')
    rbf = os.path.join(BACKUP_DIR, tag + '.rollback.sql')
    sql_file(upd, updf)
    sql_file(rb, rbf)
    run_sql(updf)
    print('db updated:', updf)
    print('rollback sql:', rbf)

    # 5) 删除源文件（可选）
    if delete_source:
        for _, _, src, _ in changes:
            sp = os.path.join(DOCROOT, src.lstrip('/'))
            os.remove(sp)
        print('source files removed:', len(changes))

    print('TAG=' + tag)


if __name__ == '__main__':
    main()
