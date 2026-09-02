<?php

namespace app\api\controller\trade;

use app\api\controller\Base;
use app\service\UserOrderService;

class UserOrder extends Base
{
    // 我的订单列表
    public function index()
    {
        $param = input('param.');
        $service = new UserOrderService();
        return json($service->getUserOrderList($param, $this->user['id']));
    }

    // 订单详情
    public function detail()
    {
        $service = new UserOrderService();
        return json($service->getOrderDetail(input('param.id'), $this->user['id']));
    }

    // 取消订单
    public function cancel()
    {
        $service = new UserOrderService();
        return json($service->orderCancel(input('param.id'), $this->user['id'], $this->user['name']));
    }

    // 去支付
    public function goPay()
    {
        $param = input('post.');
        $param['user_id'] = $this->user['id'];
        $service = new UserOrderService();
        return json($service->goPay($param, $this->user['id']));
    }

    // 确认收货
    public function doReceived()
    {
        $service = new UserOrderService();
        return json($service->doReceived(input('param.order_id'), $this->user['id'], $this->user['name']));
    }

    // 评价
    public function appraise()
    {
        $param = input('post.');
        $param['user_id'] = $this->user['id'];
        $service = new UserOrderService();
        return json($service->doAppraise($param, $this->user));
    }

    // 评价详情
    public function comments()
    {
        $service = new UserOrderService();
        return json($service->getGoodsComments(input('param.order_id'), input('param.order_detail_id'), $this->user['id']));
    }

    // 物流信息
    public function getExpress()
    {
        $service = new UserOrderService();
        return json($service->getExpressInfo(input('param.id'), $this->user['id']));
    }
}
