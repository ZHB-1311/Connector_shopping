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
namespace addons\bargain\controller\admin;

use addons\bargain\service\OrderService;
use app\PluginBaseController;

class Order extends PluginBaseController
{
    /**
     * 砍价订单
     */
    public function index()
    {
        if (request()->isGet()) {

            $orderService = new OrderService();
            return json($orderService->getOrderList(input('param.')));
        }
    }

    /**
     * 订单详情
     */
    public function detail()
    {
        $orderService = new OrderService();
        return json($orderService->getDetail(input('param.id')));
    }
}