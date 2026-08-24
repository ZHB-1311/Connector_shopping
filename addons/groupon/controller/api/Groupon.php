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

use addons\groupon\service\OrderService;
use app\BaseController;

class Groupon extends BaseController
{
    /**
     * 拼团订单详情
     */
    public function detail()
    {
        $orderService = new OrderService();
        return json($orderService->getGrouponDetail(input('param.id')));
    }
}