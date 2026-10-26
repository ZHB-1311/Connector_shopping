# 部署安装说明（交接版）

本文档面向接收方，按顺序做完即可把站点跑起来。当前交付形态：

- **发布包** `dzyjzj_release_<时间戳>.tar.gz`：PHP 源码 + 前端构建产物 + Nuxt 部署产物 + `vendor/`
- **数据库** `db/full_nshop_tp8_v2_<时间戳>.sql.gz`（在包内 `db/`，或单独提供）

> 唯一的「缺口」是用户上传资源：发布包里 **`public/storage/` 是空的**（线上该目录约 137G 商品图/PDF + 21G 水印缓存）。
> 完整还原图片和资料下载功能，需要把线上 `public/storage/` 原样拷过来；不拷也能正常启动和操作，只是图片/PDF 会 404。

---

## 1. 环境要求

| 组件 | 版本 / 说明 |
|---|---|
| PHP | **8.2**（8.0–8.2 均可，项目在 8.2 上验证） |
| PHP 扩展 | `pdo_mysql` `mysqli` `gd` `zip` `fileinfo` `mbstring` `curl` `openssl` `dom` `simplexml` `xml` `xmlreader` `xmlwriter` `bcmath` `intl` `ctype` `json` |
| MySQL | **8.0**（必须 8：用到 `json` 列、生成列、`utf8mb4_0900_ai_ci`） |
| Web 服务器 | Apache 2.4 + `mod_rewrite` + `mod_proxy`（`AllowOverride All`），或 Nginx（需自行改写规则） |
| Node.js | **20.x**（仅用于跑 Nuxt3 前台，`frontend-web-deploy/.output` 已构建好，不需要 npm install） |
| 磁盘 | 代码约 250MB；数据库导入后约 1.5–2GB；若要拷 `public/storage` 另需 160GB+ |

PHP 侧 `vendor/` 已随包提供，**无需** `composer install`（除非要改依赖）。

---

## 2. 解压与目录

```bash
mkdir -p /var/www/dzyjzj
tar -xzf dzyjzj_release_<时间戳>.tar.gz -C /var/www/dzyjzj
cd /var/www/dzyjzj
```

站点根目录（DocumentRoot）必须指向 **`public/`**，不是项目根目录。

---

## 3. 导入数据库

```bash
gunzip -c db/full_nshop_tp8_v2_<时间戳>.sql.gz | \
  mysql -uroot -p --default-character-set=utf8mb4
```

dump 里已含 `CREATE DATABASE nshop_tp8_v2` 和 `USE nshop_tp8_v2`，直接导入即可。

校验：

```bash
mysql -uroot -p -e "SELECT COUNT(*) FROM nshop_tp8_v2.sp_goods; SELECT COUNT(*) FROM nshop_tp8_v2.sp_user;"
```

> dump 排除了历史备份表（名字含 `_bak_` / 以 `bak` 开头）与 ETL 中转表 `sp_rule_hq_stage`，共 99 张业务表。

---

## 4. 配置 .env

```bash
cp .example.env .env
vi .env
```

必须改的项：

```ini
APP_DEBUG = false          ; 线上必须 false，否则 PHP Warning 会混进 JSON 响应

[DATABASE]
DATABASE = nshop_tp8_v2
USERNAME = root
PASSWORD = 你的数据库密码
HOSTPORT = 3306
CHARSET  = utf8mb4
PREFIX   = sp_             ; 必须是 sp_，与表名前缀一致
```

`[REDIS]`、`[ES]` 不配也能跑（项目默认 file 缓存 / file session；ES 只影响商品搜索增强）。
`[ZIPKIN]` 的 `ENDPOINT` 留空即关闭链路追踪。

---

## 5. 目录权限

