# 数据库重设计（nshop_tp8 → nshop_tp8_v2）

> 决策记录 + 运维手册。DDL 见 `schema.sql`，字段映射见 `mapping.md`，
> 迁移脚本见 `database/migrations/`，ETL 见 `database/etl/`。

## 1. 结论摘要

| 项 | 旧 | 新 |
|---|---|---|
| 实例 | `mysql` 容器，MySQL **5.7.42**，端口 3306（多站共用） | `mysql8-new` 容器，MySQL **8.0.46**，端口 **3307**（新站专用） |
| 库 | `nshop_tp8` | `nshop_tp8_v2` |
| 表数 | 174（含 17 张备份垃圾表） | **152** |
| 引擎 | 158 InnoDB / **16 MyISAM** | **全部 InnoDB** |
| 字符集 | 表级 utf8/utf8mb4 混用，列级 4 种排序规则混用 | **统一 utf8mb4 / utf8mb4_0900_ai_ci** |
| `sp_goods` 索引 | 除主键外 **0 个二级索引** | 15 个二级索引 + ngram 全文索引 + 2 个多值索引 |
| 商品域表 | 19 张 | **10 张** |
| 数据 | 78MB | 逐表校验 157/157 行数一致 |

## 2. 硬约束（用户指定，不得违反）

- **`/www/wwwroot/test.dzyjzj.com` 及其 `nshop` 库一律不碰**（含 `nshop_bak`、`nsshop`）。
  共享的 5.7 实例因此**不能升级、不能改配置** —— 这正是新库必须独立起 8.0 实例的原因。
- 目标规模：**30 万商品**（当前 4661，约 70 倍）。
- 后端代码可改，**对外 API 响应结构不变**（前端已上线）。
- **商品信息尽量收敛进 `sp_goods`，减少表数量**。

## 3. 关键决策与理由

| # | 决策 | 理由 |
|---|---|---|
| 1 | **独立 MySQL 8.0 容器**（同机 3307），而非复用/升级共享 5.7 | `utf8mb4_0900_ai_ci` 是 8.0 特性；升共享实例会波及 test 站。独立实例还顺带解锁 buffer pool（128MB → 2GB） |
| 2 | **商品附属数据并入 `sp_goods`**（JSON/TEXT 列） | 商品域 19 表 → 10 表；详情页从 5 次查询降到 1 次；`CateService::forDate`、`CartService` 的 N+1 顺带消失 |
| 3 | **分类关联 / 规格值 / 共享目录保持独立** | 它们是 M:N 关系表或共享目录，被 20+ 处筛选查询使用；塞进 JSON 会毁掉分类/规格筛选性能 |
| 4 | 交易域（订单/支付/退款/结算）**只规范化，不改语义** | 资金数据不押上赌桌；迁移后逐表校验行数 |
| 5 | 日志/统计表按 `RANGE(id)` **分区** | 不改主键、无外键冲突；保留策略走 `DROP PARTITION` |
| 6 | **不引入 migration 工具链**，用编号 SQL + `schema_migrations` 表 | 仓库原本没有任何迁移工具 |
| 7 | ES 复用已有 `elasticsearch:7.9.1`（9200），二期接入 | 单节点足够 30 万商品；同步用「定时增量 + 定期全量」，不引 canal |
| 8 | 型号检索用 **ngram 全文索引 + JSON 多值索引**，不引入中文分词 | 核心检索词是 `SIM 6PIN` 这类型号子串 |

### 与最初方案的偏离（需知悉）

- **字段命名**：原计划全库改用 `created_at`/`updated_at`/`deleted_at`。实际只在新表使用。
  存量表保留 `create_time`/`update_time`/`is_del`，因为这是 ThinkPHP 的自动时间戳约定。
- **分区**：只对 `sp_user_pv`、`sp_census_goods_detail` 两张纯统计表分区。
- **`sp_goods_card` 保留未删**：它是卡密库存（下单后发货时核销 `card_no/card_secret`），
  属订单履约数据而非商品信息，且支付流程 `OrderService::dealCardGoods` 依赖它。
  当前 `sp_goods.type` 全为 1（无卡密商品，表 0 行），功能处于闲置状态。
