<?php
// merchant 应用模块化迁移: 保留旧URL (catch-all)
use think\facade\Route;

Route::rule('goods/:action', 'goods.Goods/:action');
Route::rule('goodsadv/:action', 'goods.GoodsAdv/:action');
Route::rule('goods_adv/:action', 'goods.GoodsAdv/:action');
Route::rule('goodsattr/:action', 'goods.GoodsAttr/:action');
Route::rule('goods_attr/:action', 'goods.GoodsAttr/:action');
Route::rule('goodscate/:action', 'goods.GoodsCate/:action');
Route::rule('goods_cate/:action', 'goods.GoodsCate/:action');
Route::rule('goodsensure/:action', 'goods.GoodsEnsure/:action');
Route::rule('goods_ensure/:action', 'goods.GoodsEnsure/:action');
Route::rule('goodsrule/:action', 'goods.GoodsRule/:action');
Route::rule('goods_rule/:action', 'goods.GoodsRule/:action');
Route::rule('import/:action', 'goods.Import/:action');
Route::rule('poster/:action', 'goods.Poster/:action');
Route::rule('label/:action', 'goods.Label/:action');
Route::rule('bargaingoods/:action', 'goods.BargainGoods/:action');
Route::rule('bargain_goods/:action', 'goods.BargainGoods/:action');
Route::rule('groupongoods/:action', 'goods.GrouponGoods/:action');
Route::rule('groupon_goods/:action', 'goods.GrouponGoods/:action');
Route::rule('integralgoods/:action', 'goods.IntegralGoods/:action');
Route::rule('integral_goods/:action', 'goods.IntegralGoods/:action');
Route::rule('seckill/:action', 'goods.Seckill/:action');

Route::rule('order/:action', 'trade.Order/:action');
Route::rule('refund/:action', 'trade.Refund/:action');
Route::rule('bargainorder/:action', 'trade.BargainOrder/:action');
Route::rule('bargain_order/:action', 'trade.BargainOrder/:action');
Route::rule('grouponorder/:action', 'trade.GrouponOrder/:action');
Route::rule('groupon_order/:action', 'trade.GrouponOrder/:action');
Route::rule('integralorder/:action', 'trade.IntegralOrder/:action');
Route::rule('integral_order/:action', 'trade.IntegralOrder/:action');
Route::rule('finance/:action', 'trade.Finance/:action');
Route::rule('coupon/:action', 'trade.Coupon/:action');

Route::rule('user/:action', 'user.User/:action');
Route::rule('admin/:action', 'user.Admin/:action');
Route::rule('role/:action', 'user.Role/:action');
Route::rule('appraise/:action', 'user.Appraise/:action');
Route::rule('article/:action', 'user.Article/:action');
Route::rule('attachment/:action', 'user.Attachment/:action');

Route::rule('census/:action', 'content.Census/:action');
Route::rule('chat/:action', 'content.Chat/:action');
Route::rule('comimagecate/:action', 'content.ComImageCate/:action');
Route::rule('com_image_cate/:action', 'content.ComImageCate/:action');
Route::rule('comimages/:action', 'content.ComImages/:action');
Route::rule('com_images/:action', 'content.ComImages/:action');
Route::rule('journal/:action', 'content.Journal/:action');
Route::rule('supply/:action', 'content.Supply/:action');

Route::rule('index/:action', 'system.Index/:action');
Route::rule('login/:action', 'system.Login/:action');
Route::rule('system/:action', 'system.System/:action');
