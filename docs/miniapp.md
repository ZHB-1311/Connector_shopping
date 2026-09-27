# 小程序端 / 移动 H5（frontend/h5）

uni-app（Vue2，HBuilderX 工程）单套源码，同时产出 **微信小程序(mp-weixin)** 与 **移动 H5**。

## 1. 目录与产物

| 用途 | 路径 |
| --- | --- |
| 源码 | `frontend/h5` |
| 小程序发行产物（入库） | `frontend/h5/unpackage/dist/build/mp-weixin` |
| H5 发行产物（入库 + 部署） | `public/h5`（服务器 `/www/wwwroot/new.dzyjzj.com/public/h5`，URL `/h5/`） |
| 后端接口 | 站点根 `app/api/*`、`app/index/*`、`addons/{diy,seckill,coupon,agent}/*` |

请求域名集中在 `frontend/h5/config/app.js`：H5 用 `window.location` 同源；MP/App 固定 `https://new.dzyjzj.com`。改后端域名只改这里。

## 2. 构建（本地，无需 HBuilderX 登录）

HBuilderX 5.26 位于 `D:\tool\HBuilderX\HBuilderX`，首次需安装插件：
`cli.exe installPlugin --name uniapp-cli`、`--name compile-dart-sass`。

用 Git Bash 执行（一次产出两个平台）：

```bash
cd /d/tool/HBuilderX/HBuilderX/plugins/uniapp-cli
export UNI_INPUT_DIR="D:\\cs\\newdzyjzj.com\\frontend\\h5"
export UNI_HBUILDERX_Plugins="D:\\tool\\HBuilderX\\HBuilderX\\plugins"
export HX_Version="5.26.2026091802"
export NODE_ENV=production
export UNI_MINIMIZE=true
export NODE_OPTIONS=--openssl-legacy-provider

export UNI_OUTPUT_DIR="D:\\cs\\newdzyjzj.com\\frontend\\h5\\unpackage\\dist\\build\\h5"
export UNI_PLATFORM=h5
/d/tool/HBuilderX/HBuilderX/plugins/node/node.exe bin/uniapp-cli.js

export UNI_OUTPUT_DIR="D:\\cs\\newdzyjzj.com\\frontend\\h5\\unpackage\\dist\\build\\mp-weixin"
export UNI_PLATFORM=mp-weixin
/d/tool/HBuilderX/HBuilderX/plugins/node/node.exe bin/uniapp-cli.js
```

> 构建前建议 `rm -rf` 两个输出目录，避免旧 hash chunk 累积。

## 3. 部署

- **H5**：把 `frontend/h5/unpackage/dist/build/h5/*` 同步到 `public/h5/`（先删 `assets static index.html`），再上传服务器同路径；浏览器 Ctrl+F5。
- **小程序**：微信开发者工具「导入项目」，目录选 `frontend/h5/unpackage/dist/build/mp-weixin`，AppID 用 `wx1fb6833b6e7d2937`。

## 4. 微信授权登录配置（appid/secret）

- `frontend/h5/manifest.json` → `mp-weixin.appid = wx1fb6833b6e7d2937`（与后台 `wechat_pay.wechat_miniapp_id` 同一小程序）。
- 后台「设置 → 小程序」把 `sp_sys_setting` 的 `miniapp_app_id` / `miniapp_app_secret` 填上（secret 从微信公众平台获取）。
- **secret 为空时**：账号密码 / 短信登录不受影响；微信一键登录 `POST /api/login/loginByWechat` 返回 `code:-11 小程序配置未完成`（不会再 500）。

## 5. 首页装修

`sp_sys_setting` type=diy 的 `miniapp_home_diy`（组件数组，支持 `cSlider/sliderGroup/notice/goods/coupon/seckill/cate/cLine/cTitle/news/picMagic/blank`）+ `miniapp_home_bg_diy`。后台「装修 → 小程序首页」可视化编辑同一 key；轮播取自 `sp_website_block` position=2 且 block_type=slider。

## 6. 数据库

小程序链路缺表按 new 库风格补建：`database/mp_20260927_create_tables.sql`（22 张窄表）。
优惠券窄表已补齐代码所需的宽列（`coupon_name/type/source/used_time`、`max_discount_amount/is_limit_num/total_num/received_num/used_num/share_percent`）——见 `database/migrations/`。

## 7. 接口冒烟测试

77 个前端调用的接口（`api/*` + `addons/*`）应全部返回 JSON（不出现 500/HTML 异常页）。
测试账号：`19911112222 / Mp#20260927`；鉴权头 `Authorization: Bearer <token>` + `X-CSRF-TOKEN: miniapp`。

## 8. 已知边界

- 分销 `agent`：未启用（`marketingConfig.agent=0`，`sp_agent_*` 未建）；接口已做兜底返回「分销功能未启用」，入口隐藏。
- 微信支付：`wechat_pay_open=2` 关闭，后台开启且配置 mchid/证书后可用。
- uni 统计 2.0 在 manifest 中开启，微信后台未配无实际影响。
