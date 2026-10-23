# sp_goods.rsku 补回（2026-10-22）

事故背景见 `docs/incidents.md`「事故二：`sp_goods` 整表被 DROP」与 `AGENTS.md`「补回 sp_goods.rsku」。

## 源数据

事故前整表备份（2026-10-15 15:07）：

```
/www/wwwroot/backups/new.dzyjzj.com/database/sp_goods_before_idx_admin_list_20261015_150729.sql.gz
```

## 复现步骤

1. 导入临时库（**不要**导入生产库）：

```
docker exec -i mysql8-new mysql -uroot -p"$P" \
  -e "DROP DATABASE IF EXISTS tmp_rsku_fix; CREATE DATABASE tmp_rsku_fix DEFAULT CHARACTER SET utf8mb4;"
zcat sp_goods_before_idx_admin_list_20261015_150729.sql.gz \
  | docker exec -i mysql8-new mysql -uroot -p"$P" --default-character-set=utf8mb4 tmp_rsku_fix
```

2. 执行 `restore_rsku_20261022.sql`（只填空值、排除测试垃圾值、分 id 区间批量更新）。
   脚本会建回滚表 `sp_goods_rsku_bak_20261022_173210`。

3. 执行 `verify_rsku_20261022.sql` 核对：补后非空数、与备份差异、生成列/全文索引命中。

4. 清理临时库：

```
docker exec -i mysql8-new mysql -uroot -p"$P" -e "DROP DATABASE IF EXISTS tmp_rsku_fix;"
```

5. 清缓存（必须用 www 用户；`runtime` 有 root 属主文件时 cache 写入会失败）：

```
chown -R www:www /www/wwwroot/new.dzyjzj.com/runtime
su -s /bin/bash www -c "/www/server/php/82/bin/php bump_cache.php"
```

## 本地 Excel 交叉校验

`collect_local_map.py <excel_root> <missing_tsv> [out_tsv]` 扫描本地 Excel 的「型号 / 商品编号」列，
统计对库内缺失 `rsku` 行的覆盖率，并与备份值比对。本次结果：812 个文件、238,656 个唯一型号；
对 127,218 个可回填行中有交集的 105,081 行，一致 104,301 行（99.26%）。

## 回滚

```
docker exec -i mysql8-new mysql -uroot -p"$P" nshop_tp8_v2 < rollback_rsku_20261022.sql
```

（或执行服务器备份目录下的 `rsku_restore_rollback_20261022_173210.sql`；改前整表备份为
`sp_goods_before_rsku_restore_20261022_173210.sql.gz`。）

## 2026-10-23 追加：修复 rsku 被覆盖 + PS=2/3 隐藏

在 10-22 补回之后，有人把 PS=2/3 的 `rsku` 整体覆盖成 `|C259786|`（并用同一值写了 `rsku_hidden`）。
`fix_rsku_hide_ps23_20261023.sql` 做两件事：

1. 重新从 10-15 备份还原被覆盖的 `rsku`（`id=86904` 原本就是该值，保留；两行非 PS2/3 不在备份内，未动）；
2. `UPDATE sp_goods SET rsku_hidden = rsku WHERE Product_Source IN (2,3)`，实现替代料号全部隐藏。

执行后核对：PS=2/3 的 `rsku_hidden <> rsku` 为 0；PC 详情 `rskus` 为空、`rsku_hidden_list` 可见；
按编号搜索仍命中（`search_norm` 含 rsku）。回滚见 `rollback_rsku_hide_20261023.sql`（会退回覆盖态）。
