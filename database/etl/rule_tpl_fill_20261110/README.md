# 补齐二级分类规格模板 + 回填规格勾选（2026-11-10）

## 背景
`sp_goods_cate` 有 336 个启用的二级分类，其中 **133 个没有自己的规格模板**（`sp_goods_rule_tpl` 无该 cid 的行），
后台商品编辑器只能回退到一级模板或空模板。11-09 17:56 导入的 2034 个爬虫商品（`Product_Source=6`）里
**1883 个**落在这 133 个分类中。

## 口径
- 规格项/值来源 = 该分类**自己在售商品** `sp_goods.attrs` 的并集（不借用父级模板，避免与子类实际参数不符）。
- 同义参数名归一到站内既有规范名（`极性→公母`、`触芯数量→总PIN数`、`连接器安装→安装方式`、
  `触点材料→触头材质`、`连接器主体材料→外壳材料` 等），否则同一含义会建出两个规格项。
- 不进筛选面的字段：`品牌`（厂商名，走供应商绑定）、`SVHC`、`产品范围`、`长x宽`、`规格`、`温度范围`、
  `每个`、`标准`、`是否无铅`、`原始制造商`、`RoHS`、`无铅`。
- 模板 `pid` 按代码口径写**父分类 id**（`GoodsRuleService::makeTree()` 以 cid 为键、用 pid 匹配父 cid）。

## 执行结果（2026-11-10 12:13–12:19）
| 步骤 | 脚本 | 结果 |
|---|---|---|
| 建二级模板 | `build_rule_tpl.php run` | **125** 个模板 / 813 规格项 / 2829 规格值（8 个分类无商品或无可用参数，跳过） |
| 补根模板 | `fill_root_tpl.php run` | 348 OPS / 119 屏蔽罩固定夹 / 364 OCULINK / 587 线材 共 4 个空根，使子模板能挂进后台树 |
| 回填勾选 | `backfill_selected.php run` | **2460** 个商品 / **16469** 行 `sp_goods_rule_selected`（写入后删 1 条同值重复，实际 16468） |

- 后台树自检：顶层 63 个；连接器 409 子模板 94（+42）、线材 587 子模板 9、铜柱螺丝 154 子模板 2。
- 前台筛选自检（606 D-SUB）：20 个规格项中 19 项有货可点。
- 幂等：两个脚本重跑 dry 均为 0。

## 备份与回滚
备份目录 `/www/wwwroot/backups/new.dzyjzj.com/database/`：
- `rule_tpl_before_fill_20261110_20261110_121340.sql.gz` — 建模板前 `sp_goods_rule_tpl/item/option` 全量
- `rule_selected_before_backfill_20261110_121632.sql.gz` — 回填前 `sp_goods_rule_selected` 全量
- `rule_backfill_rollback_20261110/` — 逐行 DELETE 回滚清单（16469 条）+ 三个脚本原件

回滚：
```bash
# 只撤回填
grep '^DELETE' /www/wwwroot/backups/new.dzyjzj.com/database/rule_backfill_rollback_20261110/sel_full_batch.log \
  | docker exec -i mysql8-new mysql -uroot -p<密码> --default-character-set=utf8mb4 nshop_tp8_v2
# 撤模板（三张表还原）
gunzip -c .../rule_tpl_before_fill_20261110_*.sql.gz | docker exec -i mysql8-new mysql -uroot -p<密码> nshop_tp8_v2
```
回滚后清 `runtime/cache/*` 并对 php-fpm 8.2 master `kill -USR2`。

## 未覆盖
- 837 个 `Product_Source=2` 商品 `attrs` 为空，回填不到勾选；需要先补参数。
- 旧数据里存在 46990 条悬空 `item_id` 的勾选行（指向已删除的规格项），本次未处理。
- 线材 587 下 9 个子类只建出「包装/方式」一项（爬虫数据只有品牌和包装），华秋/立创筛选面接口未接。
