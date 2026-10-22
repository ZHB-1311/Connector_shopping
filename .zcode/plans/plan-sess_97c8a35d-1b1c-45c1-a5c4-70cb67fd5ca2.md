# 新站商户后台还原旧站（Phase 1：框架 + 商品模块）

## 一、现状结论（已核实）

- **新商户端目前只有一套「通用壳」**：`frontend/merchant/src` 仅 6 个页面文件（login / dashboard / 通用 ListPage / 动态路由 / 布局），所有后端菜单叶子都落到 `views/dynamic/ListPage.vue`，把接口原始字段直接铺成表格（就是你第二张截图的样子）。没有任何业务组件、商品页、页签。
- **后端 `app/merchant` 能力基本齐全**：商品列表/添加/编辑/上下架/删除/恢复/提审、`ImportService`（Excel+附件）、`ExportService`（ZIP 任务）、订单、售后、供应、用户、财务、期刊、广告、系统都有控制器与 service。缺的是「给新版编辑器用的字段口径」和「商户归属校验」。
- **旧站商户端**（`www.dzyjzj.com/merchant`）是 SCUI 编译产物：深色侧栏 + 面包屑顶栏 + 多页签 + 白色卡片 + 紧凑表格；商品页为「状态页签（销售中/仓库中/预警中/回收站中/待审核/审核未通过）+ 名称/SKU/分类筛选 + 添加商品/批量上下架/批量删除/产品导入/产品导出 + 商品ID/图/名称/分类/SKU/售价/销量/库存/状态/操作」。
- **新后台 `frontend/admin` 已有成熟实现可借鉴**：商品列表（`views/goods/index.vue`，749 行）、商品编辑器（`components/GoodsEditor.vue`，954 行，字段已对齐旧后台）、导入导出（`ImportProductsDialog.vue`/`ExportProductsDialog.vue`，文件夹直读直写）、`DataTable`/`ImageUploader`/`FileListUploader`/`formBody` 等通用件。
- **关键差异**：商户端后端 `getBaseParam()` 没有 `price1/price100/price1000/price10000`；`getEditParam()` 的 `ids` 没有 `title`；`dealBase()` 不写 `highest_price/is_hot/is_recommend/is_new/freight/seo_*` 等，且 `pin/listprice` 无空值兜底；`checkParam()` 直接读 `$param['freight']`（未提交会 Warning/500）；`Goods::shelf` 未按 seller_id 限制（可改别家商品）；`Attachment::upload` 只允许图片（不能传 PDF/CAD/3D）。

## 二、本轮口径（已确认）

1. 范围：**框架 + 商品模块**（首页概览、商品列表、添加/编辑商品整页、产品导入/导出），其余菜单暂以「建设中」占位页承接，不裸露原始字段。
2. 添加/编辑：**独立整页** `/goods/add`、`/goods/edit?id=`，开页签。
3. 产品导入/导出：**照新后台「选文件夹直读直写」**（File System Access API），后端复用/改造 `ProductExchangeService`，但强制归属当前商户。
4. 视觉：**严格照旧站**（深色侧栏、面包屑+公司名顶栏、多页签、白底卡片、紧凑表格、绿色状态标签），用 Element Plus + 自定义 CSS 还原，不引入 SCUI。

## 三、Phase 1 实施内容

### A. 壳与视觉（frontend/merchant）
- `src/layout/index.vue`：改为旧站三件套——侧栏（200px，深色 `#1e2b3c`，logo 区 60px）+ 顶栏（50px 白底：当前店铺/面包屑在左，右侧「店铺首页」链接、公司名 `seller_name`、头像下拉「修改密码/退出」）+ `PageTabs`。
- 新增 `src/layout/PageTabs.vue`：直接移植 `frontend/admin/src/layout/PageTabs.vue`，首页定为 `/index/home`，存储键 `merchant_tabs`，右键「关闭其他/关闭全部」。
- 新增 `src/assets/theme.css`：旧站观感令牌（侧栏/顶栏/页签/卡片/表格行高/按钮蓝 `#409eff`/橙色导入导出/绿色状态标签），在 `main.js` 引入。
- `src/router/index.js`：
  - 静态路由：`/login`、`/`（redirect `/index/home`）、`/index/home`、`/goods/index`、`/goods/add`、`/goods/edit`、404；
  - **修复深链接白屏**：`registerMenuRoutes` 返回本次新注册数量，注册后若 `!to.matched.length && added>0` 重定向一次（与后台 2026-10-10 的修法一致）。
