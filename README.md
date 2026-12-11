# Connector Shopping 商城系统

基于 **ThinkPHP 8** 的多前台共用一套 MVC 的商城系统，支持平台后台、商户后台与 Web 前台，内置商品、订单、营销（优惠券/秒杀/积分）、商户入驻、内容期刊等完整业务模块。

## 成品展示

| 前台首页 | 前台分类筛选 |
| --- | --- |
| ![前台商城首页](docs/screenshots/front-home.png) | ![前台分类筛选页](docs/screenshots/front-cate-filter.png) |

| 后台首页概览 | 后台新增商品 |
| --- | --- |
| ![后台首页概览](docs/screenshots/admin-dashboard.png) | ![后台新增商品页](docs/screenshots/admin-goods-add.png) |

## 功能特性

- **多端一体化**：平台后台、商户后台、Web 前台、API 接口共用一套后端模型与服务层
- **商品体系**：多规格 SKU、分类树、品牌、参数筛选、图片水印、缩略图预热
- **交易链路**：购物车、下单、支付（微信支付）、退款售后、发货物流
- **营销插件**：秒杀、优惠券、积分、会员等级（VIP）、分销（agent）
- **商户体系**：商户入驻、独立商户后台、商品审核
- **内容模块**：文章期刊、二手市场、电子元件交易模块（见 `docs/prd/`）
- **可选全文检索**：Elasticsearch 商品同步与搜索（不配置不影响主流程）
- **前台反爬**：API token 签名校验 + 图片缩放代理域名白名单

## 系统架构

```
浏览器 / SSR
   │
   ├── frontend/web（Nuxt，Web 前台）──/api──┐
   ├── public/backend（Vue 构建产物，平台后台）─┤
   ├── public/merchant（Vue 构建产物，商户后台）┤
   │                                          ▼
   │                        PHP 入口 public/index.php（ThinkPHP 8 多应用）
   │                                          │
   │                     ┌────────┬───────────┼───────────┬──────────┐
   │                  app/admin  app/merchant  app/api   app/index  app/common
   │                     （平台后台）（商户后台）（接口）（前台应用）（共享层）
   │                                          │
   │              MySQL（主存储） · Redis（缓存/队列） · ES（可选检索）
   │
   └── addons/（插件：seckill/coupon/integral/vip/agent/chat/census/wechat）
```

各端入口一览：

| 端 | 入口 | 说明 |
| --- | --- | --- |
| Web 前台 | `http://localhost:3000`（dev）/ Nuxt 部署地址 | SSR 渲染，`/api` 走后端 |
| 平台后台 | `{站点}/admin` | Vue SPA，构建产物在 `public/backend` |
| 商户后台 | `{站点}/merchant` | Vue SPA，构建产物在 `public/merchant` |
| 后端接口 | `{站点}` 各应用路由 | ThinkPHP 多应用按入口自动分发 |
| 异步导出服务 | `{站点}:9501`（可选） | `php start_swoole.php`，后台大批量导出商品时使用 |

## 技术栈

| 层 | 技术 |
| --- | --- |
| 后端 | PHP >= 8.1（建议 8.2+，低版本对 null 传参行为告警不同）、ThinkPHP 8（多应用模式）、think-orm 3 |
| 数据库 | MySQL 8.0（InnoDB，utf8mb4），表前缀 `sp_` |
| 缓存/队列 | Redis（必需） |
| 搜索 | Elasticsearch（可选，不配置不影响主流程） |
| Web 前台 | Nuxt（`frontend/web`） |
| 管理后台 / 商户后台 | Vue（`frontend/admin`、`frontend/merchant`，构建产物在 `public/backend`、`public/merchant`） |

## 目录结构

```
├── app/                    # 后端应用
│   ├── admin/              # 平台后台
│   ├── merchant/           # 商户后台
│   ├── index/              # 前台应用
│   ├── api/                # API 接口
│   ├── common/             # 各应用共享的模型/服务/逻辑层
│   └── command/            # 命令行指令
├── addons/                 # 业务插件（SparkShop 插件机制，经 extend/plugins/Service.php 注册路由）
│   ├── seckill/            # 秒杀
│   ├── coupon/             # 优惠券
│   ├── integral/           # 积分
│   ├── vip/                # 会员等级
│   ├── agent/              # 分销
│   ├── chat/               # 客服
│   ├── census/             # 统计
│   └── wechat/             # 微信
├── config/                 # 框架与业务配置（database.php 等）
├── extend/                 # 扩展类库（含插件注册 Service.php）
├── frontend/               # 前端源码
│   ├── admin/              # 平台后台源码
│   ├── merchant/           # 商户后台源码
│   └── web/                # Nuxt Web 前台源码
├── public/                 # 站点根目录（入口 index.php）
│   ├── backend/            # 平台后台构建产物（随仓库分发）
│   ├── merchant/           # 商户后台构建产物（随仓库分发）
│   ├── statics/            # 主题样式/脚本/图片（随仓库分发）
│   └── storage/            # 上传的商品图等（不随仓库分发，本地显示占位属预期）
├── database/
│   ├── seed/               # 项目数据源（全库快照 + 说明）
│   ├── maintenance/        # 运维定时脚本（ES 同步、日志清理、缩略图预热等）
│   ├── etl/                # 数据处理脚本（watermark 水印、filter_rebuild 筛选重建等）
│   └── mappings/           # 数据映射 SQL
├── docs/
│   ├── db/schema.sql       # 数据库表结构（建表 DDL）
│   ├── db/mapping.md       # 字段映射说明
│   ├── prd/                # 需求文档（二手市场、电子元件交易模块）
│   └── screenshots/        # 成品截图
├── tools/make_release.sh   # 发布打包脚本
└── start_swoole.php        # Swoole 导出任务服务（可选）
```

