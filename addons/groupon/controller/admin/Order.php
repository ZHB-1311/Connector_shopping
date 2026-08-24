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

namespace addons\groupon\controller\admin;

use addons\groupon\service\OrderListService;
use app\PluginBaseController;

class Order extends PluginBaseController
{
    /**
     * 拼团订单列表
     */
    public function index()
    {
        if (request()->isGet()) {

            $orderListService = new OrderListService();
            return json($orderListService->orderList(input('param.')));
        }
    }

    /**
     * 拼团详情
     */
    public function detail()
    {
        $orderListService = new OrderListService();
        return json($orderListService->orderDetail(input('param.id')));
    }
}