- 新增 `src/screens/pageRegistry.js`：`component → 页面组件` 映射（先登记 `goods/index`、`index/home`），`dynamic.js` 命中则用真实页，未登记落到占位页。
- 新增 `src/views/dynamic/Placeholder.vue`：旧站风格「模块建设中」提示（替代裸字段表）。
- 新增 `src/views/home/index.vue`：首页概览，消费 `GET /merchant/index`（`sellData/orderData/orderChartsData`），做卡片（今日/周/月销售额、订单量）+ 15 天趋势（纯 CSS 柱条，不引入 echarts）。
- `src/store/user.js`：把 `userInfo`（含 `seller_id/seller_name`）持久化到 `localStorage`，刷新后顶栏公司名不丢。
- `src/views/login/index.vue`、`index.html`：标题与登录页按旧站风格重绘（深色背景 + 品牌区）。

### B. 商品管理列表 `/goods/index`
新增 `src/views/goods/index.vue`（参照旧站截图与后台 `views/goods/index.vue`）：
- 状态页签（数量来自接口 `goodsNum`）：销售中 `tab_type=2`(sellNum)、仓库中 3(storeNum)、预警中 4(warningNum)、回收站中 5(delNum)、待审核 6(checkNum)、审核未通过 7(denyNum)。
- 筛选：商品名称、SKU、商品分类（`el-tree-select`，树来自接口 `cate`）+ 查询。
- 操作条：添加商品（跳 `/goods/add`）、批量上架、批量下架、批量删除、产品导入（弹窗）、产品导出（弹窗）；回收站页签下改为「批量恢复 / 彻底删除」。
- 表格列：勾选、商品ID、商品图（`logoimg`，兜底 `slider_image[0]`）、商品名称、商品分类（`cate`）、SKU、商品售价（3 位小数）、销量、库存、状态（上架/下架/待审核/未通过 tag）、操作（编辑 → `/goods/edit?id=`、删除）。
- 分页 + 批量选择；所有接口走 `/merchant/goods/*`（`index/shelf/del/recover/delgoods`）。

### C. 添加 / 编辑商品整页 `/goods/add`、`/goods/edit`
- 新增 `src/views/goods/edit.vue`（页面容器）+ `src/views/goods/components/GoodsForm.vue`（表单主体，从后台 `GoodsEditor.vue` 迁移并适配）。
- 分区顺序：① 基础信息（名称/料号/分类/盖楼码/替代料号/原料号/品牌属地）② 价格与库存（批量价格 + 按售价/最高价重算、售价、最高价、库存、起订量、包装数量/单位、交期、产量、生产周期）③ 多PIN位管理（增删、批量生成、复制、轮播图↔PIN 绑定）④ 图片与资料（轮播图/3D图集/2D/3D/SGS/承诺书/PDF/视频）⑤ 规格与参数（分类级联的规格矩阵 + 派生的只读参数表 + 附加参数）⑥ 其它（推荐位、是否上架、SEO、备注）。
- **所属供应商改为只读显示当前商户**（不允许商户改归属）；保存走 `POST /merchant/goods/add|edit`（`formBody` 嵌套序列化）。
- 底部固定操作条：取消 / 保存；编辑页加载 `GET /merchant/goods/edit?id=`，新增页 `GET /merchant/goods/add`。

### D. 产品导入 / 导出（文件夹直读直写）
- 新增 `src/views/goods/components/ImportFolderDialog.vue`、`ExportFolderDialog.vue`（从后台同名组件迁移）：
  - 导入：`showDirectoryPicker` → 找 `商品信息.xlsx`（无则取第一个 xlsx）→ 逐个 SKU 子目录上传资源（`uploadImportResource`）→ `importProducts` → 日志窗口；**不再询问「是否人工操作」，不读「供应商ID」列**（一律归属当前商户）。
  - 导出：勾选商品 → `exportManifest?id=` 拿 SKU 与文件清单 → `showDirectoryPicker` → 写 `商品信息.xlsx`（`exportProductExcel?id=` 取二进制）+ 每个 SKU 同名子目录（同源 `fetch('/storage/...')`，>2000 文件二次确认）。
