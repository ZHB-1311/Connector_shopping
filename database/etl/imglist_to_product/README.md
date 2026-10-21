# sp_goods.imglist / img3dlist 资源归位到 storage/product

## 目标
把 `sp_goods.imglist`（多图）与 `sp_goods.img3dlist`（3D 图集）里指向
`/storage/home/...`、`/storage/files/...` 的源文件，统一搬到该商品在
`public/storage/product/` 下的子目录，并把库里的路径改写成
`/storage/product/<子目录>/<文件名>`。

「商品对应的子目录」取值顺序（与商品既有资源保持一致）：
1. `ppdf` 形如 `/storage/product/<子目录>/...` 时的 `<子目录>`；
2. 否则 `slider_image` 里第一个 `/storage/product/...` 的目录；
3. 都没有则用 `sku`（SKU 含 `/` 时会自然形成多级目录，例如
   `HYC20M/F-BTB2XN-114/XXX`）。

> 注意：product 下的子目录并不总是 SKU——历史数据里有按产品名建目录的
> （如 `3004 3.0间距直针`、`PH 2.0 立贴`）。本脚本沿用商品自己已有的目录，
> 不另建 SKU 目录，避免同一商品资源散落两处。

## 执行（2026-10-21 已跑）
```bash
# 1) 导出待处理行（服务器）
docker exec mysql8-new mysql -uroot -p"$P" --default-character-set=utf8mb4 \
  nshop_tp8_v2 --batch --raw -e "
  SELECT id,sku,IFNULL(ppdf,''),IFNULL(slider_image,''),IFNULL(imglist,''),IFNULL(img3dlist,'')
  FROM sp_goods
  WHERE (imglist IS NOT NULL AND imglist NOT IN ('','[]'))
     OR (img3dlist IS NOT NULL AND img3dlist NOT IN ('','[]')) ORDER BY id;" > /tmp/imglists.tsv

# 2) 只读体检（源文件/目标目录/同名冲突）
python3 plan.py /tmp/imglists.tsv --write /tmp/imgplan.tsv

# 3) 执行：备份 -> 复制并 md5 校验 -> 更新库 -> 删除源文件
python3 apply.py /tmp/imglists.tsv --run --delete-source
```
`apply.py` 需以 **root** 执行（`storage/product` 下部分子目录与
`/www/wwwroot/backups` 归 root；不会写 `runtime/`）。
`--dry` 只打印前几条映射，`--run` 不带 `--delete-source` 时源文件保留。

## 本次结果
- 命中 39 个商品、145 个资源（imglist 9 条 / img3dlist 31 条非空）。
- 145 个文件全部复制到 `storage/product/<子目录>/`，md5 一致；源文件已删除。
- 145 条新路径 HTTP 200；旧路径 404（预期）。
- 库内已无 `imglist/img3dlist` 指向 `/storage/home/` 或 `/storage/files/`。
- 删除的源路径在全库任何字段均无其它引用（搬移前已核对）。

## 备份与回滚
目录 `/www/wwwroot/backups/new.dzyjzj.com/database/imglist_to_product_20261021_114933/`：
- `sp_goods_rows.sql.gz` — 39 行整行备份（`--no-create-info --complete-insert`）
- `source_files.tar.gz` — 145 个源文件（arcname 为去掉 docroot 的 `/storage/...` 路径）
- `update.sql` / `…rollback.sql` — 38 条 UPDATE（1 行两字段均为空未改）

回滚：
```bash
zcat .../imglist_to_product_20261021_114933.rollback.sql | \
  docker exec -i mysql8-new mysql -uroot -p"$P" --default-character-set=utf8mb4 nshop_tp8_v2
tar xzf .../source_files.tar.gz -C /www/wwwroot/new.dzyjzj.com/public
# 再删掉 product 子目录里本次新增的副本（按 update.sql 里的目标路径）
```

## 注意
- 只改 `sp_goods.imglist` / `img3dlist`；`slider_image`、`ppdf` 等未动。
- 这两个字段是 JSON 数组，读写端都按数组处理（`app/service/GoodsService.php`、
  `frontend/web/components/GoodsFloor.vue`、后台 `GoodsEditor.vue`），路径替换无需改代码。
- SQL 里的字符串用 `_utf8mb4 0x<hex>` 写入，避免中文/空格/引号转义问题。
