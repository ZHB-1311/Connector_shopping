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
   （同时识别两种列名：立创「轮播图图片链接」、华秋「图片1」）
2. 服务器导出库内行（rsku + slider_image）：
   ```sql
   SELECT rsku, slider_image FROM nshop_tp8_v2.sp_goods WHERE Product_Source=2;  -- 立创
   SELECT rsku, slider_image FROM nshop_tp8_v2.sp_goods WHERE Product_Source=3;  -- 华秋
   ```
   → `/tmp/lcsc_rows.tsv` / `/tmp/hq_rows.tsv`
3. 服务器生成下载计划：
   - 立创：`python3 build_plan.py /tmp/lcsc_rows.tsv code_imgmap.tsv /tmp/lcsc_plan.tsv --breviary`
   - 华秋：`python3 build_plan.py /tmp/hq_rows.tsv code_imgmap.tsv /tmp/hq_plan.tsv`
   → 每行：目录 TAB 原图URL
4. 分批限速下载覆盖：
   `nohup nice -n 19 ionice -c3 bash run.sh >/tmp/imgup/run.out 2>&1 &`
   华秋排在立创之后：`nohup nice -n 19 ionice -c3 bash run_hq.sh &`（内部等待立创跑完）

## 运行约束（不影响 test 站性能）
- 4 并发 × 每连接限速 400k ≈ 峰值 **1.2–1.6MB/s**（实测站内流量仅几十 KB/s）
- `nice -n 19` + `ionice -c3`（idle 级），CPU/磁盘 I/O 让位于站点进程
- 先写同目录临时文件、校验为合法 JPEG/PNG 且 ≥8KB 后再 `mv` **原子替换**，不会出现半截图
- 失败只记 `/tmp/imgup/log.txt`（FAIL/BADFILE/SMALL），不中断整批；脚本幂等可重跑

## ⚠ 替换图片后必须清「实时水印缓存」
新站的商品图/PDF 对普通用户走**实时水印**：访问 `/storage/watermark_image_cache/<原路径>`
（缓存实体在 `public/storage/watermark_image_cache/`，Apache 已存在的直接静态返回）。
**它是按需生成、生成后一直复用**——所以升级了底层 `img_1.jpg` 之后，页面仍会命中**升级前生成的旧缩略图缓存**，
表现为「换成高清后很多商品还是小图」。升级完成后必须执行：

```bash
rm -rf /www/wwwroot/new.dzyjzj.com/public/storage/watermark_image_cache/*
```

之后用户访问时按新原图重新生成（本次实测：清前 95 个文件/25M，清后首次访问由 300×300 变为 1300×1300）。
浏览器端 URL 不变，但缓存文件 mtime 变了会触发重新校验；建议 Ctrl+F5 强刷确认。

## 验收
- 抽样比对尺寸（应 ≥1000px）、HTTP 200、`Last-Modified` 更新
- 全量完成后统计 `find ... -name img_1.jpg -size -30k | wc -l` 应显著下降

## 回滚
把 `lcsc_plan.tsv` 中 URL 的 `/source/` 换回 `/breviary/` 重新跑一遍即可（缩略图可从同一 CDN 复现）；
华秋则需重新采一次缩略图。计划文件与本次运行脚本已留档于服务器
`/www/wwwroot/backups/goods_img_upgrade_20261010/`。

## 华秋（Product_Source=3）
老数据 4,533 条同样是 300×300。图源在 `Desktop/excel/scrapy_excel/华秋_*.xlsx`
（列名是「图片1/图片2」，不是立创那套「轮播图图片链接」，所以第一轮扫描漏掉了），
按 `商品编号(G…)` 关联即可，URL 指向 `file1.huaqiu.com` 的 **900–925px 原图**。
覆盖 **3,436 / 4,533 = 75.8%**；剩下 1,097 条当年爬虫就没抓到图（`图片1`/`图片2` 均为空），
需重新采华秋（按编号/型号搜索需会员登录，无法裸抓）。
脚本：`build_plan.py`（不加 `--breviary`）+ `run_hq.sh`（**等立创跑完后自动接着跑**）。

