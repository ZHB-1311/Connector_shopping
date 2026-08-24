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

namespace addons\bargain\controller\api;

use addons\bargain\service\BargainOrderService;
use app\api\controller\Base;

class Order extends Base
{
    /**
     * 订单信息
     */
    public function info()
    {
        $bargainOrderService = new BargainOrderService();
        return json($bargainOrderService->getOrderInfo(input('post.')));
    }

    /**
     * 创建订单
     */
    public function createOrder()
    {
        $bargainOrderService = new BargainOrderService();
        return json($bargainOrderService->createOrder(input('post.')));
    }
}