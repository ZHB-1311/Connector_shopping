# 项目长期记忆

## 测试/后端环境
- 后端运行于 `127.0.0.1:8081`；前端 `vite` proxy 将 `/api` 指向该地址。直接探测接口用 `http://127.0.0.1:8081/api/...`（不要用 `/portal` 前缀，会 404）。
- 登录接口：`/api/login/...`。购物车/订单/收藏等需 `Authorization: Bearer <token>`。

## 数据坑（SPA 展示相关）
- 商品 `original_price` 字段在本数据集中多为「货期」字符串（如 "10-15天"），非真实原价——展示前务必 `Number()` 校验，勿直接 `¥` 渲染。
- 商品 `goodsAttr` / `ensure` / `rskus` 当前库内普遍为空；详情页「参数/替换型号/服务承诺」区块按数据存在与否条件渲染。
- 阶梯价或主价 `=0` ⇒ 显示为「面议」（B2B 语义）。
- **`sp_goods.stock` 为 `int unsigned`，前台展示商品中约 276 条 `stock=0`（代表「现货充足/不限库存」，非售罄）**。后端 `CartService::addCart` 库存上限校验须仅当 `intval(stock)>0` 时生效，否则 `stock=0` 会被判为「数量超库存」误报。下单/结算时若扣减库存需同样注意 `stock=0` 语义。
- 资料文档/图片链接为相对路径，前端必须经 `imgUrl()` 指向真实存储域名，否则 SPA 域下 404。

## 前端约定
- 路由布局：`DefaultLayout`（含主导航、页脚）包裹业务页面；用户中心用 `UserLayout`。
- 列表异步渲染内容需加 `.reveal` 类；`useReveal` 已用 MutationObserver 兜底，避免异步内容永久不可见。
- 价格统一 `gradPriceText`/`面议` 处理；图片统一 `parseImages` + `imgUrl`。

## TP8 升级 / 模块搬运（feature/tp8-upgrade）
- 源仓库 `D:\repos\dzyjzj.com` 是完整参考实现（控制器为 **flat** 结构，如 `app\api\controller\Goods.php`）；目标 `test.dzyjzj.com` 已重构为 **nested** 控制器（如 `app\api\controller\goods\Goods.php`）+ 共享 `app\service\*` 层（服务方法已移植，签名与源调用一致）。
- 路由已在 `app/api/route/route.php` 预置指向 nested 控制器；新建 API 控制器只需按 namespace `app\api\controller\<group>` 落地。
- 控制器约定：需鉴权 → `extends app\api\controller\Base`（其内 `$this->user` 来自 JWT；未登录直接 403）；公开 → `extends app\BaseController` 并在动作内调 `$this->crossDomain()`。
- **API 层搬运已完成**（2026-09-01）：新增 `goods/GoodsCate`、`trade/Cart`、`trade/Order`、`trade/UserOrder`、`trade/OrderRefund`、`user/User`、`user/Address`、`user/Login`、`user/Balance`、`user/BalanceLog`、`content/Article`、`content/Store`；并为 `UserService` 补 `bindPhoneNumber`（源/目标原本均缺失，按 `changePhone` 模式实现）。

## 已搬运状态（2026-09-01 复核）
- **admin 后台** 已完整搬运（nested 控制器已在 `app/admin/controller/{goods,user,trade,purchase,system,content}` 下，逻辑与源一致，路由已映射）。含 商品/订单/财务/用户。
- **merchant 商家** 已完整搬运（nested 控制器已在 `app/merchant/controller/{goods,trade,user,content,system}` 下，逻辑与源一致，路由已映射）。
- 结论：源 `D:\repos` 的 admin/admin 与 merchant 全部控制器在目标均已存在（仅 namespace 由 flat 改为 nested）。**真正缺的是 API 层控制器**（路由已预置但控制器未建）→ 已补。
- 已知遗留小问题（前次搬运引入，非本次）：`app/merchant/controller/goods/Goods.php` 用 `ExportService` 但未 `use` 导入（第105行方法参数），属潜在 bug，待修。
- **`app/index` 前台核心也已完整搬运**（2026-09-01 复核）：`controller/{content,goods,integral,purchase,trade,user}` 下 32 个控制器 + `service/`(BrandService/BrandsService/CateService/HomeService/LoginService) 均在；按 basename 与源 `D:\repos\app\index` 全量对比**0 缺失**。控制器为真实实现（非 stub），复用共享 `app\service\*` 与 `extend/utils/*`（SparkTools/ExcleService/pcLoginCheck/getLocationByIp 均存在）。
- **结论（2026-09-01）**：源 `D:\repos\dzyjzj.com`（纯 PHP 后端，无 frontend/）的全部后端功能（api+admin+merchant+index）在目标 TP8 分支均已 1:1 存在（仅 flat→nested 命名差异）。
- **实际缺口已修复**：① 前序搬运漏 import → `app/merchant/controller/goods/Goods.php` 补 `use ExportService`；② 真正缺失的商家 Excel 批量导入 → 为 `app/admin/service/SellerService.php` 补 `importColumnMap/readSellerExcel/importSellerPreview/importSellerConfirm`（含 IOFactory+Filesystem 导入），为 `app/admin/controller/user/Seller.php` 补 `importPreview/importConfirm`（路由 `seller/:action` 已覆盖）。
- 核查手法：全 app basename 文件对比（0 缺失）、方法数扫描（仅 Address=改写/Seller=已补）、Service 按路径逐方法名对比（0 缺失）。**当前后端无其余缺失功能**。

