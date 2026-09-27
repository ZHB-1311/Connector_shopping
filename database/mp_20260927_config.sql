-- ============================================================
-- 2026-09-27 小程序端配置写入：小程序 appid + 首页装修配置
-- 执行前先跑 mp_20260927_backup.php 生成备份；回滚见 mp_20260927_rollback.sql
-- ============================================================

-- 小程序 appid（与 wechat_pay 的 wechat_miniapp_id 同一小程序；secret 需管理员在后台「设置-小程序」补充）
UPDATE `sp_sys_setting` SET `value` = 'wx1fb6833b6e7d2937' WHERE `type` = 'miniapp' AND `key` = 'miniapp_app_id';

-- 首页装修（发布态）：
-- 组件仅用小程序端支持的类型：cSlider(轮播+搜索头, 数据取 sp_website_block position=2)、
-- sliderGroup(金刚区)、notice(公告)、goods(商品列表, 标志价=price*3.8 口径与 PC 一致)
UPDATE `sp_sys_setting` SET `value` = '[
 {"type":"cSlider","title":"轮播图","sliderStyle":"square","borderMargin":0,"pageMargin":0},
 {"title":"快捷导航","type":"sliderGroup","content":[
   {"icon":"/static/diy/cate.png","title":"全部分类","link":"/pages/category/category"},
   {"icon":"/static/diy/coupon.png","title":"领券中心","link":"/pages/coupon/index"},
   {"icon":"/static/diy/seckill.png","title":"限时秒杀","link":"/pages/seckill/index"},
   {"icon":"/static/diy/collect.png","title":"我的收藏","link":"/pages/user/collection"}
 ],"num":4,"bgColor":"#fff","iconColor":"#e93323","iconSize":35,"fontSize":13,"borderMargin":0,"pageMargin":10},
 {"type":"notice","title":"新闻公告","icon":"/static/diy/notice.png","slider":1,"content":[
   {"title":"连接器在手机行业中的应用","link":"/pages/article/detail?id=146"},
   {"title":"Type-C连接器公头和母座的优势分别是什么？","link":"/pages/article/detail?id=145"},
   {"title":"排针排母市场行情：2.54mm/1.27mm间距产品热销","link":"/pages/article/detail?id=143"}
 ],"bgColor":"#fff","fontColor":"#000","textAlign":"left","textStyle":"normal","bgStyle":"square","bgMargin":0,"fontSize":14,"pageMargin":10},
 {"type":"goods","title":"热销商品","sortType":"common","num":6,"lineNum":2,"show_title":1,"show_price":1,"show_origin_price":1,"bgColor":"#fff","bgStyle":"square","bgMargin":10,"pageMargin":10,"cate_id":[]}
]' WHERE `type` = 'diy' AND `key` = 'miniapp_home_diy';

-- 首页背景
UPDATE `sp_sys_setting` SET `value` = '{"type":"home","title":"页面设置","pageTitle":"商城首页","bgType":1,"bgColor":"#f5f5f5","bgStyle":1,"bgImg":""}' WHERE `type` = 'diy' AND `key` = 'miniapp_home_bg_diy';
