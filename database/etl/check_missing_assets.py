#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""check_missing_assets.py：逐条核对指定 SKU 的商品是否存在、有无图片/PDF、爬虫源是否提供过 URL"""
import json
import os
import subprocess
import sys

os.chdir("/www/wwwroot/new.dzyjzj.com")

sku_file = sys.argv[1] if len(sys.argv) > 1 else "/tmp/skus.txt"
batch = sys.argv[2] if len(sys.argv) > 2 else "20261109_101829_270"

skus = [l.rstrip("\n") for l in open(sku_file, encoding="utf-8") if l.strip()]

# 取数据库密码（只用于本机 docker mysql 客户端）
pw = subprocess.run("grep ^PASSWORD .env | head -1 | cut -d= -f2- | tr -d ' '",
                    shell=True, stdout=subprocess.PIPE).stdout.decode().strip()

quoted = ",".join("'" + s.replace("'", "''") + "'" for s in skus)
sql = ("SELECT sku,id,IFNULL(logoimg,''),IFNULL(epdf,'') FROM nshop_tp8_v2.sp_goods "
       "WHERE sku IN (%s)" % quoted)
out = subprocess.run(["docker", "exec", "-i", "mysql8-new", "mysql", "-uroot", "-p" + pw, "-N", "-e", sql],
                     stdout=subprocess.PIPE).stdout.decode("utf-8", "replace")

rows = {}
for ln in out.splitlines():
    parts = ln.split("\t")
    if len(parts) >= 4:
        rows[parts[0]] = (parts[1], parts[2], parts[3])

# 爬虫源里这些 SKU 有没有给过图片/PDF 的下载 URL
tasks = {}
try:
    for ln in open("runtime/crawler_import/%s/tasks.jsonl" % batch, encoding="utf-8"):
        ln = ln.strip()
        if ln:
            t = json.loads(ln)
            tasks[(t["sku"], t["type"])] = t
except FileNotFoundError:
    pass

print("%-46s %-8s %-3s %-4s %-14s %s" % ("SKU", "库内id", "图", "PDF", "爬虫源", "说明"))
missing_goods = 0
missing_img = 0
missing_pdf = 0
for s in skus:
    r = rows.get(s)
    if not r:
        print("%-46s %-8s %-3s %-4s %-14s %s" % (s[:46], "无商品", "-", "-", "-", "库里没有这个 SKU"))
        missing_goods += 1
        continue
    gid = r[0]
    d = "public/storage/product/%s/" % s
    files = os.listdir(d) if os.path.isdir(d) else []
    img = [f for f in files if f.startswith("img_")]
    has_pdf = os.path.exists(os.path.join(d, "datasheet.pdf"))
    ti = "有" if (s, "img") in tasks else "无"
    tp = "有" if (s, "pdf") in tasks else "无"
    if not img:
        missing_img += 1
    if not has_pdf:
        missing_pdf += 1
    note = []
    if not img:
        note.append("缺图")
    if not has_pdf:
        note.append("缺PDF")
    print("%-46s %-8s %-3s %-4s %-14s %s" % (
        s[:46], gid, "有" if img else "无", "有" if has_pdf else "无",
        "图%s/PDF%s" % (ti, tp), "、".join(note) if note else "齐全"))

print("-" * 100)
print("总计 %d 条：库里无此商品 %d，缺图 %d，缺 PDF %d" % (len(skus), missing_goods, missing_img, missing_pdf))