## 运行时雷区（TP8 升级必查）
- **`crossDomain()` 只在 `app\api\controller\Base` 定义**，且该基类 `initialize()` 强制 JWT（无 token 即 exit 403）。所有**公开** API 控制器应 `extends app\BaseController`（框架基类）并在动作内 `$this->crossDomain()`；但框架基类原本**没有** `crossDomain()` 方法 → 会导致 `Call to undefined method`。已在 `app\BaseController` 补 `crossDomain()` 方法（委托全局 `app\common.php::crossDomain()`），一举修复 api/merchant/index/install 等所有同类公开控制器的潜在同款 500。
- 验证方式：`php think run -H 127.0.0.1 -P 8081` 起服，curl `http://127.0.0.1:8081/api/...`（注意路径**含 `/api` 前缀**，非 `/portal`）。带 token 的鉴权端点未带 token 应返回 `code:403`。

## 管理后台"功能缺失"根因（极重要）
- 源仓库 `D:\repos\dzyjzj.com` 是**纯 PHP 后端，无 frontend/**。目标 `feature/tp8-upgrade` 把 `frontend/src/admin` 重写成了**骨架**：侧边栏仅 4 项（仪表盘/商品/采购/供应商），路由 `frontend/src/admin/router.js` 仅 `modules/{dashboard,goods,purchase,supply,system}`。
- 后端 admin **全部模块均已存在**（路由 `app/admin/route/route.php` 含 goods/order/refund/finance/user/content/system/seller 等 ~85 条），但**缺对应 Vue 页面** → 用户感知"什么功能都没有"。
- 修复模式（已验证）：补 `frontend/src/admin/modules/<x>/Xxx.vue` + 注册 `router.js` + `AdminLayout.vue` 加菜单项；后端若返回裸数据（无 `code`）需改 `dataReturn(0,...)` 包裹（如 `admin/controller/trade/Order.php::detail`）。然后 `cd frontend && npm run build:admin` 构建到 `public/admin/`。
- 已补模块：订单管理（`modules/order/OrderList.vue`，含列表/状态筛选/详情/发货/完成/删除）。下一步可按同模式补：退款、财务、用户、内容、系统、商家。
- admin 前端约定：`adminPost(url,data)` 封装 `fetch('/admin'+url)`，要求后端 `code:0`；图片用 `imgUrl()`（来自 `../../../api/image`）。

## 全量方法级盘点结论（2026-09-02，权威，勿重复排查）
用 4 个子代理对源 `D:\repos\dzyjzj.com` 与目标做**方法级**全量比对（非文件级），结果：
- **index 前台**：37 类 / 302 public 方法，**0 缺失**（源 32 控制器+5 服务，目标按 basename 全命中）。
- **merchant 商家**：75 类，**0 缺失**。
- **service 共享层**：27 文件 / 269 方法，**0 缺失**；model 122 个 basename 全齐；middleware/command/listener/traits 全齐。
- **admin 后台**：111 类，仅 `Plugin::initialize()` 未搬——但源该方法是 `View::assign(title/is_debug)`（模板渲染用），目标后台是**纯 JSON 前后端分离**，删除是正确架构适配，**不算缺口**。
- **api 层**：与源方法名不同（如源 `createOrder`→目标 `create`、源 `trail`→`doTrial`、源 `received`→`doReceived`、源 `getOrderInfo`→`detail`）——这是**有意重构且前后端自洽**：实测 `frontend/src/api/shop.js` 调用的 47 个端点中 **45 个通过**（鉴权端点正确返 403「请登录」，公开端点返 code:0）。**切勿"对齐源方法名"，会破坏前端调用**。
- **common.php**：曾缺 `buildTodayLadder`/`buildHighestLadder`，且 `dataPrice()` 退回「只按 price×四档系数」的旧实现，**丢掉 `highest_price` 最高价阶梯**(源优先用 highest_price 反推)。→ **已修复**：补回两函数 + 新版 `dataPrice()`（highest>0 走 buildHighestLadder；price>0 走 buildTodayLadder；都无则返回全 0 四档；且对 price/highest_price 加 isset 保护不再崩）。已验证：highest=1.25→1.43/1.37/1.31/1.25；price=0.4→1/0.96/0.92/0.88；缺键不崩。

## 后台前端覆盖度（2026-09-02 盘点）
- 后端 `app/admin/route/route.php` 共 75 条路由 → 去重 **56 个实体**（与 `app/admin/controller/` 下 57 个 php = 56 控制器+Base 一一对应，无孤儿）。
- 前端已覆盖 **47/47 业务实体**（router.js 固定页 ∪ registry.js 的 40 个 CRUD key），**未覆盖 = 0**。
- 路由名≠实体名的 2 个易误判：`financelog`→页面 `/finance`；`import`→页面 `/goods-import`。
- 9 个技术性实体无需页面：login/index/ueditor/curd/crontabapi/tencentmsimpl/menu/role/admin（后 3 个实挂在 `/system` 下）。
- **已修 5 处「有页面但按钮点到 404」的契约断裂**（后端无对应 action，registry 却默认渲染按钮）：`notice`(仅 index→关 add/edit/del)、`appraise`(仅 index/del→关 add/edit)、`quality`(无 del→关 del)、`comimages`(无 add→关 add)、`goodsadv`(列表入口是 `list` 非 `index`、且关 canSort)。
  教训：**给 registry.js 加实体前，务必先核对后端控制器真实有哪些 action**，否则按钮点下去必 404。

## 服务器部署拓扑（生产机 root@183.36.37.77，宝塔面板）
- 域名映射：`www/dzyjzj.com`/`test.dzyjzj.com`/`store.szsmld.com` → `/www/wwwroot/test.dzyjzj.com/public`（**TP6**，`^6.1.0`，DB `nshop`，PHP 8.0）；`new.dzyjzj.com` → `/www/wwwroot/new.dzyjzj.com`（**TP8**，`^8.0`，DB `nshop_tp8`，PHP 8.2，APP_DEBUG=true），入口 `public/index.php`；`old.dzyjzj.com` → `/www/wwwroot/dzyjzj.com`（PHP 5.4 遗留）。
- **本地 `d:/cs/newdzyjzj.com`（feature/tp8-upgrade）正是 new.dzyjzj.com 的工作区原样**（目录含 `.codebuddy`/`后台迁移清单.md`/`$null`/`_type`）。即 TP8 升级产物上线在 new.dzyjzj.com，而非 www 主站（www 仍是 TP6）。
- 两库不互通：`nshop_tp8` vs `nshop`。
- 部署方式：new 无 git；test 有 git 但无 remote；均靠**文件上传**（rsync/宝塔/FTP）同步，非 git pull。
- 登机用 plink：`-batch -hostkey "SHA256:LIrXA1TzXrgjq9syyrBTbDXL/MoE6LLgh+6KPGetJCA" -pw <密码> root@183.36.37.77`（host key 已确认；PowerShell 单引号传远程命令，避免 `$()`/`|` 被本地展开）。

## 环境/操作要点
- `php think run` 端口选项是**小写 `-p`**（`-P` 会报 "does not exist"）。
- `php think run` 模式下异常走 `renderForConsole` 会吞掉真实错误（日志只留 "Unable to write output"）；排查用 CLI 直接调方法，或用 `[System.Net.WebRequest]` 抓 500 body。临时开 `APP_DEBUG=true` 可看详情，但**调试完必须改回 false**（否则接口响应末尾被 page-trace 浮层 HTML 污染，前端 JSON.parse 失败）。
- 已知待办（不影响主流程）：service 层有数百处 `$param['x']` 无 `??` 默认值，参数缺失时抛 "Undefined array key" 500（正常调用不触发）。属健壮性加固，非功能缺失。

## 静态资源部署坑（morder.css 教训，2026-09-04）
- `public/statics/` 被 gitignore，`deploy_new.ps1` 不同步 → **改 `morder.css` 等静态资源必须手动 scp**，不能依赖部署脚本。
- 服务器 `public/statics/home/default/css/morder.css` line124 `.product-box{overflow:hidden}` 误伤首页 **爆款推荐** 和 **最新成交**（两模块内三个 float `.toptitle` 把卡片挤成 1px 宽被裁）。修复：morder.css 末尾追加 `.index-price-list .product-box, .products-list .product-box{overflow:visible}`（不破坏全站浅色调）。**官方备份 `morder.css.bak_20260904`**，本地副本 `d:\cs\newdzyjzj.com\_morder_fixed.css`。
- **CSS 变更铁律**：morder.css 这类全站浅色调 CSS 新增任何规则前，**必须在「型号搜索 / 爆款推荐 / 最新成交 / 我的订单」等大量 float 容器上做 A/B 截图 + 像素墨迹密度验证**，避免再次 overflow:hidden 误伤。
- **PowerShell 截 Chrome 头less 小坑**：`_shot.ps1` 直接 `& chrome ... 2>$null` 在某些情况下会静默失败 0 字节；用 `Start-Process -RedirectStandardError err.txt + WaitForExit(45000)` 才稳定。`Remove-Item $env:TEMP\xxx` 会被 harness 的 Safe-Delete 拦截，改用每次唯一 profile 名（`cprof_$(Get-Date -Format HHmmss)`）即可。
