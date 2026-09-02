<?php

namespace app\api\controller\user;

use app\api\controller\Base;
use app\service\BalanceRechargeService;

class Balance extends Base
{
    // 余额充值下单
    public function createOrder()
    {
        $post = input('post.');
        $post['user_id'] = $this->user['id'];
        $service = new BalanceRechargeService();
        return json($service->createOrder($post));
    }
}
