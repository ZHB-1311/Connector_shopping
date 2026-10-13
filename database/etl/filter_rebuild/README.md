# 分类筛选规格重建（连接器 / 端子 / 按键开关）

把三大类（`sp_goods_cate` 409 连接器 / 390 端子 / 370 按键开关）及其 100 个子类目的
**筛选规格项 + 全部选项值 + 商品已选关联**重建一遍，数据源为立创爬虫导出 Excel 的商品参数，
与库内 `sp_goods.attrs` 的并集合并。

## 数据源与口径

- **立创参数（权威）**：`Desktop/scrapy_excel/{连接器,端子,按键开关}子分类/*.xlsx`，每行一个立创商品，
  「商品参数」列形如 `锁定特性:翻盖式; 触点数量:40P; 间距:0.5mm; ...`（立创中文参数名）。
  ⚠ 导出按销量排序、每子类最多 **1500 行**，故选项集不全，需与商品 attrs 合并。
- **合并来源**：`sp_goods.attrs`（商品「参数」JSON），仅取 **立创/自营来源**（`Product_Source IN (1,2)`），
  避免混入华秋（`Product_Source=3`）的参数名（长x宽/尺寸、制造商、封装/外壳…）。
- **合成项**：`品牌`（← Excel 品牌名称列）、`包装/方式`（← Excel 包装方式列）。
- **父类目模板 = 全部子类之并集**（409/390/370 各建一份），子类各建一份。

## 步骤

1. 导出类目树（`id\tpid\tname`，含三大类树）：
   ```bash
   docker exec mysql8-new mysql --default-character-set=utf8mb4 -uroot -p'***' nshop_tp8_v2 -N \
     -e "SELECT id,pid,name FROM sp_goods_cate WHERE id IN (409,390,370) OR pid IN (409,390,370) ORDER BY pid,id;" > cates.tsv
   ```
2. 生成中转表 SQL（Excel 参数并集 → `sp_rule_facet_stage`）：
   ```bash
   python build_from_excel.py cates.tsv "<scrapy_excel 根目录>" stage.sql
   ```
3. 上传 `stage.sql`、`rebuild_filter.sql` 到服务器 `/tmp`。
4. 备份四表：
   ```bash
   docker exec mysql8-new mysqldump -uroot -p'***' --default-character-set=utf8mb4 --single-transaction \
     nshop_tp8_v2 sp_goods_rule_tpl sp_goods_rule_item sp_goods_rule_option sp_goods_rule_selected \
     | gzip > /www/wwwroot/backups/new.dzyjzj.com/database/sp_goods_rule_before_rebuild_<ts>.sql.gz
   ```
5. 执行（先中转，再重建）：
   ```bash
   docker exec -i mysql8-new mysql --default-character-set=utf8mb4 -uroot -p'***' nshop_tp8_v2 < /tmp/stage.sql
   docker exec -i mysql8-new mysql --default-character-set=utf8mb4 -uroot -p'***' nshop_tp8_v2 < /tmp/rebuild_filter.sql
   ```
6. 清前台缓存并重载 opcache：
   ```bash
   rm -rf /www/wwwroot/new.dzyjzj.com/runtime/cache/*
   kill -USR2 <php-fpm 8.2 master pid>     # 站点跑 PHP 8.2
   ```

## 结果（2026-10-13 实测）

| 指标 | 重建前 | 重建后 |
|---|---|---|
| tpl | 208 | 95（只给有数据的类目，含 3 个父类目） |
| item | 2,099 | 1,865 |
| option | 72,358 | 36,942 |
| selected | 976,445 | 1,329,950 |

- tpl 变少是因为此前「父模板 + 子模板」重复存同一规格项（选项 id 不同，靠 `CateService::ruleOptionClasses`
  归并绕过）；本次父类目只存一份并集。
- `selected` 变多是因为覆盖了全部立创在售商品（约 12.3 万），此前只覆盖约 8.3 万。

## 回滚

1. 还原四表：`gunzip -c <备份>.sql.gz | docker exec -i mysql8-new mysql -uroot -p'***' nshop_tp8_v2`
2. 清 `runtime/cache/*` + 重载 php-fpm。
3. （若已部署）还原 `app/index/service/CateService.php`、`frontend/web` 构建产物。

## 配套后端改动

`app/index/service/CateService.php::ruleOptionClasses()`：父类目除向上找父链外，**也纳入其子类模板**。
否则父类目页（/cate/409）的面板项来自父模板，而商品的已选行挂在子类模板上 → 计数恒为 0、筛不出商品。

## 已知缺口

- **封装/规格**：立创的封装字段（`encapStandard`，如 `SMD,P=0.5mm,卧贴`）不在爬虫 Excel 也不在 `sp_goods.attrs`
  里，本次未建该筛选项。需要时可用 LCSC 接口 `wmsc.lcsc.com/ftps/wm/…`（免鉴权，`product/detail` 返回 `encapStandard`）
  按商品编号补，量约 6 万次请求。
- **品牌选项**仅 Excel 中的 54 个（本站在售品牌由 `goods.brand_id` 聚合，面板「品牌」分组不受影响）。
- **华秋来源商品**（4,492 条）未建已选关联，其参数名与立创不同，不纳入本次筛选。
- 爬虫 Excel 缺 8 个子类文件（连接器 3 / 端子 1 / 按键开关 4），这些子类无独立模板，回退父类目模板。