### 华秋剩余 1,097 条：用搜索 API 补（已做）
当年爬虫没抓到图的那 1,097 条，用**华秋商城会员 cookie** 调其搜索接口补齐：
- 接口：`POST https://search.hqchip.com/search/v1/goods`，body `{"keyword":"<型号>"}`，带会员 Cookie；
  返回体里按 `erpGoodsSn == 华秋编号` **精确匹配**取 `image.goodsImg[0]`。
- 结果：**382 条**找到真图，其中 **172 条**比现有图更大 → 已替换（300px → 409~900px）；210 条华秋的图并不更大 → 跳过。
- 余 **650 条华秋自己就是占位图**（`Public/img/nos.png`）+ 65 条搜不到精确匹配 → 站上现有的是 300×300 **真照片**
  （ickey/云汉风格），而 ickey 只提供 `262x262`（更大尺寸 404），**没有更大的来源**，只能保持现状。
- 关键点：`file.huaqiu.com` 已对裸抓返回 **403**，改走同 CDN 镜像 **`file1.huaqiu.com`**（同路径可用）。
- 脚本：`hq_api_lookup.py`（查图，运行时读 `/tmp/hq_cookie.txt`）+ `dl_hq_api.sh`（**按像素尺寸择优替换**，
  只在「新图更大且 ≥400px」时覆盖，避免越换越小）。Cookie 用完即 `shred` 删除，不入库。
- 华秋合计升级：**3,436（Excel，900px）+ 172（API）= 3,608 / 4,533 = 79.6%**。

### 其它来源（未纳入）
`Desktop/excel/scrapy_excel/yunhan/*.xlsx` 实为 **ickey.cn（云汉芯城）** 数据，图片是 `262x262`
缩略图（`www.ickey.cn/static-pf/proimg/262x262/…webp`），且库里未见对应商品，暂不处理。
`lichuang/`、`huaqiu/` 两个文件是**规格属性表**（一二级分类/规格名/规格值），不含商品图。

## 无PDF商品清理（2026-10-11）
用户要求：**没有 datasheet.pdf 的商品，删除商品数据与磁盘对应子目录**；**`Product_Source=1`（自营）一律不碰**。

### 清点结果
| 分类 | 条数 | 处理 |
|---|---|---|
| 登记了 PDF，文件在磁盘 | 131,823 | 不动 |
| 登记了 PDF，磁盘缺文件 | 130（**全部是自营**） | 不动（src=1） |
| 无 PDF：**源站真没有** | 2,022（立创1,932 + 华秋50 + 自营40） | 删立创/华秋的 **1,982** |
| 无 PDF：源站有链接、当年没下 | 17（立创/华秋） | **保留**，未删（可补 PDF） |

### 执行
- 先软删 `is_del=1` + 删目录；用户随后要求**彻底删除**，已改为**物理 DELETE**（见下）。
- **物理删除（最终态）**：`DELETE FROM sp_goods WHERE id IN (...)` 1,982 行；并清理关联行
  `sp_goods_rule_selected` 3,785 行、`sp_user_pv`/`sp_census_goods_detail` 各 3 行。
  购物车/收藏/足迹/订单评价引用均为 0（订单明细在 sp_order JSON 里，不受影响）；
  `bak0927hq_relation`（备份快照表）1,148 行**故意未动**。
- 最终：商品总数 133,992 → **132,010**；在售 132,008；回收站回到 2。
- 规模：软删 **1,982** 条；删目录 **1,978** 个。
  （差 4 = 2 个目录被"保留商品"共用而跳过 + 2 条无目录名）
- **共用安全检查**：删除前比对全库 `slider_image`，凡目录仍被非目标商品引用的（`M85049`、`721-104`）一律跳过，避免连累在售商品。
- 验证：接口 `/api/goods/detail?id=95662` 返回 `商品不存在`；页面渲染「该商品可能已下架」；目录数 134,763 → 132,785；在售 133,992 → 132,008；回收站 1,984。

### 备份与回滚
`/www/wwwroot/backups/nopdf_purge_20261011/`
- `sp_goods_nopdf_rows.sql.gz` — 被删行的 INSERT（回滚：`zcat | mysql`）
- `dirs.tar.gz`（378MB）+ `dirs.txt` — 被删目录完整备份（回滚：`tar -xzf dirs.tar.gz -C storage/product`）
- **物理删除回滚**：`zcat sp_goods_nopdf_rows.sql.gz | docker exec -i mysql8-new mysql ... nshop_tp8_v2`
  （该备份含全部 2,039 行、2 个 INSERT 共 2,039 个元组，已校验）