## 环境要求

| 组件 | 版本 | 必需性 |
| --- | --- | --- |
| PHP | >= 8.1（建议 8.2+） | 必需，扩展：pdo_mysql、redis、mbstring、gd、bcmath、fileinfo |
| MySQL | >= 8.0 | 必需 |
| Redis | 任意近期版本 | 必需（缓存/队列） |
| Composer | 2.x | 必需（安装 PHP 依赖） |
| Node.js | 长期支持版 | 仅重新构建/本地调试前端时需要 |
| Swoole | PHP 对应版本扩展 | 可选，仅启用异步导出服务时需要 |
| Elasticsearch | 7.x/8.x | 可选，商品全文检索 |

## 快速开始

### 1. 安装依赖

```bash
composer install
```

### 2. 配置环境

```bash
cp .example.env .env
```

编辑 `.env`，至少修改以下项：

```ini
[DATABASE]
HOSTNAME = 127.0.0.1
DATABASE = nshop_tp8_v2
USERNAME = root
PASSWORD = <你的数据库密码>

[REDIS]
HOST = 127.0.0.1
PORT = 6379
```

> **INI 解析规则**（TP 按 `parse_ini_file` 解析，写错会导致配置丢失或报错）：
> 1. 顶层键（如 `APP_DEBUG`、`WEB_API_TOKEN_SECRET`）必须写在任何 `[SECTION]` 之前，否则会被归入上一个 section；
> 2. 注释用分号 `;`，不要用 `#`（`#` 开头且含 `[xxx]` 的行会解析报错）。

### 3. 生成 API token 密钥

前台与后端之间有反爬 token 校验，需生成签名密钥：

```bash
php -r "echo bin2hex(random_bytes(32));"
```

把输出填到两个位置，**两端必须一致**，否则所有 `/api` 请求被判 403、前台数据全空：

- 后端 `.env` 顶层：`WEB_API_TOKEN_SECRET = <密钥>`
- 前端 `frontend/web/.env`：`NUXT_WEB_API_TOKEN_SECRET = <同一密钥>`

### 4. 初始化数据库

**方式一（推荐）：导入项目数据源**（含全部表结构、16 万商品示例数据、管理后台账号）：

```bash
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS nshop_tp8_v2 DEFAULT CHARSET utf8mb4 COLLATE utf8mb4_0900_ai_ci;"
gunzip -c database/seed/nshop_seed_20261211.sql.gz | mysql -u root -p --default-character-set=utf8mb4 nshop_tp8_v2
```

> Windows 下用 git-bash 执行；如遇 max_allowed_packet 报错，给 mysql 追加 `--max-allowed-packet=512M`。
> 数据源说明与清洗内容见 `database/seed/README.md`。

**方式二（空库）：仅导入表结构**，数据后续自行录入：

```bash
mysql -u root -p nshop_tp8_v2 < docs/db/schema.sql
```

> 若发布包附带 `db/*.sql.gz` 备份（含初始数据），解压导入即可，同样跳过建表步骤。
>
> **管理后台账号：`admin` / `admin`**（登录入口 `/admin`，账号存于 `sp_user` 表 `group_id = 1`）。

### 5. 启动

开发调试：

```bash
php think run --port 8000
```

> `php think run` 是常驻进程，修改 `.env` 后必须重启才生效。

生产部署以 **`public/` 为站点根目录**，用 Nginx + PHP-FPM 承接，参考配置：

```nginx
server {
    listen       80;
    server_name  your-domain;
    root         /www/mall/public;
    index        index.php;

    location / {
        if (!-e $request_filename) {
            rewrite ^(.*)$ /index.php?s=$1 last;
        }
    }

    location ~ \.php$ {
        fastcgi_pass   127.0.0.1:9000;
        fastcgi_index  index.php;
        fastcgi_param  SCRIPT_FILENAME  $document_root$fastcgi_script_name;
        include        fastcgi_params;
    }
}
```

可选：异步导出服务（后台大批量导出商品时使用）：

```bash
php start_swoole.php   # 监听 9501 端口
```

### 6. 定时任务

按需在 crontab 中注册 `database/maintenance/` 下的运维脚本（脚本头部注释均有说明），常用项：

