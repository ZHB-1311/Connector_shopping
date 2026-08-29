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
namespace addons\bargain\service;

use addons\bargain\model\BargainOrder;
use addons\bargain\model\BargainOrderDetail;

class OrderService
{
    /**
     * 获取订单列表
     * @param array $param
     * @return array
     */
    public function getOrderList(array $param) : array
    {
        $where = [];
        if (!empty($param['status'])) {
            $where[] = ['status', '=', $param['status']];
        }

        if (!empty($param['time'])) {
            $where[] = ['create_time', '>=', $param['time'][0] . ' 00:00:00'];
            $where[] = ['create_time', '<=', $param['time'][1] . ' 23:59:59'];
        }

        $list = (new BargainOrder())->where($where)->with(['activity'])->order('id desc')->paginate($param['limit']);
        return dataReturn(0, 'success', $list);
    }

    /**
     * 获取订单详情
     * @param int $id
     * @return array
     */
    public function getDetail(int $id) : array
    {
        return (new BargainOrderDetail())->getAllList([
            'bargain_order_id' => $id
        ]);
    }
}