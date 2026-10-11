# -*- coding: utf-8 -*-
"""检查 302 个空目录是否被 sp_goods 的 media / ppdf / epdf / logoimg 引用。"""
import io

emp = [l.rstrip('\n') for l in io.open('/tmp/empty_dirs.txt', encoding='utf-8') if l.strip()]
conds = []
for d in emp:
    d2 = d.replace("'", "''")
    conds.append("(media LIKE '%%/product/" + d2 + "/%%' OR ppdf LIKE '%%/product/" + d2 + "/%%'"
                 " OR epdf LIKE '%%/product/" + d2 + "/%%' OR logoimg LIKE '%%/product/" + d2 + "/%%'"
                 " OR slider_image LIKE '%%/product/" + d2 + "/%%')")
sql = ("SELECT COUNT(*) AS 引用空目录的商品数 FROM nshop_tp8_v2.sp_goods WHERE "
       + " OR ".join(conds) + ";\n")
io.open('/tmp/empty_q2.sql', 'w', encoding='utf-8', newline='\n').write(sql)
print('conds', len(conds))
