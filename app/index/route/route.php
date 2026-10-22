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

// 商品详情
Route::get('goods/:id/:type?', 'index/goods/detail')->pattern(['id' => '\d+', 'type' => '\d+']);
Route::get('store/:id', 'index/store/detail')->pattern(['id' => '\d+']);;
Route::get('store/detail/:id', 'index/store/detail')->pattern(['id' => '\d+']);;
Route::get('store/desc/:id', 'index/store/desc')->pattern(['id' => '\d+']);;
Route::get('poster', 'index/poster');
// Route::get('supply', 'index/supply');



// 商品的规格
Route::get('goodsRule', 'index/goods/goodsRuleDetail');
// 退款详情
Route::get('refundDetail/:id', 'index/userOrder/refundDetail');
// 用户订单详情
Route::get('detail/:id', 'index/user/detail');
// 退款详情
Route::get('refund/:type/:id', 'index/userOrder/refund');
// 物流信息
Route::get('express/:id', 'index/userOrder/express');
// 售后订单
Route::get('afterOrder', 'index/userOrder/afterOrder');
// 评价
Route::get('appraise/:order_id/:order_detail_id', 'index/userOrder/appraise');
// 商品秒杀
Route::get('seckill/:seckill_id$', 'index/seckill/goods');
// 创建订单
Route::post('order$', 'index/order/index');
// 试算
Route::post('order/trial', 'index/order/trial');
// 用户协议
Route::get('agreement', 'index/index/agreement');

// 商品图/PDF 实时水印（/storage/watermark_image_cache/* 磁盘不存在时由 .htaccess 重写到此）
// 地址用「控制器/操作」两段式：三段式(count==3)会被 ThinkPHP 当成「控制器子目录」解析出
// app\index\controller\index\ApiImg 而 404。
Route::get('wmimg', 'apiImg/watermark');

// 商品列表缩略图（/storage/thumb/<宽>/<原路径>.webp 磁盘不存在时由 .htaccess 重写到此）
Route::get('thumbimg', 'apiImg/thumb');

// 商品分类
Route::get('cate/catesall', 'index/cate/catesall');
Route::get('cate/cates', 'index/cate/cates');
Route::get('product', 'index/cate/product');
Route::get('hot', 'index/cate/hot');
Route::get('cate/categories', 'index/cate/categories');
Route::get('cate/hotlist', 'index/cate/hotlist');
Route::get('cate/cates/:id', 'index/cate/cates');
Route::get('cate/:id/:level', 'index/cate/index');
Route::get('cate/:id', 'index/cate/index');
// Route::get('brands/cates', 'index/brands/cates');
//Route::get('brands/brand/:id', 'index/brands/brand');
//Route::get('brands/:id', 'index/brands/index');
// 店铺街
Route::get('store$', 'index/store/index');
// 领券中心
Route::get('coupon$', 'index/coupon/index');
Route::get('verify$', 'index/user/verify');