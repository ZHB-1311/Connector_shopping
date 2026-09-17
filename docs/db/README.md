# 数据库重设计（nshop_tp8 → nshop_tp8_v2）

> 决策记录 + 运维手册。DDL 见 `schema.sql`，字段映射见 `mapping.md`，
> 迁移脚本见 `database/migrations/`，ETL 见 `database/etl/`。

## 1. 结论摘要

| 项 | 旧 | 新 |
|---|---|---|
| 实例 | `mysql` 容器，MySQL **5.7.42**，端口 3306（多站共用） | `mysql8-new` 容器，MySQL **8.0.46**，端口 **3307**（新站专用） |
| 库 | `nshop_tp8` | `nshop_tp8_v2` |
| 表数 | 174（含 17 张备份垃圾表） | **161**（157 迁移 + 4 新增；垃圾表不入库） |
| 引擎 | 158 InnoDB / **16 MyISAM** | **全部 InnoDB** |
| 字符集 | 表级 utf8/utf8mb4 混用，列级 4 种排序规则混用 | **统一 utf8mb4 / utf8mb4_0900_ai_ci** |
| `sp_goods` 索引 | 除主键外 **0 个二级索引** | 15 个二级索引 + ngram 全文索引 |
| 数据 | 78MB | 逐表校验 157/157 行数一致 |

## 2. 硬约束（用户指定，不得违反）

- **`/www/wwwroot/test.dzyjzj.com` 及其 `nshop` 库一律不碰**（含 `nshop_bak`、`nsshop`）。
  共享的 5.7 实例因此**不能升级、不能改配置** —— 这正是新库必须独立起 8.0 实例的原因。
- 目标规模：**30 万商品**（当前 4661，约 70 倍）。
- 后端代码可改，**对外 API 响应结构不变**（前端已上线）。

## 3. 关键决策与理由

| # | 决策 | 理由 |
|---|---|---|
| 1 | **独立 MySQL 8.0 容器**（同机 3307），而非复用/升级共享 5.7 | `utf8mb4_0900_ai_ci` 是 8.0 特性；升共享实例会波及 test 站。独立实例还顺带解锁 buffer pool（128MB → 2GB） |
| 2 | **原地演进式重建**，不重命名现有列 | 110+ 张尾部表改名需要重写全站代码，收益为零、风险极高。改名收益集中在**新增表**上实现 |
| 3 | 新增 `sp_goods_media` / `sp_goods_alias` / `sp_goods_sku` | 见 §4 |
| 4 | 交易域（订单/支付/退款/结算）**只规范化，不改语义** | 资金数据不押上赌桌；迁移后逐表校验行数 |
| 5 | 日志/统计表按 `RANGE(id)` **分区** | 不改主键、无外键冲突；保留策略走 `DROP PARTITION` |
| 6 | **不引入 migration 工具链**，用编号 SQL + `schema_migrations` 表 | 仓库原本没有任何迁移工具；为 4 千商品的项目引入新工具链不划算 |
| 7 | ES 复用已有 `elasticsearch:7.9.1`（9200），二期接入 | 单节点足够 30 万商品；同步用「定时增量 + 定期全量」，不引 canal |
| 8 | 型号检索用 **ngram 全文索引**，不引入中文分词 | 核心检索词是 `SIM 6PIN` 这类型号子串，ngram 更对路 |

### 与最初方案的偏离（需知悉）

- **字段命名**：原计划全库改用 `created_at`/`updated_at`/`deleted_at`。实际只在新表使用。
  存量表保留 `create_time`/`update_time`/`is_del`，因为这是 ThinkPHP 的自动时间戳约定，
  且全站代码大面积依赖；改名属于纯装饰性变更。
- **分区**：只对 `sp_user_pv`、`sp_census_goods_detail` 两张纯统计表分区。
  其余日志表数据量小（< 10 万行），补时间索引即可，分区反而增加维护面。
- **规格 EAV**：`sp_goods_rule.item0~item14`（795 行）**保留未删**，
  新的 `sp_goods_sku` 已建好待用。代码切换是二期工作。
- **`sql_mode`**：源库是 `NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION`（**未开 ONLY_FULL_GROUP_BY**），
  应用现有 `GROUP BY goods.id` 查询依赖宽松模式。新实例设为
  `sql_mode=NO_ENGINE_SUBSTITUTION` 以保持行为一致。**收紧前必须先在 8.0 上跑通全站接口。**
  另注：`sp_goods.update_time` 有 11 行 `'0000-00-00 00:00:00'`，开 `NO_ZERO_DATE` 会拒绝写入。

## 4. 新增表

### `sp_goods_media` —— 取代「实时扫描 storage/public 目录」

