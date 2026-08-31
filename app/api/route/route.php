<?php
// api 应用模块化迁移: 保留旧URL (catch-all)
use think\facade\Route;

Route::rule('goods/:action', 'goods.Goods/:action');
Route::rule('goodscate/:action', 'goods.GoodsCate/:action');
Route::rule('goods_cate/:action', 'goods.GoodsCate/:action');

Route::rule('cart/:action', 'trade.Cart/:action');
Route::rule('order/:action', 'trade.Order/:action');
Route::rule('orderrefund/:action', 'trade.OrderRefund/:action');
Route::rule('order_refund/:action', 'trade.OrderRefund/:action');
Route::rule('userorder/:action', 'trade.UserOrder/:action');
Route::rule('user_order/:action', 'trade.UserOrder/:action');

Route::rule('user/:action', 'user.User/:action');
Route::rule('usercollect/:action', 'user.UserCollect/:action');
Route::rule('user_collect/:action', 'user.UserCollect/:action');
Route::rule('address/:action', 'user.Address/:action');
Route::rule('login/:action', 'user.Login/:action');
Route::rule('balance/:action', 'user.Balance/:action');
Route::rule('balancelog/:action', 'user.BalanceLog/:action');
Route::rule('balance_log/:action', 'user.BalanceLog/:action');

Route::rule('article/:action', 'content.Article/:action');
Route::rule('store/:action', 'content.Store/:action');
