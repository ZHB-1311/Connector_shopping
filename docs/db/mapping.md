# 字段映射（旧 → 新）

存量表**列名不变**（见 `README.md` §3 决策 2），本文件只记录**新增表的来源**，
以及原库中被新表取代的字段。

## `sp_goods_media`

| 来源 | 位置 | 说明 |
|---|---|---|
| `slider_image` | `sp_goods` | JSON 数组 `["/storage/Product/.../1.JPG"]` → 多行 |
| `imglist` | `sp_goods` | JSON 数组 → 多行 |
| `img3dlist` | `sp_goods` | JSON 数组，3D 文件 → `file_type='cad'` |
| `logoimg` | `sp_goods` | 单路径 |
| `img2d` / `img3d` | `sp_goods` | 单路径，dwg/igs → `cad` |
| `sgsimg` / `comimg` / `epdf` / `ppdf` | `sp_goods` | 单路径，pdf → `pdf` |
| `public/storage/public/<型号目录>/*` | 文件系统 | `source='dir'`，按商品名匹配目录 |

字段映射：

| 新字段 | 来源 |
|---|---|
| `goods_id` | `sp_goods.id` |
| `seller_id` | `sp_goods.seller_id` |
| `file_type` | 由扩展名推断：jpg/png/gif/webp→`image`；pdf→`pdf`；dwg/igs/stp/step→`cad`；doc/xls→`doc`；zip/rar→`archive` |
| `source` | `db`（历史字段）/ `dir`（目录扫描） |
| `source_field` | `slider_image` / `imglist` / `logoimg` / … |
| `file_name` | 文件名 |
| `file_path` | 相对 `public/` 的路径，如 `storage/public/SIM 6PIN 掀盖/1.JPG` |
| `file_url` | `/` + `file_path`（读取时逐段 rawurlencode） |
| `file_ext` | 扩展名（小写） |
| `file_size` | 实际字节数（0 字节文件不入库） |
| `is_main` | 每商品至多 1：`slider_image` 优先，否则目录首图 |
| `sort` | 目录内按「产品图 > 工程图 > 承认书 > SGS > 其他」排序后的序号 |

过滤规则（ETL 阶段丢弃）：
- 文件大小 ≤ 0
- 文件名含 `副本` 或 `调整`
- 路径在磁盘上不存在（历史死链 26288 条）

## `sp_goods_alias`

| 新字段 | 来源 |
|---|---|
| `goods_id` | `sp_goods.id` |
| `alias` | `rsku` / `osku` 按 `\|` 拆行；`glm` 单值 |
| `alias_type` | `rsku` / `osku` / `glm` |
| `sort` | 拆行顺序 |

例：`rsku = "|SIM7200-6-0-18-00-A|"` → `(2818, 'SIM7200-6-0-18-00-A', 'rsku', 0)`

**替代的旧查询**：`$where[] = ['rsku', 'like', "%|$word|%"];`（`GoodsService.php:537`）
→ 改为 `Db::name('goods_alias')->where('alias', $word)->column('goods_id')`

## `sp_goods_sku`

| 新字段 | 来源 |
|---|---|
| `goods_id` | `sp_goods_rule_extend.goods_id` |
| `sku_key` | `sp_goods_rule_extend.sku`（规格值 id 组合） |
| `price` / `cost_price` / `original_price` | 同名列 |
| `stock` / `sales` / `weight` / `volume` | 同名列 |
| `bar_code` | `sp_goods_rule_extend.bar_code` |
| `spu` | `sp_goods_rule_extend.spu` |
| `image` | `sp_goods_rule_extend.image` |

**取代**：`sp_goods_rule` 的 `item0`~`item14`（EAV 15 列 + 15 个单列索引）。
原表 `sp_goods_rule_extend` 在迁移时为空，故 `sp_goods_sku` 当前无数据。

## 未迁移的表（有意丢弃）

17 张备份/垃圾表，占旧库数据量近一半（~40MB）：

```
crontab_task_log_202401        sp_goods_bak_20260828          sp_goods_bak_20260829
sp_goods_bak_20260829b         sp_goods_bak_bzdw_20260829     sp_goods_bak_bzs_20260829
sp_goods_bak_pin_20260831_v2   sp_goods_bak_pin_applied_20260831
sp_goods_bak_pricemode_20260829 sp_goods_beizhu_bak_20260831
sp_goods_content_bak_20260831  sp_goods_pin_bak_20260831      sp_poster_bak_20260915
sp_sys_setting_bak_20260829    sp_user_group_bak_20260914     sp_user_groupid_bak_20260914
sp_admin_node_bak_20260915
```

旧库 `nshop_tp8` 中它们**原样保留**，未删除。如需回查：
`mysqldump nshop_tp8 <表名>`。

## 规格相关表（保留原名，二期再动）

| 表 | 行数 | 说明 |
|---|---|---|
| `sp_goods_rule_tpl` | 115 | 规格模板 |
| `sp_goods_rule_items` | 449 | 模板下的规格项 |
| `sp_goods_rule_values` | 1831 | 模板下的规格值 |
| `sp_goods_rule_value` | 39137 | 商品 → 规格值（实际使用中） |
| `sp_goods_rule` | 795 | 遗留：item0~14 EAV |
| `sp_goods_rule_extend` | 0 | 遗留：SKU 表（已空） |
