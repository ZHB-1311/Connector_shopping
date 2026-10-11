# -*- coding: utf-8 -*-
"""生成并执行「引用检查」：统计各表有多少行引用待删商品 id。"""
import io

ids = [l.strip() for l in io.open('/tmp/purge_ids.txt', encoding='utf-8') if l.strip()]
vals = ','.join('(%s)' % i for i in ids)

tables = ['sp_cart', 'sp_user_collection', 'sp_user_footprint', 'sp_user_pv',
          'sp_goods_card', 'sp_goods_rule_selected', 'sp_order_comment',
          'sp_coupon_goods', 'sp_integral_activity_goods', 'sp_seckill_activity_goods',
          'sp_integral_activity', 'sp_seckill_activity',
          'sp_seller_goods_cate_relation', 'sp_seller_log',
          'sp_census_goods', 'sp_census_goods_detail', 'bak0927hq_relation']

sql = ["DROP TABLE IF EXISTS nshop_tp8_v2._purge_ids;",
       "CREATE TABLE nshop_tp8_v2._purge_ids (id BIGINT PRIMARY KEY);",
       "INSERT INTO nshop_tp8_v2._purge_ids VALUES %s;" % vals]
for t in tables:
    sql.append(
        "SELECT '%s', COUNT(*) FROM nshop_tp8_v2.%s x JOIN nshop_tp8_v2._purge_ids p ON x.goods_id=p.id;" % (t, t))
io.open('/tmp/refcheck.sql', 'w', encoding='utf-8', newline='\n').write('\n'.join(sql) + '\n')
print('ids', len(ids), 'tables', len(tables))