| 脚本 | 用途 |
| --- | --- |
| `es_sync.php` | 商品数据同步到 Elasticsearch |
| `prune_logs.php` | 清理过期日志表 |
| `purge_stale_caches.php` | 清理陈旧缓存 |
| `prewarm_thumbs.php` / `regen_cate_thumbs.php` | 缩略图预热/重建 |
| `prewarm_watermark.php` | 水印图预热 |
| `media_index.php` | 媒体文件索引 |

## 环境变量说明

| 变量 | 位置 | 说明 |
| --- | --- | --- |
| `APP_DEBUG` | 后端 `.env` | 生产必须 `false` |
| `WEB_API_TOKEN_SECRET` | 后端 `.env` 顶层 | 前台 API token 签名密钥，与前端同值 |
| `DEV_API_BYPASS` | 后端 `.env` 顶层 | 仅限本地开发：放行回环来源的 GET/HEAD 读接口；**生产务必设 0 或删除** |
| `API_IMG_DOMAINS` | 后端 `.env` 顶层 | 图片缩放代理允许抓取的额外域名（逗号分隔），本站域名始终放行 |
| `[DATABASE]` 节 | 后端 `.env` | MySQL 连接，表前缀固定 `sp_` |
| `[REDIS]` 节 | 后端 `.env` | Redis 连接 |
| `[ES]` 节 | 后端 `.env` | 可选，Elasticsearch 商品检索 |
| `[ZIPKIN]` 节 | 后端 `.env` | 可选，全链路追踪，`ENDPOINT` 留空即关闭 |
| `NUXT_WEB_API_TOKEN_SECRET` | `frontend/web/.env` | 与后端 token 密钥一致 |
| `NUXT_PUBLIC_SITE_URL` | `frontend/web/.env` | 可选，站点地址（影响 sitemap 等，缺省用请求 origin） |

## Web 前台本地开发

Web 前台（`frontend/web`）除构建外也可本地起 dev server 直接调试：

```bash
cd frontend/web
cp .env.example .env      # 关键：NUXT_WEB_API_TOKEN_SECRET 必须与后端 .env 的 WEB_API_TOKEN_SECRET 一致
npm install
npm run dev               # http://localhost:3000，/api 等请求经 devProxy 转发到本地后端 8000
```

dev server 的代理目标默认是 `http://127.0.0.1:8000`，可用环境变量 `DEV_PROXY_TARGET` 覆盖。

常见问题：

- **页面只渲染壳、无数据**：两端 token 密钥不一致，所有 `/api` 请求被后端判 403；检查两个 `.env` 密钥是否一致，改后端 `.env` 后记得重启 `php think run`
- **商品图显示占位**：本地无商品图片文件（`public/storage` 不随仓库分发），属预期；主题样式在 `public/statics`，随仓库分发
- **dev server 崩溃报 "The service was stopped"**：低内存机器上 esbuild 内存不足，重启 `npm run dev` 即可，必要时清理 esbuild 残留进程

## 前端构建（按需）

发布包内已含各端构建产物，仅修改前端源码时才需重新构建：

| 端 | 源码 | 构建命令 | 产物位置 |
| --- | --- | --- | --- |
| 平台后台 | `frontend/admin` | `npm install && npm run build` | `public/backend` |
| 商户后台 | `frontend/merchant` | `npm install && npm run build` | `public/merchant` |
| Web 前台 | `frontend/web` | `npm install && npm run build` | `frontend/web/.output`（部署时上传） |

## 发布打包

在开发机上生成给别人部署的完整发布包（含 vendor、构建产物，排除 .env/.git/本地残留）：

```bash
bash tools/make_release.sh            # 输出到 /d/project
OUT=/d/other bash tools/make_release.sh
```

## 常用命令速查

| 操作 | 命令 |
| --- | --- |
| 启动后端开发服务 | `php think run --port 8000` |
| 启动 Web 前台 dev server | `cd frontend/web && npm run dev` |
| 启动异步导出服务 | `php start_swoole.php` |
| 导入数据源 | `gunzip -c database/seed/nshop_seed_20261211.sql.gz \| mysql -u root -p --default-character-set=utf8mb4 nshop_tp8_v2` |
| 发布打包 | `bash tools/make_release.sh` |
| 查看路由 | `php think route:list` |

## 安全注意事项

- `.env` 含数据库密码与各类密钥，已被 `.gitignore` 排除，**不要提交、不要随代码分发**
- `DEV_API_BYPASS = 1` 只允许出现在本地开发环境，**生产环境务必保持 0 或删除**
- 首次部署后请立即修改所有后台账号的默认密码
- 生产环境务必设置 `APP_DEBUG = false`
- Redis 建议设置密码并仅监听内网

## 文档

- 数据库表结构：`docs/db/schema.sql`，字段说明：`docs/db/mapping.md`，数据库总览：`docs/db/README.md`
- 需求文档：`docs/prd/`（二手市场、电子元件交易模块）
- 数据源说明：`database/seed/README.md`