旧方案每次商品详情请求都要 `scandir` 4123 个目录并做模糊匹配，在 30 万商品下不可行。
ETL 一次性把文件元数据全部入库，详情页变成**单次索引查询、零磁盘 IO**。

来源两路：`sp_goods` 历史字段（slider_image/imglist/img3dlist/logoimg/img2d/img3d/sgsimg/comimg/epdf/ppdf）
+ `public/storage/public/<型号目录>` 实体文件。

ETL 结果（`database/etl/media_index.php`）：

```
goods=4661
db_media_ok=1303    db_media_dead=26288     # 历史路径 95% 已失效（文件被删）
dirs=4123  dir_matched=2947  dir_unmatched=1176
dir_media_ok=13349  dir_skipped=4918        # 跳过 0 字节 / 含「副本」「调整」
total=14652 行，覆盖 2554 个商品，其中 2167 个有主图
```

字段：`file_type`(image/pdf/cad/doc/archive/other)、`source`(db/dir)、`source_field`、
`file_path`/`file_url`/`file_ext`/`file_size`、`is_main`（每商品至多 1，优先级 slider_image > 目录首图）、`sort`。

### `sp_goods_alias` —— 取代 `rsku` / `osku` 的竖线分隔字符串

旧代码用 `LIKE '%|x|%'` 查替代型号（全表扫）。现在每个型号一行，`UNIQUE(goods_id,alias)` + `KEY(alias)` 可精确索引命中。
共 5060 行，覆盖 4660 个商品。

### `sp_goods_sku` —— 取代 `sp_goods_rule.item0~item14` 的 EAV 反模式

结构照搬已被弃用的 `sp_goods_rule_extend`（该表在原库即为空）。
`UNIQUE(goods_id,sku_key)`。**当前为空**，等待二期代码切换。

## 5. `sp_goods` 索引清单

```
idx_seller/idx_cate/idx_brand/idx_sku/idx_spu/idx_glm
idx_list_all   (is_del,is_show,is_open,status)
idx_seller_list(seller_id,is_del,is_show,is_open)
idx_cate_list  (cate_id,is_del,is_show,is_open)
idx_sort(sort,sord)  idx_sales  idx_views  idx_price  idx_create  idx_update
ft_name_sku FULLTEXT(name,sku) WITH PARSER ngram
```

## 6. 日志保留

```sql
-- 新增分区（按 id 单调递增 = 时间递增）
ALTER TABLE sp_user_pv REORGANIZE PARTITION pmax INTO (
  PARTITION p3 VALUES LESS THAN (10000000), PARTITION pmax VALUES LESS THAN MAXVALUE);
-- 清理旧分区
ALTER TABLE sp_user_pv DROP PARTITION p0;
```

## 7. 部署与回滚

- 应用：`/www/wwwroot/new.dzyjzj.com/.env`
- 切换：`DATABASE = nshop_tp8_v2`、`HOSTPORT = 3307` → `systemctl restart php-fpm-80 php-fpm-74`
- **回滚（秒级）**：`cp .env.bak_20260917_dbswitch .env` 后重启 php-fpm。
  旧库 `nshop_tp8` 原样保留只读 ≥1 个月。
- 新库整体丢弃：`DROP DATABASE nshop_tp8_v2`（旧库不受影响）。
- 全量备份：`/www/wwwroot/backups/nshop_tp8_20260917.sql.gz`（9.3MB）
- 容器：`/b2b/mysql8/`（`data/` + `conf/my.cnf`），`docker restart mysql8-new`

## 8. 迁移批次回顾

| 批次 | 内容 | 状态 |
|---|---|---|
| B0 | 备份、起 8.0 容器、建库 | ✅ |
| B1–B5 | 全量导入（157 表规范化）+ 逐表行数校验 | ✅ 157/157 一致 |
| B2 | 商品媒体/别名 ETL | ✅ 14652 + 5060 行 |
| B6 | 统计表分区 + 索引 | ✅ 分区裁剪已验证 |
| B7 | 切换 `.env` + 冒烟 | ✅ 全站 200，API 正常 |
| B8 | ES 二期（ngram 索引 + 增量同步） | ⏳ 未开始 |

## 9. 二期待办

1. 应用代码切到 `sp_goods_media`（已完成）/ `sp_goods_alias` / `sp_goods_sku`；
   规格改读 `sp_goods_rule_value` 的规范化替代。
2. 删除 `sp_goods_rule.item0~item14` 与 6 张冗余规格表。
3. 收紧 `sql_mode`（先跑通全站接口）。
4. 日志保留任务（crontab）。
5. ES 索引 + 同步任务。
6. 补齐 1176 个未匹配素材目录（多为旧型号）。
