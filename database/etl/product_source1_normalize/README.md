# Product_Source=1 资源规范化（2026-10-21）

只处理 `nshop_tp8_v2.sp_goods` 中 `Product_Source=1` 的 **4,770** 条商品；
Source 2/3（立创 12.3 万 / 华秋 4.5 千）不动。不改表结构。

## 目标口径

| 字段 | 新文件名（前缀 = 安全化 SKU） |
|---|---|
| `slider_image[i]` | `<SKU>_img{i+1}.<ext>`，`logoimg` = 首图的水印缓存地址 |
| `ppdf` | `<SKU>_pdf.<ext>` |
| `epdf` | **一律等于 ppdf**（水印版读取时生成） |
| `img2d` | `<SKU>_2D图.<ext>` |
| `img3d` | `<SKU>_3D图.<ext>` |
| `img3dlist[i]` | `<SKU>_3D图集{i+1}.<ext>` |
| `sgsimg` | `<SKU>_SGS图.<ext>` |
| `comimg` | `<SKU>_承诺书.<ext>` |
| `imglist[i]` | `<SKU>_备注图{i+1}.<ext>` |

- 目录：`public/storage/product/<安全化SKU>/`，非法字符（`/ \ : * ? " < > |` 等）替换为 `-`；
  同 SKU 撞名时 id 最小者用 SKU，其余用 `<SKU>-<商品id>`。
- 扩展名沿用源文件大小写（Linux 区分大小写）。
- 水印缓存沿用 `/storage/watermark_image_cache/product/<SKU>/<名>_watermark.<ext>`。
- 只复制、不移动、不删旧文件；旧站绝对地址只读下载（旧站零写入）。
- 工程图（原 `epdf` 指向的非 ppdf 文件，共 3,633 份）**不迁**，留在旧目录。

## 脚本

| 脚本 | 作用 |
|---|---|
| `analyze.php` | S0 只读盘点：输出 `plan.csv` / `summary.txt` / `report.json` 到 `backups/.../product_source1_normalize_<ts>/` |
| `cleanup_epdf.php dry\|run` | S1：`epdf` 收敛为 `ppdf`（只改库） |
| `migrate.php dry\|run [--limit=N] [--id=N]` | S2：复制+改名+回写字段与 `media` |
| `probe*.php` | 盘点期间的只读诊断脚本，可忽略 |

执行身份：root（需要写 `/www/wwwroot/backups`）。跑完清理 `runtime/` 下 root 属主文件。

## 回滚

- S1：`backups/.../cleanup_epdf_<ts>.rollback.sql`
- S2：`backups/.../product_source1_normalize_<ts>/migrate.rollback.sql`（逐商品还原 11 个字段 + update_time）
- 全表兜底：`backups/.../sp_goods_before_normalize_<ts>.sql.gz`
- 文件：S2 只复制，回滚数据库后旧路径仍然可用；新目录可整目录删除。

## 注意事项

- `migrate.php` 对「任一被引用文件缺失/外部下载失败」的商品整条跳过，写入 `failures.csv`，不改库。
- 迁移后必须清 `runtime/cache/*` 并 `kill -USR2 <php-fpm 8.2 master>`（列表/分类缓存不会自动失效）。
- 旧目录清理是单独任务（见 `AGENTS.md` 的 S5），本轮不删。
