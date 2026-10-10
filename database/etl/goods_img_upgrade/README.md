# 商品图片升级：CDN 缩略图 → 原图

## 背景
网站很多商品图片是数据源 CDN 的**缩略图**（立创 300×300、华秋 300×300），详情页看起来发虚。
其中立创商品占绝大多数：`sp_goods.Product_Source=2` 共 **124,759** 条。

| Product_Source | 含义 | 条数 | 原图尺寸 |
|---|---|---|---|
| 1 | 自营/敏连达 | 4,700 | 590×410 / 935×650（正常） |
| 2 | 立创 | 124,759 | 300×300（问题主体） |
| 3 | 华秋 | 4,533 | ~300×300（老数据；新导入 50 条为 900×900） |

## 立创：为什么能修
立创图片 CDN 同一文件名有两档目录：
- 缩略图 `https://alimg.szlcsc.com/upload/public/product/breviary/<日期>/<HASH>.jpg`（300×300）
- 原图   `https://alimg.szlcsc.com/upload/public/product/source/<日期>/<HASH>.jpg`（1300–2800px）

即**只需把 `/breviary/` 换成 `/source/`**。库内 `sp_goods.rsku` 存了立创编号（`|C48972264|`），
本地爬虫产出的 Excel（`Desktop/scrapy_excel` 等）里有「商品编号 + 轮播图图片链接」两列，
可还原出编号→缩略图 URL，替换后即为原图 URL。覆盖率 124,229 / 124,759 = **99.6%**。

替换是**原地覆盖** `/storage/product/<目录>/img_1.jpg`，**数据库零改动**
（详情页、图集、`media` JSON 引用的都是同一路径）。

## 流程
1. 本地（Windows）扫描爬虫 Excel，生成 编号→图片URL：
   `python extract_code_imgmap.py` → `code_imgmap.tsv`
2. 服务器导出库内行（rsku + slider_image）：
   ```sql
   SELECT rsku, slider_image FROM nshop_tp8_v2.sp_goods WHERE Product_Source=2;
   ```
   → `/tmp/lcsc_rows.tsv`
3. 服务器生成下载计划（`breviary`→`source`）：
   `python3 build_plan.py /tmp/lcsc_rows.tsv code_imgmap.tsv /tmp/lcsc_plan.tsv --breviary`
   → `lcsc_plan.tsv`（每行：目录 TAB 原图URL）
4. 分批限速下载覆盖：
   `nohup nice -n 19 ionice -c3 bash run.sh >/tmp/imgup/run.out 2>&1 &`

## 运行约束（不影响 test 站性能）
- 4 并发 × 每连接限速 400k ≈ 峰值 **1.2–1.6MB/s**（实测站内流量仅几十 KB/s）
- `nice -n 19` + `ionice -c3`（idle 级），CPU/磁盘 I/O 让位于站点进程
- 先写同目录临时文件、校验为合法 JPEG/PNG 且 ≥8KB 后再 `mv` **原子替换**，不会出现半截图
- 失败只记 `/tmp/imgup/log.txt`（FAIL/BADFILE/SMALL），不中断整批；脚本幂等可重跑

## 验收
- 抽样比对尺寸（应 ≥1000px）、HTTP 200、`Last-Modified` 更新
- 全量完成后统计 `find ... -name img_1.jpg -size -30k | wc -l` 应显著下降

## 回滚
把 `lcsc_plan.tsv` 中 URL 的 `/source/` 换回 `/breviary/` 重新跑一遍即可（缩略图可从同一 CDN 复现）。
计划文件与本次运行脚本已留档于服务器 `/www/wwwroot/backups/goods_img_upgrade_20261010/`。

## 华秋（Product_Source=3，未做）
老数据 4,483 条的原始图片 URL **没有留存**（库内只有本地路径）；华秋商城按编号/型号搜索
需要**会员登录**，裸抓的 `item.hqchip.com/api/v2/product/query` 有 ACL 拦截且返回错配数据。
要修需具备其一：① 华秋会员账号；② 当初产出这批数据的华秋爬虫 URL 清单。