- **`sql_mode`**：源库是 `NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION`（**未开 ONLY_FULL_GROUP_BY**），
  应用现有 `GROUP BY goods.id` 查询依赖宽松模式。新实例设为 `sql_mode=NO_ENGINE_SUBSTITUTION`。
  另注：`sp_goods.update_time` 有 11 行 `'0000-00-00 00:00:00'`，开 `NO_ZERO_DATE` 会拒绝写入。

## 4. 商品域合并（19 → 10 表）

### 并入 `sp_goods` 的 6 个新列

| 新列 | 类型 | 来源表 | 内容 |
|---|---|---|---|
| `content` | MEDIUMTEXT | `sp_goods_content` | 图文详情（4320 行中 850 行非空，均值 19 字符） |
| `media` | JSON | `sp_goods_media` | `[{"type","name","path","main","sort"},...]`，14652 个文件 / 2554 商品 |
| `aliases` | JSON | `sp_goods_alias` | `["SIM7200-6-0-18-00-A",...]`，5060 条 / 4660 商品 |
| `skus` | JSON | `sp_goods_rule_extend` + `sp_goods_sku` | 多规格 SKU（源表均为 0 行） |
| `attrs` | JSON | `sp_goods_attr` | `[{"name","value"},...]`（源表 8 行） |
| `ensure_ids` | JSON | `sp_goods_ensure_relation` | `[1,2]`（源表 6 行） |

### 删除的表

| 表 | 行数 | 处置 |
|---|---|---|
| `sp_goods_media` | 14652 | → `sp_goods.media` |
| `sp_goods_alias` | 5060 | → `sp_goods.aliases` |
| `sp_goods_sku` | 0 | → `sp_goods.skus` |
| `sp_goods_rule_extend` | 0 | → `sp_goods.skus` |
| `sp_goods_content` | 4320 | → `sp_goods.content` |
| `sp_goods_attr` | 8 | → `sp_goods.attrs` |
| `sp_goods_ensure_relation` | 6 | → `sp_goods.ensure_ids` |
| `sp_goods_attr_tpl` | 2 | → `sp_sys_setting`（key=`goods_attr_tpl`） |
| `sp_goods_rule` | 795 | **直接废弃**：795 行全部是空壳（`item0~item14`/`rule`/`rules` 均为空） |

### 保留的 9 张（非「商品附属数据」）

`sp_goods_cate`、`sp_goods_cate_relation`（M:N，282 商品 1 类目 / 4380 商品 2 类目）、
`sp_goods_brands`、`sp_goods_ensure`、`sp_goods_rule_tpl` / `_items` / `_values` / `_value`（规格模板与规格值）、
`sp_goods_card`（卡密库存）。

### 多值索引（重要写法）

`aliases` / `ensure_ids` 建了 MySQL 8 多值索引。**查询必须把 JSON 路径内联写进 `MEMBER OF`，否则优化器退化为全表扫描**：

```sql
-- ✅ 走索引（type=ref, key=mvi_aliases）
SELECT id,name,sku FROM sp_goods
WHERE 'SIM7200-6-0-18-00-A' MEMBER OF (aliases->'$[*]');

-- ❌ 全表扫描
SELECT id,name,sku FROM sp_goods WHERE 'SIM7200-6-0-18-00-A' MEMBER OF (aliases);
```

实测 10 万行：索引 0.28ms vs 全扫 94ms（约 330 倍）。

建索引时**连接字符集必须是 utf8mb4**，否则路径会被写成 `_latin1'$[*]'`，优化器永远匹配不上。

## 5. `sp_goods` 索引清单

```
idx_seller/idx_cate/idx_brand/idx_sku/idx_spu/idx_glm
idx_list_all   (is_del,is_show,is_open,status)
idx_seller_list(seller_id,is_del,is_show,is_open)
idx_cate_list  (cate_id,is_del,is_show,is_open)
idx_sort(sort,sord)  idx_sales  idx_views  idx_price  idx_create  idx_update
ft_name_sku  FULLTEXT(name,sku) WITH PARSER ngram
mvi_aliases    多值索引 on CAST(aliases->'$[*]' AS CHAR(255) ARRAY)
mvi_ensure_ids 多值索引 on CAST(ensure_ids->'$[*]' AS UNSIGNED ARRAY)
```

