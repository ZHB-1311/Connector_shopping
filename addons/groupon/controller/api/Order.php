<?php
// +----------------------------------------------------------------------
// | SparkShop 坚持做优秀的商城系统
// +----------------------------------------------------------------------
// | Copyright (c) 2022~2099 http://sparkshop.cn All rights reserved.
// +----------------------------------------------------------------------
// | Licensed ( http://www.apache.org/licenses/LICENSE-2.0 )
// +----------------------------------------------------------------------
// | Author: NickBai  <1902822973@qq.com>
// +----------------------------------------------------------------------

namespace addons\groupon\controller\api;

use addons\groupon\service\GrouponService;
use addons\groupon\service\OrderService;
use app\api\controller\Base;

class Order extends Base
{
    /**
     * 订单信息
     */
    public function info()
    {
        $orderService = new OrderService();
        return json($orderService->getOrderInfo(input('post.')));
    }

    /**
     * 创建订单
     */
    public function createOrder()
    {
        $param = input('post.');
        $param['platform'] = isset(request()->header()['x-csrf-token']) ? request()->header()['x-csrf-token'] : '';

        $orderService = new OrderService();
        return json($orderService->createOrder($param));
    }

    /**
     * 获取小程序二维码
     */
    public function getQrCode()
    {
        $param = input('post.');

        $grouponService = new GrouponService();
        return json($grouponService->getQrcode($param));
    }

    /**
     * 取消订单
     */
    public function cancel()
    {
        $orderService = new OrderService();
        return json($orderService->cancelOrder(input('param.id')));
    }
}