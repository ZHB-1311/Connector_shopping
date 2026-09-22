# frontend-merchant — new.dzyjzj.com 供应商中心（商户端）源

对接 `app/merchant`（`/merchant/<controller>/<action>`）的**供应商 / 商户工作台**，
Vue3 + Element Plus + Vite、config 驱动、菜单由后端登录返回后动态注册。

## 它与管理后台（frontend-admin / public/backend）的区别

| | 管理后台 `frontend-admin` | 供应商中心 `frontend-merchant` |
|---|---|---|
| 面向 | 平台运营 | 单个入驻商户（卖家） |
| 接口前缀 | `/admin`、`/addons` | `/merchant` |
| 登录 | `/admin/login/doLogin` | `/merchant/login/index`（控制器 index=doLogin） |
| 菜单来源 | `sp_admin_node` | `sp_seller_node`（按角色权限过滤） |
| 视觉 | 深色 `#001529` 侧栏 + 蓝色主色 | **浅色侧栏 + 青绿主色 `#0e9384` + 圆角卡片** |
| 部署目录 | `public/backend` | `public/merchant` |

视觉刻意区分，避免商户误以为进入了平台后台。主题令牌集中在 `src/styles/theme.css`，
并同时覆盖 Element Plus 的 `--el-color-primary` 系列变量。

## 技术栈
Vue3 / vue-router(hash) / pinia / Element Plus / axios / Vite

## 后端接口契约
- 验证码：`GET /merchant/login/captcha` → `{code:0, data:{img(base64 png), key}}`
- 登录：`POST /merchant/login/index`，body=`username/password/captcha/key`
  （`captcha`+`key` 必填，不校验会直接返回「验证码错误」）
  → 成功 `code:0`、`data:{ token, userInfo:{...}, menu:[树] }`
- 鉴权：请求头 `Authorization: Bearer <token>`
- 仪表盘：`POST /merchant/index/home` → `data:{ sellData, orderData, orderChartsData }`
- 修改密码：`POST /merchant/index/password`（`old_pwd` / `new_pwd`）
- 核心：`/merchant/<controller>/<action>`
- 统一返回：`code==0` 成功（拦截器取 data）；负码为业务错误（拦截器提示 msg 并 reject）

> 请求体必须是 `application/x-www-form-urlencoded`（后端用 `input('post.')` 读取），
> `utils/request.js` 的拦截器已自动把普通对象转成 URLSearchParams。

## 常用命令
```bash
cd frontend-merchant
npm install          # 首次
npm run dev          # 本地开发（proxy 指向 new.dzyjzj.com）
npm run build        # 产出 dist/
```

## 部署（dist → public/merchant）
1. 本机 `npm run build`
2. 把 `dist/` 下内容打包为 `merchant.tgz`（**顶层必须是 dist 里的文件，不要带 dist 目录**）
3. 上传并解包到 `/www/wwwroot/new.dzyjzj.com/public/merchant/`，
   保留服务器上的 `config.js`（运行时 `window.APP_CONFIG`）
4. 浏览器强刷（Ctrl+F5）

## 当前进度
- [x] 工程配置（vite/入口/config 加载/路由/状态/axios）
- [x] 供应商登录页、工作台布局（浅色侧栏 + 收起 + 修改密码）、退出
- [x] 仪表盘（今日/本月销售额与订单量、环比、近 15 日订单柱状图）
- [x] 后端菜单动态路由 + 通用列表屏（ListPage + DataTable）
- [ ] 各业务模块的定制屏（商品编辑、订单发货等，逐项接入 `/merchant` 接口）
