<?php
// +----------------------------------------------------------------------
// | 优惠券（领券中心）
// +----------------------------------------------------------------------
namespace app\api\controller;

use addons\coupon\service\CouponService;

class WebCoupon extends WebBase
{
    public function index(CouponService $service)
    {
        return json($service->getCanReceiveList(input('param.'), 2));
    }

    public function my(CouponService $service)
    {
        $this->needLogin();
        $param = input('param.');
        $param['user_id'] = $this->uid;
        return json($service->getMyCouponList($param, 2));
    }
}
