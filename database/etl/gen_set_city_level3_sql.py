#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
生成「补齐 sp_set_city 区县(level=3)」的 SQL 补丁。

数据源：民政部/统计局行政区划整理版 pca-code.json
        https://raw.githubusercontent.com/modood/Administrative-divisions-of-China/master/dist/pca-code.json
输入：当前库 sp_set_city 导出的 TSV（id, pid, name, level, is_show，制表符分隔，按 id asc）
输出：可直接执行的 SQL（临时表 + 幂等插入，保留现有 id 不变）

用法：
    python gen_set_city_level3_sql.py set_city.tsv pca-code.json > fill.sql
"""
import json
import re
import sys
from collections import defaultdict

GROUP = {'市辖区', '县', '省直辖县级行政区划', '自治区直辖县级行政区划'}
MUNICIPALITIES = {'北京市', '天津市', '上海市', '重庆市'}

# 统计用区划里的「开发区/园区/示范区」不是行政区，不能作为区县让用户选。
# 白名单是确属行政区的名称。
FUNC_ZONE = re.compile(
    r'开发|园区$|示范区$|实验区$|管理区|管委会$|新城$|风景名胜区$|食品区$'
    r'|工业区$|保税区$|合作区$|新区$'
)
WHITELIST = {
    '滨海新区', '浦东新区', '沈北新区', '清新区', '下花园区', '绿园区', '梁园区',
    '苏州工业园区',
}

# 直筒子市（不设区县）以及三沙（下辖群岛，不作为区县）
SKIP_CITIES = {'东莞市', '中山市', '儋州市', '嘉峪关市', '三沙市'}


def esc(s: str) -> str:
    return s.replace('\\', '\\\\').replace("'", "''")


def main():
    tsv_path, json_path = sys.argv[1], sys.argv[2]

    rows = []
    with open(tsv_path, encoding='utf-8') as f:
        for line in f:
            a = line.rstrip('\n').split('\t')
            if len(a) < 5:
                continue
            rows.append(dict(id=int(a[0]), pid=int(a[1]), name=a[2], level=int(a[3])))

    kids = defaultdict(list)
    for r in rows:
        if r['pid']:
            kids[r['pid']].append(r)
    provinces = [r for r in rows if r['pid'] == 0]

    with open(json_path, encoding='utf-8') as f:
        data = json.load(f)
    canon = {
        p['name']: {c['name']: [x['name'] for x in c.get('children', [])]
                    for c in p.get('children', [])}
        for p in data
    }

    adds = []          # (pid, name)
    skipped = []       # 说明
    for p in provinces:
        pname = p['name']
        if pname in MUNICIPALITIES:
            continue  # 直辖市：level2 本身就是区县
        cities = {c['name']: c for c in kids[p['id']]}
        for cname, c in cities.items():
            if cname in SKIP_CITIES:
                skipped.append(f'{pname}/{cname}: 不设区县')
                continue
            if cname not in canon.get(pname, {}):
                skipped.append(f'{pname}/{cname}: 数据源无对应（省直辖县级市/港澳台）')
                continue
            children = [x for x in canon[pname][cname]
                        if x != cname and (x in WHITELIST or not FUNC_ZONE.search(x))]
            if not children:
                continue
            have = {x['name'] for x in kids[c['id']]}
            for name in children:
                if name not in have:
                    adds.append((c['id'], name))

    lines = [
        '-- 补齐 sp_set_city 区县数据（level=3）；保留现有 id，只补缺失行',
        '-- 生成源：database/etl/gen_set_city_level3_sql.py + pca-code.json',
        f'-- 新增行数：{len(adds)}',
        '-- 幂等：已存在 (pid, name) 的不会重复插入',
        '',
        'START TRANSACTION;',
        'DROP TEMPORARY TABLE IF EXISTS `_area_add`;',
        'CREATE TEMPORARY TABLE `_area_add` (`pid` INT NOT NULL, `name` VARCHAR(50) NOT NULL);',
    ]
    for i in range(0, len(adds), 200):
        chunk = adds[i:i + 200]
        vals = ','.join(f"({pid},'{esc(name)}')" for pid, name in chunk)
        lines.append(f'INSERT INTO `_area_add` (`pid`,`name`) VALUES {vals};')
    lines += [
        'INSERT INTO `sp_set_city` (`pid`,`name`,`level`,`is_show`,`sort`,`shortname`,`longitude`,`latitude`)',
        'SELECT a.`pid`, a.`name`, 3, 1, 0, \'\', \'\', \'\'',
        'FROM `_area_add` a',
        'WHERE NOT EXISTS (',
        '  SELECT 1 FROM `sp_set_city` s WHERE s.`pid` = a.`pid` AND s.`name` = a.`name`',
        ');',
        'DROP TEMPORARY TABLE `_area_add`;',
        'COMMIT;',
        '',
    ]
    sql = '\n'.join(lines)
    sys.stdout.write(sql)
    sys.stderr.write(f'adds={len(adds)}\n')
    for s in skipped:
        sys.stderr.write(f'skip {s}\n')


if __name__ == '__main__':
    main()
