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
namespace addons\groupon\service;

use addons\groupon\model\GrouponOrder;
use addons\groupon\model\GrouponOrderDetail;

class OrderListService
{
    /**
     * 拼团列表
     * @param array $param
     * @return array
     */
    public function orderList(array $param) : array
    {
        $where = [];
        if ($param['status'] != '') {
            $where[] = ['status', '=', $param['status']];
        }

        if (!empty($param['time'])) {
            $where[] = ['create_time', 'between', $param['time']];
        }

        $list = (new GrouponOrder())->with(['goodsInfo'])->where($where)->paginate($param['limit']);
        return dataReturn(0, 'success', $list);
    }

    /**
     * 拼团详情
     * @param int $id
     * @return array
     */
    public function orderDetail(int $id) : array
    {
        return (new GrouponOrderDetail())->getAllList(['groupon_order_id' => $id]);
    }
}