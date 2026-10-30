# 旧后台「商户列表」补删除商户按钮

## 背景

`dzyjzj.com` / `www.dzyjzj.com` 的 `/backend`（代码目录 `/www/wwwroot/test.dzyjzj.com`）是
SCUI 的 webpack 编译产物，**无源码**。商户列表（`#/seller/index`）的操作列只有
「登录 / 编辑 / 详情」，没有删除；而且接口聚合里 `$API.seller` 也没有 `del` 方法，
所以光加按钮也调不通。

后端其实早就有删除能力（带三重依赖保护）：

- `app/admin/controller/Seller.php::del` → `app/admin/service/SellerService.php::delSeller`
- 拒绝条件：存在在售商品 / 存在未完成订单（status 不在 6/7/8）/ 有未结算余额
- 成功时：删 `sp_seller` 行、删 `sp_seller_user` 登录账号（阻止再登录）、
  软删对应入驻申请（`sp_seller_join_apply.is_del=2`，原账号可再申请）、写 `sp_seller_log`

## 目标文件（线上）

- `/www/wwwroot/test.dzyjzj.com/public/backend/js/app.26650791.js`
  —— 接口聚合（`index.html` 里引用的入口，`$API.<ns>.<method>` 定义在此）
- `/www/wwwroot/test.dzyjzj.com/public/backend/js/scuiChunks.4d06bc45.js`
  —— 页面 chunk（`749` = 该 chunk 的 webpack chart id；模块 `55090` = `views/seller/index`）

## 补丁内容（三个锚点，原文各只出现 1 次）

1. app chunk：`delApply:{…}` 之后插入
   `del:{url:\`${a.A.API_URL}/admin/seller/del\`,name:"删除商户",get:…}`
2. page chunk：`label:"操作",width:"200"` → `width:"260"`（多一个按钮）
3. page chunk：在「详情」按钮之后插入「删除」按钮
   （`onClick:t=>O.handleDel(e.row)`，红色 `#f56c6c`），并在 `handleDetail` 之后插入
   `handleDel`（`$confirm` 二次确认 → `this.$API.seller.del.get({id})` → 失败弹 `msg`）

## 用法

```bash
# 1) 下载线上两个文件到同一目录（文件名必须保持原名）
#    /www/wwwroot/test.dzyjzj.com/public/backend/js/{app.26650791.js,scuiChunks.4d06bc45.js}
# 2) 干跑：只校验锚点
node database/etl/old_admin_seller_del/patch_seller_del.mjs <目录>
# 3) 写入
node database/etl/old_admin_seller_del/patch_seller_del.mjs <目录> --write
# 4) 语法校验（必须通过）
node --check <目录>/app.26650791.js
node --check <目录>/scuiChunks.4d06bc45.js
# 5) 覆盖上传到服务器同路径，运营强刷后台（Ctrl+Shift+R）
```

脚本幂等：已打过补丁的目录直接提示退出；锚点数量不为 1 时报错且不写文件。

## 备份 / 回滚

- 本次改动前备份：`/www/wwwroot/backups/test_backend_before_seller_del_20261030_100958/`
  （含 `app.26650791.js`、`scuiChunks.4d06bc45.js`、`index.html`）
- 回滚：把该目录里两个 js 覆盖回 `public/backend/js/` 即可，然后强刷。
- md5 记录：
  - `app.26650791.js`：`7bdd248b7793d634d5fd0793c351b8b9` → `04dc4edfb4d329a0870fa271c2e00610`
  - `scuiChunks.4d06bc45.js`：`0e4db48fdbe38312719de3cedd88f64d` → `745ebd38c6aae680354443791b5bfeb5`

## 注意

- 这是**编译产物补丁**：将来若有人用源码重建该后台会丢失，需重跑本脚本（锚点变了脚本会报错）。
- 老后台 `app/admin/controller/Base.php` 的 `checkAuth()` 目前是注释掉的，即
  `GET /admin/seller/del?id=x` **不带 token 也能调**。本次只补 UI，没有改鉴权；
  建议另行恢复鉴权，否则任何人拿到 id 就能删商户（依赖保护只挡「有在售商品」这类）。
- 删除是不可逆操作：`sp_seller` 行被物理删除、登录账号被删除。批量清理前按
  `id` 备份 `sp_seller` / `sp_seller_user` 相关行。