```bash
chown -R www:www /var/www/dzyjzj
chmod -R u+rwX /var/www/dzyjzj/runtime /var/www/dzyjzj/public/storage \
            /var/www/dzyjzj/public/runtime /var/www/dzyjzj/public/logs \
            /var/www/dzyjzj/public/img_cache /var/www/dzyjzj/public/sitemap
```

如果 PHP 开了 `open_basedir`，把它设成 `/var/www/dzyjzj/:/tmp/`（**不要**沿用原服务器的
`/www/wwwroot/test.dzyjzj.com/`，否则全部文件访问被拒）。包里已刻意不含 `.user.ini`。

---

## 6. Apache 配置

```apache
<VirtualHost *:80>
    ServerName demo.example.com
    DocumentRoot /var/www/dzyjzj/public

    <Directory /var/www/dzyjzj/public>
        Options FollowSymLinks
        AllowOverride All
        Require all granted
    </Directory>

    ProxyPreserveHost On
    # 这些路径继续由 Apache/PHP 处理，不能反代给 Nuxt
    ProxyPass /backend !
    ProxyPass /admin !
    ProxyPass /merchant !
    ProxyPass /api !
    ProxyPass /h5 !
    ProxyPass /index !
    ProxyPass /index.php !
    ProxyPass /storage !
    ProxyPass /statics !
    ProxyPass /uploads !
    ProxyPass /favicon.ico !
    ProxyPass /robots.txt !
    # 其余页面交给 Nuxt
    ProxyPass        / http://127.0.0.1:3000/
    ProxyPassReverse / http://127.0.0.1:3000/
</VirtualHost>
```

关键点：

- `/admin` **必须**加入 `!` 例外，否则后台接口会被反代到 Nuxt 返回 404。
- `public/.htaccess` 负责：H5 SPA 回退、旧商品/分类链接 301、水印图片路由、ThinkPHP 入口。必须允许 `.htaccess` 生效。
- 站点跑的是 PHP 8.2 时，改完 PHP 代码要重载 php-fpm（清 opcache）。

---

## 7. 启动 Nuxt 前台（PC 站）

`frontend-web-deploy/.output` 已构建完成，直接用 Node 20 跑：

```bash
cd /var/www/dzyjzj/frontend-web-deploy
PORT=3000 HOST=127.0.0.1 NUXT_PUBLIC_API_BASE= \
  node .output/server/index.mjs
```

- 同域名部署时 `NUXT_PUBLIC_API_BASE` 留空即可（前端走相对路径 `/api`）。
- 若前台与接口不同域，填接口域名，如 `https://api.example.com`。

systemd 示例：

```ini
[Unit]
Description=dzyjzj web (Nuxt3)
After=network.target

[Service]
WorkingDirectory=/var/www/dzyjzj/frontend-web-deploy
Environment=PORT=3000
Environment=HOST=127.0.0.1
Environment=NUXT_PUBLIC_API_BASE=
ExecStart=/usr/local/node20/bin/node .output/server/index.mjs
Restart=always
User=www

[Install]
WantedBy=multi-user.target
```

> CentOS 7（glibc 2.17）跑不了官方 Node 20 包，需要 glibc-217 的非官方构建；
> Ubuntu 22.04+/Debian 12 直接用官方 Node 20 即可。

---

## 8. 各端入口

| 入口 | 地址 | 说明 |
|---|---|---|
| PC 前台 | `/` | Nuxt3（3000 端口反代） |
| 后台 | `/backend/` | 构建产物，登录接口 `/admin/*` |
| 商户端 | `/merchant/` | 构建产物 |
| H5 | `/h5/` | 构建产物（`manifest.json` 里 base 是 `/h5/`） |
| 微信小程序 | `frontend/h5/unpackage/dist/build/mp-weixin` | 用微信开发者工具导入；appid 需换成自己的 |

---

## 9. 账号与密码

数据库是**全量真实数据**，管理员密码沿用原哈希，交付方无法告知明文。请自行重置：

1. 找到管理员账号（管理员 = `sp_user.group_id = 1`）：

