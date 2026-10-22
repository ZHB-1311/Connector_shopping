# -*- coding: utf-8 -*-
"""扫描本地 Excel，导出「型号 -> 商品编号」映射并统计对库内缺失 rsku 的覆盖率。

用法:
  python collect_local_map.py <excel_root> <missing_tsv> [out_tsv]

missing_tsv 每行: id<TAB>sku<TAB>product_source<TAB>seller_id<TAB>brand_id
"""
import os
import sys
import re
import collections
import openpyxl

CODE_HEADERS = ('商品编号', '商品编码')
MODEL_HEADERS = ('型号', '商品型号', '规格型号')


def norm(s):
    s = (s or '').strip().lower()
    return re.sub(r'[\s\-_／/、]+', '', s)


def find_col(header, names):
    for i, v in enumerate(header):
        v = (v or '').strip()
        if v in names:
            return i
    return -1


def main():
    root, missing_tsv = sys.argv[1], sys.argv[2]
    out_tsv = sys.argv[3] if len(sys.argv) > 3 else 'local_model_code.tsv'

    model_codes = collections.defaultdict(set)
    files = 0
    rows = 0
    for dirpath, _dirnames, filenames in os.walk(root):
        for fn in filenames:
            if not fn.lower().endswith('.xlsx') or fn.startswith('~$'):
                continue
            path = os.path.join(dirpath, fn)
            try:
                wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
            except Exception:
                continue
            got = False
            for sn in wb.sheetnames:
                ws = wb[sn]
                header = None
                ci = mi = -1
                for row in ws.iter_rows(max_row=5, values_only=True):
                    vals = ['%s' % (v or '') for v in row]
                    ci = find_col(vals, CODE_HEADERS)
                    mi = find_col(vals, MODEL_HEADERS)
                    if ci >= 0 and mi >= 0:
                        header = vals
                        break
                if header is None:
                    continue
                for row in ws.iter_rows(min_row=1, values_only=True):
                    if len(row) <= max(ci, mi):
                        continue
                    code = row[ci]
                    model = row[mi]
                    if code is None or model is None:
                        continue
                    code = str(code).strip()
                    model = str(model).strip()
                    if not code or not model:
                        continue
                    if not re.match(r'^[CcGg]\d+$', code):
                        # 允许其他编号形态，但排除表头/说明
                        if code in CODE_HEADERS:
                            continue
                    model_codes[model.lower()].add(code)
                    rows += 1
                got = True
            wb.close()
            if got:
                files += 1

    with open(out_tsv, 'w', encoding='utf-8') as f:
        for model, codes in model_codes.items():
            if len(codes) == 1:
                f.write('%s\t%s\n' % (model, next(iter(codes))))

    unique = sum(1 for v in model_codes.values() if len(v) == 1)
    ambiguous = sum(1 for v in model_codes.values() if len(v) > 1)
    print('files_with_code_column=%d rows=%d models=%d unique=%d ambiguous=%d'
          % (files, rows, len(model_codes), unique, ambiguous))

    # 覆盖率
    by_norm = {}
    for model, codes in model_codes.items():
        by_norm[norm(model)] = codes
    total = hit_unique = hit_any = 0
    src_total = collections.Counter()
    src_hit = collections.Counter()
    with open(missing_tsv, encoding='utf-8') as f:
        for line in f:
            parts = line.rstrip('\n').split('\t')
            if len(parts) < 2:
                continue
            sku = parts[1]
            src = parts[2] if len(parts) > 2 else ''
            total += 1
            src_total[src] += 1
            codes = by_norm.get(norm(sku)) or model_codes.get(sku.strip().lower())
            if codes:
                hit_any += 1
                src_hit[src] += 1
                if len(codes) == 1:
                    hit_unique += 1
    print('missing_rows=%d local_hit_any=%d (%.1f%%) local_hit_unique=%d (%.1f%%)'
          % (total, hit_any, 100.0 * hit_any / max(total, 1),
             hit_unique, 100.0 * hit_unique / max(total, 1)))
    for src in sorted(src_total):
        print('  product_source=%s total=%d hit_any=%d' % (src, src_total[src], src_hit[src]))


if __name__ == '__main__':
    main()