> `media` **不做**多值索引：多值索引对每行索引值总长有 3072 字节硬上限，商品文件一多就超限
> （实测报 `ERROR 3906`）。详情页是读整行 JSON，不需要按文件路径反查。

## 6. 日志保留

```sql
ALTER TABLE sp_user_pv REORGANIZE PARTITION pmax INTO (
  PARTITION p3 VALUES LESS THAN (10000000), PARTITION pmax VALUES LESS THAN MAXVALUE);
ALTER TABLE sp_user_pv DROP PARTITION p0;
```

## 7. 部署与回滚

- 应用：`/www/wwwroot/new.dzyjzj.com/.env`
- 切换：`DATABASE = nshop_tp8_v2`、`HOSTPORT = 3307` → `systemctl restart php-fpm-80 php-fpm-74`
- **回滚（秒级）**：`cp .env.bak_20260917_dbswitch .env` 后重启 php-fpm。
  旧库 `nshop_tp8` 原样保留只读 ≥1 个月。
- **商品域合并回滚**：`/www/wwwroot/backups/goodsdomain_before_consolidate.sql`（9.5MB，
  含合并前 11 张表的完整数据）。
- 全量备份：`/www/wwwroot/backups/nshop_tp8_20260917.sql.gz`（9.3MB）
- 容器：`/b2b/mysql8/`（`data/` + `conf/my.cnf`），`docker restart mysql8-new`

## 8. 迁移批次回顾

| 批次 | 内容 | 状态 |
|---|---|---|
| B0 | 备份、起 8.0 容器、建库 | ✅ |
| B1–B5 | 全量导入（157 表规范化）+ 逐表行数校验 | ✅ 157/157 一致 |
| B2 | 商品媒体/别名 ETL | ✅ 14652 + 5060 行 |
| B6 | 统计表分区 + 索引 | ✅ 分区裁剪已验证 |
| B7 | 切换 `.env` + 冒烟 | ✅ 全站 200 |
| B8 | **商品域合并 19 → 10 表** | ✅ 见 §4 |
| B9 | ES 二期（ngram 索引 + 增量同步） | ⏳ 未开始 |

## 9. 应用侧改动索引

| 文件 | 说明 |
|---|---|
| `app/service/GoodsMediaService.php` | 读 `sp_goods.media`；目录扫描降级为兜底 |
| `app/service/GoodsSkuService.php` | **新增**：`sp_goods.skus` 的访问层（含 `adjustStock`） |
| `app/service/GoodsAttrTplService.php` | **新增**：属性模板存于 `sp_sys_setting` |
| `app/service/GoodsService.php` | 详情/搜索读新列；`findReplace` 改走 `aliases` 多值索引 |
| `app/traits/OrderTrait.php`、`extend/strategy/stock/impl/ComOrderStockImpl.php` | 多规格库存改走 `GoodsSkuService` |
| `app/index/service/{CateService,BrandsService}.php` | 去掉 `sp_goods_rule` 的 JOIN（该表为空壳） |
| `app/{admin,merchant}/service/GoodsService.php` | 编辑页读写 `content`/`attrs`/`ensure_ids` |
| `app/admin/service/{GoodsAttrService,GoodsEnsureService}.php` | 模板迁 `sp_sys_setting`；保障删除改摘 JSON |
| `addons/{seckill,bargain,groupon,vip,census}` | content / attr / sku 读取改新列 |

## 10. 二期待办

1. ES 索引 + 同步任务。
2. 收紧 `sql_mode`（先跑通全站接口）。
3. 日志保留定时任务。
4. 规格模板三表（`rule_tpl`/`_items`/`_values`）与 `rule_value` 的进一步收敛。
5. 补齐 1176 个未匹配素材目录（多为旧型号）。
