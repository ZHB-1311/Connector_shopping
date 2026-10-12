# 华秋商品补 datasheet.pdf

## 背景
2026-10-11「无PDF商品清理」时留了 **17 条「源站有 PDF 链接、当年没下载」** 的商品不删（见
`../goods_img_upgrade/README.md`），其中 **10 条是华秋（`Product_Source=3`）**——它们
`sp_goods.ppdf`/`epdf` 为空、磁盘 `storage/product/<sku>/` 下只有 `img_1.jpg` 没有 `datasheet.pdf`。
2026-10-12 用华秋商城会员 cookie 调其搜索接口把这份 datasheet 补齐。

这 10 条也是**当前全部** `Product_Source=3` 且无 PDF 的商品（其余 4,483 条都有）。

## 接口
`POST https://search.hqchip.com/search/v1/goods`，body `{"keyword":"<型号>","page":1,"limit":20}`，
带会员 Cookie（`ICC_auth_hqchip` / `ICC_user_id` / `ICC_session_key`）。返回体里按
`erpGoodsSn == 华秋编号(G…)` 精确匹配，取 **`docUrl`**（数据手册 PDF 直链，形如
`https://file.huaqiu.com/web2/M00/xx/xx/<hash>.pdf`；部分带 `?<文件名>.pdf` 查询串，无影响）。

- 下载直链走 `file.huaqiu.com`；个别 URL 为 `file1.huaqiu.com`。**两域名互为镜像**，若一侧
  403 就换成另一侧（同路径）。
- 华秋编号来自 `sp_goods.rsku`（形如 `|G6578049|`，取竖线内内容）。

## 流程
1. 从库里导出目标行：`id / sku / rsku / Product_Source`（本目录 `targets.tsv` 即本次 10 条）。
2. 查 docUrl：`python hq_lookup_docs.py <in.tsv> <docs.tsv>`
   → `id / sku / code / docUrl / detailUrl / goodsName / goodsDesc`
3. 下载 PDF：`python hq_dl_pdf.py <docs.tsv> <outdir>`（校验 `%PDF-` 头、自动镜像重试）
4. 上传并落位（服务器）：
   ```
   cp <sku>.pdf /www/wwwroot/new.dzyjzj.com/public/storage/product/<sku>/datasheet.pdf
   chown www:www …; chmod 644 …
   ```
5. 回写库：`UPDATE sp_goods SET ppdf='/storage/product/<sku>/datasheet.pdf',
   epdf='/storage/product/<sku>/datasheet.pdf' WHERE id=<id>;`
   （与全库既有 13 万+ 条同格式，`epdf`=水印版、`ppdf`=原图，普通用户走 `epdf`）

## Cookie
运行时从 `%HQ_BASE%`（默认 `%LOCALAPPDATA%\Temp\hqpdf`）下的 `cookie.txt` 读取，**不入库**。
Cookie 过期后按上面接口重新在浏览器 F12 里取一份放回即可。

## 本次结果（2026-10-12）
10/10 查到 docUrl 并下载成功（97KB–2.0MB，均为合法 PDF）。`datasheet.pdf` 已落位、
`ppdf`/`epdf` 已回写；`/storage/product/<sku>/datasheet.pdf` 直链 200。
普通用户侧 `epdf` 走实时水印缓存（`/storage/watermark_image_cache/product/<sku>/datasheet.pdf`），
FPDI 解析不了的由 `../watermark_pdf_gs.sh`（root crontab `*/2`）用 ghostscript 补做。

| id | sku | 华秋编号 | 华秋商品描述 | 大小 |
|---|---|---|---|---|
| 301583 | TS-1086EV-AR03526 | G4689694 | 轻触开关 4.6*3.5*1.82mm 卧贴 | 404KB |
| 301584 | SM5-167D-1 | G6635414 | 检测开关 插件 单刀双掷 | 1.19MB |
| 301586 | 700302202 | G0557946 | 适用于15/32衬套 镀镍 | 2.03MB |
| 301590 | T2050102101-000 | G3445152 | 线对线连接器 12-26AWG | 1.27MB |
| 301609 | 5194TR | G6578049 | 测试点/测试插座/测试插针 | 131KB |
| 301615 | 115B-AAA0-R01 | G6641203 | SD/SIM/TF卡插座 6Pin 翻盖式 | 326KB |
| 301620 | 10150-6000EC | G3625171 | SATA/SAS连接器 50Pin | 1.01MB |
| 301623 | 35RASMT4BHNTRX | G0051296 | 音频和视频连接器 卧贴 | 104KB |
| 301627 | 7116-4026 | G5053734 | 汽车连接器 | 205KB |
| 301628 | 7116-3285-02 | G5957814 | 汽车连接器 | 96KB |

## 备份与回滚
- DB 行备份：`/www/wwwroot/backups/hq_pdf_fill_20261012_145658/sp_goods_10rows_before.sql.gz`
  （含 10 行完整 INSERT；回滚：`zcat … | docker exec -i mysql8-new mysql -uroot -p… nshop_tp8_v2`）
- 文件回滚：删掉各 `<sku>/datasheet.pdf` 即可（库内 `ppdf`/`epdf` 还原为空由上面备份的 INSERT 覆盖）。

## 追加：JXT4-1128HL（id 247222，「弯插 不带LED」）
用户清单第 11 行 **「弯插 不带LED」** 实为商品 **`JXT4-1128HL`（id 247222，`Product_Source=2` 立创，
`rsku=|C6281731|`）的「商品名称」**，不是华秋。同样属「源站有 PDF 链接、当年没下」的 17 条之一。

- 爬虫 Excel 里的立创直链 `atta.szlcsc.com/.../datasheet_jxt4series_j502-c_5-23_….pdf` **已失效**
  （OSS `NoSuchKey`，文件被删）。
- 华秋也收录了该型号：`erpGoodsSn=G10986692`，desc「1 端口 RJ45通孔 10G Base-T，AutoMDIX」，
  `docUrl = //file1.huaqiu.com/web2/M00/B5/6D/wKgZomV0KKeACR-fAAiJI_ssjRs141.pdf`（559KB，JXT4 系列手册）。
  改用它补齐，与其它 10 条同一链路。
- 落位 `storage/product/JXT4-1128HL/datasheet.pdf`，回写 `ppdf`/`epdf`（同上）。
- 该行单独备份 `/www/wwwroot/backups/hq_pdf_fill_20261012_145658/sp_goods_JXT4_row_before.sql.gz`。

### 仍留白（本次未处理）
另外 6 条立创 `Product_Source=2` 无 PDF 商品（`GT-USB-9016F01/9016C01/9094C/9069B/9016A02`、
`WP27D-S060VA3-R15000`）用户未列入清单，保持原状；其源站链接亦多为失效的旧 OSS 直链，
如需补齐同样按「立创失效 → 到华秋按型号找 docUrl」的办法处理。
