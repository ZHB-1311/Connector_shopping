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
use app\api\controller\Base;

class Index extends Base
{
    /**
     * 团购列表
     */
    public function index()
    {
        $orderService = new OrderService();
        return json($orderService->grouponList(input('param.')));
    }

    /**
     * 商品详情
     */
    public function detail()
    {
        $orderService = new OrderService();
        return json($orderService->goodsDetail(input('param.id')));
    }
}