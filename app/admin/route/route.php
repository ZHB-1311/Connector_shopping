<?php
// admin 应用模块化迁移: 保留旧URL (catch-all)
use think\facade\Route;

Route::rule('goods/:action', 'goods.Goods/:action');
Route::rule('goodsadv/:action', 'goods.GoodsAdv/:action');
Route::rule('goods_adv/:action', 'goods.GoodsAdv/:action');
Route::rule('goodsattr/:action', 'goods.GoodsAttr/:action');
Route::rule('goods_attr/:action', 'goods.GoodsAttr/:action');
Route::rule('goodsbrands/:action', 'goods.GoodsBrands/:action');
Route::rule('goods_brands/:action', 'goods.GoodsBrands/:action');
Route::rule('goodscate/:action', 'goods.GoodsCate/:action');
Route::rule('goods_cate/:action', 'goods.GoodsCate/:action');
Route::rule('goodsensure/:action', 'goods.GoodsEnsure/:action');
Route::rule('goods_ensure/:action', 'goods.GoodsEnsure/:action');
Route::rule('goodsrule/:action', 'goods.GoodsRule/:action');
Route::rule('goods_rule/:action', 'goods.GoodsRule/:action');
Route::rule('hotsearch/:action', 'goods.HotSearch/:action');
Route::rule('hot_search/:action', 'goods.HotSearch/:action');
Route::rule('label/:action', 'goods.Label/:action');
Route::rule('import/:action', 'goods.Import/:action');
Route::rule('poster/:action', 'goods.Poster/:action');
Route::rule('quality/:action', 'goods.Quality/:action');

Route::rule('order/:action', 'trade.Order/:action');
Route::rule('refund/:action', 'trade.Refund/:action');
Route::rule('financelog/:action', 'trade.FinanceLog/:action');
Route::rule('finance_log/:action', 'trade.FinanceLog/:action');
Route::rule('shipping/:action', 'trade.Shipping/:action');

Route::rule('purchase/:action', 'purchase.Purchase/:action');
Route::rule('supply/:action', 'purchase.Supply/:action');
Route::rule('partner/:action', 'purchase.Partner/:action');

Route::rule('user/:action', 'user.User/:action');
Route::rule('usergroup/:action', 'user.UserGroup/:action');
Route::rule('user_group/:action', 'user.UserGroup/:action');
Route::rule('userlevel/:action', 'user.UserLevel/:action');
Route::rule('user_level/:action', 'user.UserLevel/:action');
Route::rule('customer/:action', 'user.Customer/:action');
Route::rule('appraise/:action', 'user.Appraise/:action');
Route::rule('message/:action', 'user.Message/:action');
Route::rule('seller/:action', 'user.Seller/:action');
Route::rule('sellercate/:action', 'user.SellerCate/:action');
Route::rule('seller_cate/:action', 'user.SellerCate/:action');
Route::rule('sellermenu/:action', 'user.SellerMenu/:action');
Route::rule('seller_menu/:action', 'user.SellerMenu/:action');
Route::rule('sellertype/:action', 'user.SellerType/:action');
Route::rule('seller_type/:action', 'user.SellerType/:action');

Route::rule('article/:action', 'content.Article/:action');
Route::rule('articlecate/:action', 'content.ArticleCate/:action');
Route::rule('article_cate/:action', 'content.ArticleCate/:action');
Route::rule('adv/:action', 'content.Adv/:action');
Route::rule('slider/:action', 'content.Slider/:action');
Route::rule('links/:action', 'content.Links/:action');
Route::rule('sitemap/:action', 'content.Sitemap/:action');
Route::rule('comimagecate/:action', 'content.ComImageCate/:action');
Route::rule('com_image_cate/:action', 'content.ComImageCate/:action');
Route::rule('comimages/:action', 'content.ComImages/:action');
Route::rule('com_images/:action', 'content.ComImages/:action');
Route::rule('attachment/:action', 'content.Attachment/:action');
Route::rule('city/:action', 'content.City/:action');
Route::rule('express/:action', 'content.Express/:action');
Route::rule('journal/:action', 'content.Journal/:action');
Route::rule('marketintelligence/:action', 'content.MarketIntelligence/:action');
Route::rule('market_intelligence/:action', 'content.MarketIntelligence/:action');

Route::rule('admin/:action', 'system.Admin/:action');
Route::rule('role/:action', 'system.Role/:action');
Route::rule('menu/:action', 'system.Menu/:action');
Route::rule('system/:action', 'system.System/:action');
Route::rule('login/:action', 'system.Login/:action');
Route::rule('index/:action', 'system.Index/:action');
Route::rule('notice/:action', 'system.Notice/:action');
Route::rule('plugin/:action', 'system.Plugin/:action');
Route::rule('ueditor/:action', 'system.Ueditor/:action');
Route::rule('log/:action', 'system.Log/:action');
Route::rule('curd/:action', 'system.Curd/:action');
Route::rule('crontabapi/:action', 'system.CrontabApi/:action');
Route::rule('crontab_api/:action', 'system.CrontabApi/:action');
Route::rule('chat/:action', 'system.Chat/:action');
Route::rule('tencentmsimpl/:action', 'system.TencentSmsImpl/:action');
Route::rule('tencent_sms_impl/:action', 'system.TencentSmsImpl/:action');
