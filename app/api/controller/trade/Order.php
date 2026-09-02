<?php

namespace app\api\controller\trade;

use app\api\controller\Base;
use app\service\OrderService;
use think\facade\Request;

class Order extends Base
{
    // 预下单参数
    public function index()
    {
        $param = input('post.');
        $param['user_id'] = $this->user['id'];
        $service = new OrderService();
        return json($service->prepareOrderParam($param));
    }

    // 订单试算
    public function doTrial()
    {
        $service = new OrderService();
        return json($service->doTrial(input('post.'), $this->user['id']));
    }

    // 创建订单
    public function create()
    {
        $header = Request::header();
        if (empty($header['x-csrf-token'])) {
            return json(dataReturn(-1, '数据不存在'));
        }
        $param = input('post.');
        $param['user_id'] = $this->user['id'];
        $service = new OrderService();
        return json($service->createOrder($param, $this->user['id']));
    }

    // 订单详情
    public function detail()
    {
        $service = new OrderService();
        return json($service->getOrderInfoByOrderNo(input('param.order_no'), $this->user['id']));
    }

    // 支付方式配置
    public function getPayConfig()
    {
        $service = new OrderService();
        return json($service->getPayConfig(input('param.pay_code'), $this->user['id']));
    }

    // 微信支付参数
    public function wechatOrder()
    {
        $service = new OrderService();
        return json($service->getWechatOrder(input('post.pay_order_no')));
    }
}
