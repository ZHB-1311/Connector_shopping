#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
从爬虫 Excel 生成 sp_goods(Product_Source=2/3) 的 rsku / rsku_hidden 映射表。

来源（本机）：
  立创：C:\\Users\\Administrator\\Desktop\\scrapy_excel\\{连接器,端子,按键开关}子分类\\*.xlsx
        以及同目录「轮播图误抓_*.xlsx」（表头同样含 型号/商品编号）
        → Product_Source=2，商品编号（C 开头）即 rsku
  华秋：C:\\Users\\Administrator\\Desktop\\excel\\scrapy_excel\\华秋_*.xlsx
        → Product_Source=3，商品编号（G 开头）即 rsku

匹配口径：sp_goods.sku 与 Excel「型号」比较，去掉所有空白并转大写（CJK 原样保留）。
同一型号对应多个商品编号时全部保留，按编号数字部分升序，拼成 |a|b| 形式（与站内 rsku 存储格式一致）。
Excel 里没有的型号：rsku 写空串（等于清掉历史脏值）。

用法：
  python rsku_from_excel_20261026.py <goods.tsv> <out_map.tsv>
  goods.tsv: 由服务器导出，列 = id \t Product_Source \t sku（utf8mb4）
  out_map.tsv: 列 = id \t new_rsku \t new_rsku_hidden（供 LOAD DATA / 校验用）
"""
import os
import re
import sys
import json
import openpyxl
import collections

LCSC_ROOT = r"C:\Users\Administrator\Desktop\scrapy_excel"
HQ_ROOT = r"C:\Users\Administrator\Desktop\excel\scrapy_excel"


def norm(s):
    """去掉所有空白并转大写；保留 CJK 与符号，避免误并不同型号。"""
    return re.sub(r"\s+", "", str(s or "").strip()).upper()


def code_sort_key(code):
    m = re.search(r"\d+", code)
    return (int(m.group()) if m else 10 ** 18, code)


def walk_xlsx(root):
    for dp, _dn, fn in os.walk(root):
        if "_backup_before_clear" in dp:
            continue
        for f in sorted(fn):
            if f.lower().endswith(".xlsx") and not f.startswith("~$"):
                yield os.path.join(dp, f)


def load_map(root, label):
    """返回 {型号归一: {商品编号}}，只读表头含 型号 + 商品编号 的文件。"""
    mp = collections.defaultdict(set)
    files = rows = 0
    for path in walk_xlsx(root):
        try:
            wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
        except Exception as e:
            print(f"  [{label}] 跳过 {os.path.basename(path)}: {e}")
            continue
        ws = wb.worksheets[0]
        it = ws.iter_rows(values_only=True)
        try:
            hdr = [str(c).strip() if c is not None else "" for c in next(it)]
        except StopIteration:
            wb.close()
            continue
        if "型号" not in hdr or "商品编号" not in hdr:
            wb.close()
            continue
        mi, ci = hdr.index("型号"), hdr.index("商品编号")
        n = 0
        for row in it:
            if not row:
                continue
            model = norm(row[mi]) if mi < len(row) else ""
            code = norm(row[ci]) if ci < len(row) else ""
            if model and code:
                mp[model].add(code)
                n += 1
        if n:
            files += 1
            rows += n
        wb.close()
    print(f"  [{label}] 文件 {files} 个，可用行 {rows}，型号 {len(mp)}，"
          f"多编号型号 {sum(1 for v in mp.values() if len(v) > 1)}")
    return mp


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(1)
    goods_tsv, out_tsv = sys.argv[1], sys.argv[2]

    print("扫描 Excel ...")
    lcsc = load_map(LCSC_ROOT, "立创")
    hq = load_map(HQ_ROOT, "华秋")

    stats = {
        "2": {"total": 0, "hit": 0, "multi": 0, "codes": 0},
        "3": {"total": 0, "hit": 0, "multi": 0, "codes": 0},
    }
    with open(goods_tsv, encoding="utf-8") as f, \
            open(out_tsv, "w", encoding="utf-8", newline="") as out:
        for line in f:
            parts = line.rstrip("\r\n").split("\t")
            if len(parts) < 3:
                continue
            gid, src, sku = parts[0], parts[1], parts[2]
            mp = lcsc if src == "2" else (hq if src == "3" else None)
            st = stats.get(src)
            if mp is not None and st is not None:
                st["total"] += 1
            codes = sorted(mp.get(norm(sku), ()), key=code_sort_key) if mp is not None else []
            if codes:
                st["hit"] += 1
                st["codes"] += len(codes)
                if len(codes) > 1:
                    st["multi"] += 1
            val = "|" + "|".join(codes) + "|" if codes else ""
            out.write(f"{gid}\t{val}\t{val}\n")

    for src, label in (("2", "立创"), ("3", "华秋")):
        s = stats[src]
        pct = (s["hit"] / s["total"] * 100) if s["total"] else 0
        print(f"{label}(PS={src}): 共 {s['total']}，命中 {s['hit']}（{pct:.1f}%），"
              f"多编号型号 {s['multi']}，写入编号 {s['codes']} 个")
    print("已生成", out_tsv)


if __name__ == "__main__":
    main()
