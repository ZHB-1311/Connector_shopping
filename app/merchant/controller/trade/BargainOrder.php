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
namespace app\merchant\controller\trade;


use app\merchant\controller\Base;
use app\merchant\service\BargainOrderService;

class BargainOrder extends Base
{
    /**
     * 砍价订单
     */
    public function index(BargainOrderService $orderService)
    {
        return json($orderService->getOrderList(input('param.')));
    }

    /**
     * 订单详情
     */
    public function detail(BargainOrderService $orderService)
    {
        return json($orderService->getDetail(input('param.id')));
    }
}