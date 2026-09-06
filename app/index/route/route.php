<?php
// +----------------------------------------------------------------------
// | SparkShop 坚持做优秀的商城系统
// +----------------------------------------------------------------------
// | Copyright (c) 2022~2099 http://sparkshop.cn All rights reserved.
// +----------------------------------------------------------------------
// | Licensed ( http://www.apache.org/licenses/LICENSE-2.0 )
// +----------------------------------------------------------------------
// | Author: NickBai
// +----------------------------------------------------------------------
use think\facade\Route;

// ===== 显式路由 (TP8: dispatch 目标不带 app 前缀) =====
// 商品详情
Route::get('goods/:id/:type?', 'goods.Goods/detail')->pattern(['id' => '\d+', 'type' => '\d+']);
Route::get('store/:id', 'content.Store/detail')->pattern(['id' => '\d+']);
Route::get('store/detail/:id', 'content.Store/detail')->pattern(['id' => '\d+']);
Route::get('store/desc/:id', 'content.Store/desc')->pattern(['id' => '\d+']);
Route::get('poster', 'Index/poster');
// 商品的规格
Route::get('goodsRule', 'goods.Goods/goodsRuleDetail');
// 退款详情
Route::get('refundDetail/:id', 'trade.UserOrder/refundDetail');
// 用户订单详情
Route::get('detail/:id', 'user.User/detail');
// 退款详情
Route::get('refund/:type/:id', 'trade.UserOrder/refund');
// 物流信息
Route::get('express/:id', 'trade.UserOrder/express');
// 售后订单
Route::get('afterOrder', 'trade.UserOrder/afterOrder');
// 评价
Route::get('appraise/:order_id/:order_detail_id', 'trade.UserOrder/appraise');
// 商品秒杀
Route::get('seckill/:seckill_id$', 'goods.Seckill/goods');
// 创建订单
Route::post('order$', 'trade.Order/index');
// 试算
Route::post('order/trial', 'trade.Order/trial');
// 用户协议
Route::get('agreement', 'Index/agreement');

// 商品分类
Route::get('cate/catesall', 'goods.Cate/catesall');
Route::get('cate/cates', 'goods.Cate/cates');
Route::get('product', 'goods.Cate/product');
Route::get('hot', 'goods.Cate/hot');
Route::get('cate/categories', 'goods.Cate/categories');
Route::get('cate/hotlist', 'goods.Cate/hotlist');
Route::get('cate/cates/:id', 'goods.Cate/cates');
Route::get('cate/:id/:level', 'goods.Cate/index');
Route::get('cate/:id', 'goods.Cate/index');
// 店铺街
Route::get('store$', 'content.Store/index');
// 领券中心
Route::get('coupon$', 'goods.Coupon/index');
Route::get('verify$', 'user.User/verify');

// ===== 模块化迁移: 保留旧URL (catch-all, 覆盖自动路由) =====
Route::rule('goods/:action', 'goods.Goods/:action');
Route::rule('brand/:action', 'goods.Brand/:action');
Route::rule('brands/:action', 'goods.Brands/:action');
Route::rule('cate/:action', 'goods.Cate/:action');
Route::rule('coupon/:action', 'goods.Coupon/:action');
Route::rule('seckill/:action', 'goods.Seckill/:action');
Route::rule('cart/:action', 'trade.Cart/:action');
Route::rule('order/:action', 'trade.Order/:action');
Route::rule('userorder/:action', 'trade.UserOrder/:action');
Route::rule('purchase/:action', 'purchase.Purchase/:action');
Route::rule('quotation/:action', 'purchase.Quotation/:action');
Route::rule('supply/:action', 'purchase.Supply/:action');
Route::rule('bom/:action', 'purchase.Bom/:action');
Route::rule('replace/:action', 'purchase.Replace/:action');
Route::rule('user/:action', 'user.User/:action');
Route::rule('address/:action', 'user.Address/:action');
Route::rule('login/:action', 'user.Login/:action');
Route::rule('balance/:action', 'user.Balance/:action');
Route::rule('balancelog/:action', 'user.BalanceLog/:action');
Route::rule('integral/:action', 'integral.Integral/:action');
Route::rule('article/:action', 'content.Article/:action');
Route::rule('message/:action', 'content.Message/:action');
Route::rule('journal/:action', 'content.Journal/:action');
Route::rule('page/:action', 'content.Page/:action');
Route::rule('store/:action', 'content.Store/:action');

// ===== 顶层裸 URL 默认动作: 修复 /supply /bom /integral /article /login /register 等"控制器不存在" =====
Route::rule('supply$', 'purchase.Supply/index');
Route::rule('bom$', 'purchase.Bom/index');
Route::rule('integral$', 'integral.Integral/index');
Route::rule('article$', 'content.Article/index');
Route::rule('journal$', 'content.Journal/index');
Route::rule('replace$', 'purchase.Replace/index');
Route::rule('purchase$', 'purchase.Purchase/index');
Route::rule('quotation$', 'purchase.Quotation/index');
Route::rule('login$', 'user.Login/index');
Route::rule('register$', 'user.Login/index'); // 注册UI集成在登录页
Route::rule('user$', 'user.User/index');
Route::rule('order$', 'trade.Order/index');
Route::rule('page$', 'content.Page/index');
Route::rule('brand$', 'goods.Brand/index');
Route::rule('brands$', 'goods.Brands/cates');
Route::rule('seckill$', 'goods.Seckill/index');