- ⚠ **坑**：`mysqldump --where="id IN (SELECT ...)"` **子查询会静默导 0 行**——必须用显式 `id IN (1,2,3)` 或纯条件。
  本次关联行的小备份因此为空（无保留价值，商品已删）；商品行备份用的是纯条件，完整有效。

脚本：`prep_nopdf_target.py`（出清单）、`purge_build.py`（共用检查+出删除清单）、`backup_nopdf.sh`、`purge_exec.sh`、`check_pdf_files.py`、`extract_code_pdfmap.py`、`find_code_row.py`、`check_empty_dir_refs.py`。

## 乱码目录修复：`\uXXXX` 被删成 `uXXXX`（2026-10-12）

### 现象
用户报 `https://new.dzyjzj.com/goods/98585`「商品图还是缩略图，不是带水印高清图」。

### 根因（`build_plan.py` 的 bug）
原 `dir_of()` 是 **先删反斜杠再 `json.loads`**：

```python
s = slider.replace(BS, '')      # ← 把 JSON 的 \u95f4 删成 u95f4
a = json.loads(s)
```

`slider_image` 里非 ASCII 是 PHP `json_encode` 写成的 `\uXXXX`（如 `\u95f4`=间）。删掉反斜杠后
`\u95f4` → `u95f4`，目录名就成了 `20P u95f4u8ddd1.0mm u957f15CM u53cdu5411`。`dl.sh`
忠实地 `mkdir -p` 出一个**乱码目录**并往里写高清图，而真正的中文目录 `20P 间距1.0mm 长15CM 反向/`
仍是旧的 300×300 缩略图 → 页面照旧发虚。

影响面：两个下载计划里共 **1,078** 条乱码目录名（立创 920 + 华秋 158），磁盘上实际生成
**968 个**乱码目录（两计划有重名、部分未下载成功）。凡商品料号/SKU 含中文或 `°` 等
非 ASCII 字符的都中招；纯 ASCII 料号（占绝大多数）不受影响，所以当初「99.6% 覆盖」看起来是成功的。

### 修复
1. **改 `build_plan.py::dir_of()`**：先 `json.loads`，仍含反斜杠时再补解一层（兼容库里
   「双重转义」的行）。回测归档数据：华秋计划乱码目录 158 → **0**，3,396 行目录名全部落回真实目录。
2. **合并乱码目录**（脚本 `merge_mangled_orphans.py`）：
   - 把乱码目录名的 `uXXXX` 还原成字符 → 真实目录；
   - 仅在「乱码目录的图更大」时覆盖真实目录的 `img_1.jpg`；
   - 删掉乱码目录，并**清掉该目录的实时水印缓存**（否则页面继续命中旧缩略图缓存）。
   - 执行：`python3 merge_mangled_orphans.py apply`（先 dry-run）。

### 结果（2026-10-12）
- 968 个乱码目录 **全部合并成功，0 错误**；像素尺寸 **968/968 提升**，无退化、无残留 ≤300px。
- 98585 从 300×300（12KB）→ **900×900**（1.29MB），实时水印缓存重新生成后实测 900×900。
- ⚠ 页面图走 `Cache-Control: max-age=2592000`，用户需 **Ctrl+F5** 强刷；管理员/员工登录态看到的
  是**无水印原图**（`slider_image`），普通访客看到的是**带水印缓存图**（`logoimg`）——两路都已是高清。
- 备份/回滚：`/www/wwwroot/backups/goods_img_fix_20261012/`（`map.tsv` + `real_thumbs_before.tar.gz`，
  回滚 = 解包覆盖 + 把乱码目录重建回去；乱码目录已删但内容就是合并进去的图）。

### 顺带查明的残留（未改，非本次问题）
- 库内 **1,107** 行 `slider_image` 是「双重转义」（列里存字面 `\uXXXX`）；但它们的 `logoimg`
  全部非空，普通用户走 `logoimg`，**不影响前台显示**（仅管理员编辑视图里 `slider_image` 会解析失败）。
- `logoimg` 为空的 **132** 条：其中 32 条本就没有图片（`[]`），91 条图在磁盘，**9 条**引用的
  旧文件缺失（`3959/6771/7398/9577/9771/9972/9974/20548/94423`）——历史遗留，无更大图源可补。