- 商户端 Excel 列 = 后台 11 列去掉「供应商ID」（10 列：SKU/名称/分类/盖楼码/单价/交期/库存/起订量/最小包装数量/包装单位），导入表头按关键字识别、乱序兼容。

### E. 后端补齐（app/merchant）
1. `service/GoodsService.php`
   - `getList()`：给 `limit/name/sku/cate_id/tab_type/type` 默认值并 `intval(limit)`；`tab_type` 缺省 2。
   - `getBaseParam()`：补 `price1/price100/price1000/price10000`（`getConfByType('base')`，与后台一致）；保留 `rule/cate/label/tpl`。
   - `getEditParam()`：`ids` 每条补 `title`（规格项名）；补 `attrData/goods_cate/content` 的空值兜底。
   - `dealBase()`：字段口径对齐后台（补 `highest_price/is_hot/is_recommend/is_new/is_free/is_discount/freight/postage/shipping_tpl_id/seo_*/user_label/beizhu`），`pin/listprice` 用 `?? []` 兜底，去掉未定义的 `$isxian/$isbrand` 变量，`seller_id` 只取 token。
   - `checkParam()`：`freight` 判空前先 `isset`；SKU 在本商户内唯一校验；分类/名称/商品图必填保持。
2. `controller/Goods.php`
   - 补 `use app\merchant\service\ExportService;`（现在 `exportExcel` 的类型提示会解析到不存在的类）。
   - `shelf()` 改为按 `seller_id` 限制并写 `add_seller_log`；`del/recover/delgoods` 统一支持逗号 id 并校验归属。
3. `controller/Attachment.php`：`upload()` 扩到與后台一致的文件白名单（`config('images')` 的 `ext` + `files`，支持 pdf/dwg/dxf/igs/stp/step/office），返回可访问 URL，供编辑器上传资料。
4. 导入导出共享服务：
   - 在 `app/admin/service/ProductExchangeService.php` 增加两个受保护开关 `$forceSellerId`、`$scopeSellerId`（默认 0，后台行为完全不变）：导入时强制归属、去重按「seller+sku」；导出 `fetchGoods()` 加 seller 过滤。
   - 新增 `app/merchant/service/ProductExchangeService.php extends` 后台服务，构造时写入当前 `seller_id`；商户列定义去掉供应商列、`Product_Source` 固定 0。
   - 新增 `app/merchant/controller/ProductExchange.php`（或加到 `Goods.php`）4 个动作：`uploadImportResource`、`importProducts`、`exportManifest`、`exportProductExcel`，全部经 `Base` 鉴权。
5. 不改 `ImportService/ExportService` 旧链路（保留兼容）。

### F. 菜单与权限核对（只读优先，改库须先备份）
- 上线前用只读 SQL 核对 `sp_seller_node`：`goods/index`、`goods/add`、`goods/edit`、`goods/shelf`、`goods/del`、`goods/recover`、`goods/delgoods` 是否存在且 `status=1`；`/index/home` 是否在册。
- 若缺节点导致非超管商户 403：先 `mysqldump` 备份到 `/www/wwwroot/backups/`，再补 `sp_seller_node` 行（`pid` 挂到「商品」下，`hidden=1` 的操作节点；`sort` 按旧站），提交说明写明回滚 SQL。菜单在登录时下发，**运营需重新登录**。

## 四、涉及文件与路径

本地（D:\cs\newdzyjzj.com）：
- 新增：`frontend/merchant/src/{assets/theme.css, layout/PageTabs.vue, screens/pageRegistry.js, api/goods.js, components/{DataTable,ImageUploader,FileUploader,FileListUploader,DescriptionsDialog}.vue, utils/{formBody,list}.js, views/home/index.vue, views/goods/{index.vue,edit.vue,components/{GoodsForm,ImportFolderDialog,ExportFolderDialog}.vue}, views/dynamic/Placeholder.vue}`
- 修改：`frontend/merchant/src/{main.js, layout/index.vue, router/index.js, router/dynamic.js, store/user.js, views/login/index.vue, index.html}`
- 修改：`app/merchant/{controller/Goods.php, controller/Attachment.php, controller/Import.php(如需), service/GoodsService.php, config/images2.php}`；`app/admin/service/ProductExchangeService.php`（仅加两个默认 0 的开关）
- 新增：`app/merchant/service/ProductExchangeService.php`、`app/merchant/controller/ProductExchange.php`

