<?php

namespace app\api\controller\trade;

use app\api\controller\Base;
use app\service\OrderRefundService;
use app\service\UserOrderService;

class OrderRefund extends Base
{
    // 退款列表
    public function index()
    {
        $param = input('param.');
        $service = new UserOrderService();
        return json($service->getRefundList($param));
    }

    // 退款试算
    public function trail()
    {
        $service = new UserOrderService();
        return json($service->refundTrail(input('param.')));
    }

    // 申请退款
    public function doRefund()
    {
        $param = input('post.');
        $param['user_id'] = $this->user['id'];
        $service = new UserOrderService();
        return json($service->doRefundOrder($param, $this->user));
    }

    // 退款详情
    public function detail()
    {
        $service = new OrderRefundService();
        return json($service->getRefundDetail(input('param.refund_id'), $this->user['id']));
    }

    // 取消退款
    public function cancel()
    {
        $service = new UserOrderService();
        return json($service->cancelRefund(input('param.id'), $this->user['id']));
    }

    // 退款物流
    public function doExpress()
    {
        $param = input('post.');
        $param['user_id'] = $this->user['id'];
        $service = new UserOrderService();
        return json($service->doRefundExpress($param, $this->user['id']));
    }
}