```sql
SELECT id, username, phone, email, status FROM nshop_tp8_v2.sp_user WHERE group_id = 1;
```

2. 生成新密码哈希（盐在 `config/shop.php` 的 `salt`）：

```bash
php -r 'echo sha1(md5(md5("你的新密码"."q3lba23#$MOy10"))), PHP_EOL;'
```

3. 写回并清缓存：

```sql
UPDATE nshop_tp8_v2.sp_user SET password='<上一步输出>' WHERE id=<管理员id>;
```

```bash
rm -rf /var/www/dzyjzj/runtime/cache/*
```

商户端账号在 `sp_seller_user`（算法 `makePassword($pwd, $salt)`，`$salt` 取该行 `salt` 列），
同样可用上面的 PHP 片段生成后写回，并把 `salt` 设为同一个值。

后台登录带算术图片验证码，属正常流程。

---

## 10. 缺失内容与已知行为

1. **`public/storage/` 为空**（按交付约定剔除）：
   - 商品主图/详情图/PDF 资料、首页 banner、水印缓存全部 404；
   - 补法：把原服务器 `public/storage/` 整个拷到本地同名目录（属主 `www`，可写）；
   - `public/storage/watermark_image_cache/` 会在首次访问图片时自动重新生成，不用单独拷。
2. **缓存/日志**：`runtime/`、`public/{runtime,logs,img_cache,sitemap,qrcode,update}` 只留空目录，运行后自动生成。
3. **支付/短信/微信**：`sp_sys_setting` 里保存的是原站真实密钥（全量库特性）。要在新环境启用，
   请到后台「设置」里换成自己的账号，否则会走到原站的商户号。
4. **Elasticsearch**：`.env` 不配 `[ES]` 时商品搜索走数据库兜底，不影响主流程。
5. **H5/小程序域名**：H5 自动用当前域名；小程序/App 的接口域名写死在
   `frontend/h5/config/app.js`，换域名需改这一行并用 HBuilderX 重新编译。

---

## 11. 安全提醒（重要）

这份全量数据库包含：

- 真实用户手机号、收货地址、订单与售后记录；
- 真实商户资料（联系人、电话、地址、身份证/执照图片路径等）；
- `sp_sys_setting` 中的**支付商户号/密钥、短信密钥、微信 AppSecret**。

因此：

1. 只交给可信接收方，不要公开链接分享；
2. 接收方导入后应**立即更换**数据库密码、后台密码、支付/短信/微信密钥；
3. 若只是做功能演示，建议向交付方索取「脱敏演示库」版本（`database/etl/handover/make_demo_db.sh` 可生成）。

---

## 12. 常见问题

| 现象 | 原因 / 处理 |
|---|---|
| 后台接口 404、页面空白 | Apache 漏了 `ProxyPass /admin !`，请求被反代到 Nuxt |
| 接口返回以 `<br /><b>Warning</b>` 开头 | `.env` 里 `APP_DEBUG` 不是 `false` |
| 全站 500，日志 `open_basedir restriction` | `.user.ini`/vhost 里的 `open_basedir` 还指向旧服务器路径 |
| 后台「添加商户」报创建失败 | MySQL 严格模式拦了遗留 INSERT；确认 `config/database.php` 里的 `SET sql_mode='NO_ENGINE_SUBSTITUTION'` 未被改动，且数据库连接正常 |
| 前台样式全丢 | `public/statics/` 没解压出来（包内必须存在 `public/statics/home/default/css/`） |
| 商品图/PDF 全 404 | 预期行为，见第 10 节 |
| 改了 PHP 不生效 | 重启/重载对应版本的 php-fpm（清 opcache） |
| 改了前端源码要生效 | `cd frontend/admin && npm ci && npm run build`，产物覆盖 `public/backend/`；Nuxt 则 `npm ci && npm run build` 后替换 `frontend-web-deploy/.output` 并重启服务 |
