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
namespace addons\vip\controller\api;

use addons\vip\service\VipOrderService;
use app\api\controller\Base;

class Index extends Base
{
    /**
     * 会员基础信息
     */
    public function index()
    {
        $vipOrderService = new VipOrderService();
        return json($vipOrderService->getBaseInfo());
    }

    /**
     * 订单试算
     */
    public function trail()
    {
        $vipOrderService = new VipOrderService();
        return json($vipOrderService->trail(input('param.')));
    }

    /**
     * 创建订单
     */
    public function createOrder()
    {
        $vipOrderService = new VipOrderService();
        return json($vipOrderService->createOrder(input('post.')));
    }
}