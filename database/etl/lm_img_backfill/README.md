# 络盟（element14）无图商品补图（2026-11-10）

## 背景
11-09 导入的 `Product_Source=6`（e络盟爬虫 Excel `e络盟2026119爬取18110条.xlsx`）共 2078 条，
其中 **850 条** `logoimg=''`、`slider_image='[]'`：
Excel 里本来有「图片链接」，但商品目录下只有 `datasheet.pdf`，没有 `img_1.jpg` → 图片下载任务失败，
字段一直没回填（`media` 里也只有 pdf 条目）。

## 补图链路（只补数据、不猜图）
1. `backfill_lm_imgs.php --dry|--run`（服务器跑）
   - 读 `/tmp/lm_imgs_merged.json`（型号 → 图片链接；依据爬虫 Excel 的「图片链接」列，按型号归并）
   - 下载到 `public/storage/product/<goods_safe_name(sku)>/img_1.jpg`
   - 回填 `slider_image=["/storage/product/<dir>/img_1.jpg"]`、`logoimg=<水印缓存地址>`、`media` 首位插入 image 条目
   - 回滚 SQL 写 `/tmp/backfill_lm_imgs_rollback_*.sql`（边跑边写），跑完由 root 复制到 `backups/new.dzyjzj.com/database/`
2. `element14.cn` 的 EdgeOne 对部分图片返回 567 → 失败清单 `/tmp/lm_dl_failed.tsv`
3. `dl_uk_list.php`（**本地**跑）把失败清单逐条换成 `uk.farnell.com` 同路径下载（同一 farnell 图库），
   成功文件放 `<outDir>/<序号>.jpg` + `map.json`
4. `apply_local_imgs.php`（服务器跑）把第 3 步的文件放到 `<SKU>/img_1.jpg` 并回填同样的三列

## 结果（2026-11-10）
- 850 → **44** 条仍无图：其中 40 条爬虫 Excel 本身没有「图片链接」，4 条（242102/242123/242105/22-28-6100）链接已失效（404）
- 已补 806 条：`logoimg` 全部为 `watermark_image_cache` 地址，`media` 内 image 条目齐全
- 回滚脚本：`backups/new.dzyjzj.com/database/backfill_lm_imgs_rollback_step1_20261110_091911.sql`、
  `backups/new.dzyjzj.com/database/apply_local_imgs_rollback_20261110_094024.sql`（逐行恢复原值）
- 注意：图片文件本身**不会**被回滚 SQL 删除，回滚后目录里会多出 `img_1.jpg`（不影响前台，字段为空即不展示）

## 注意
- 目录名一律用 `goods_safe_name(sku)`（`/`→`-`、去首尾点与空格），与爬虫导入口径一致
- 不经 `/storage/product/<原始 sku>/` 直接拼路径，否则带 `/`、`..` 的型号会找不到或越界
