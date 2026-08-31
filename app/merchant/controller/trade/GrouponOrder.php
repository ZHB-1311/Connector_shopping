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
use app\merchant\service\GrouponOrderService;

class GrouponOrder extends Base
{
    /**
     * 拼团商品列表
     */
    public function index(GrouponOrderService $service)
    {
        return json($service->getOrderList(input('param.')));
    }

    /**
     *  拼团详情
     */
    public function detail(GrouponOrderService $service)
    {
        return json($service->orderDetail(input('param.id')));
    }
}