服务器（/www/wwwroot/new.dzyjzj.com/）：
- `public/merchant/`（整目录覆盖构建产物）
- `app/merchant/controller/{Goods,Attachment,ProductExchange}.php`、`app/merchant/service/{GoodsService,ProductExchangeService}.php`、`app/merchant/config/images2.php`、`app/admin/service/ProductExchangeService.php`
- 不改前台 `frontend/web`、不改 `public/backend`（除共享 service 的一处默认参数，后台行为不变）。

## 五、部署与回滚
1. 改动前备份：`/www/wwwroot/backups/new_merchant_v2_<ts>/`（旧 `public/merchant/` 全目录 + 将被覆盖的 PHP 原件）。
2. 本地 `cd frontend/merchant; npm.cmd run build` → `dist/index.html + js/*` 覆盖服务器 `public/merchant/`（`public/merchant` 被 `.gitignore` 排除，产物不提交，只提交源码）。
3. PHP 文件 scp 到对应路径；`kill -USR2 <php-fpm-82 master pid>` 清 opcache；检查 `runtime/` 无 root 属主文件。
4. 提交：`git add -A && git commit -m "商户端：旧站式布局+页签+商品管理/编辑/导入导出（Phase 1）"`。
5. 回滚：覆盖回备份目录的 `public/merchant/` 与 PHP 原件 + 重载 opcache。

## 六、验证清单（必须实测）
- 构建通过、无控制台报错；深链接 `#/goods/index` 刷新不白屏。
- 商品列表：六个页签数量与库内一致；名称/SKU/分类筛选有效；分页正常。
- 单条与批量：上架/下架/删除/恢复/彻底删除；**跨商户越权测试**（用另一商户 id 的商品尝试 shelf，应失败）。
- 编辑页：打开真实商品 → 各分区回显（图片、规格、PIN、批量价格、参数）；「原样保存」后对比 `sp_goods` 行，除 `update_time` 外无字段被清空/写坏（重点 `pin/listprice/attrs/slider_image/img3dlist/highest_price`）。
- 新增页：临时 SKU 新增 → 归属当前商户、状态/分类正确 → 删除清理。
- 导入：临时文件夹（Excel + `<SKU>` 子目录图片）导入 → 商品与资源落位正确；重复 SKU 跳过；**导入他人 SKU 不会被更新**；导入结束清理测试数据与 `storage/product/<SKU>`。
- 导出：勾选 1 件 → 清单/Excel/文件数量正确，Excel 列与模板一致。
- 回归：后台 `frontend/admin` 商品导入/导出接口行为不变（共享 service 默认参数为 0）。

## 七、后续阶段（不在本轮）
- 1.5：期刊管理、广告栏（旧站「商品」组下的另两页）。
- 2：订单管理 + 售后（发货/物流/详情/导出/审核）。
- 3：供应、用户、评价。
- 4：营销（优惠券/秒杀/积分/拼团/砍价）、财务、系统（管理员/角色/基础设置）。
- 每阶段沿用同一套：`pageRegistry` 映射 + 旧站风格列表/表单 + 商户归属校验。

## 八、风险与已知边界
- 商户 SKU 不保证全局唯一，而资源目录是 `public/storage/product/<SKU>/`：导入/导出按「本商户 SKU」处理，但同名 SKU 仍会共用目录；方案不改目录结构（改会影响前台图片地址），实施时在测试数据上验证并记录。
- 旧站添加/编辑商品页无截图，字段顺序按后台编辑器（已对齐旧后台）实现；如你后续提供旧站截图，只调排版不动逻辑。
- 菜单/权限若需改 `sp_seller_node`，属数据库改动：先备份、给回滚 SQL、并需重新登录才生效。
- 旧站「产品导出」若实际是 ZIP 下载而非文件夹直写，本轮按你选定的文件夹直写实现；旧 ZIP 接口保留不动。