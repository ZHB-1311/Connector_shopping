<?php
// +----------------------------------------------------------------------
// | 积分商城
// +----------------------------------------------------------------------
namespace app\api\controller;

use app\service\IntegralService;

class WebIntegral extends WebBase
{
    public function index(IntegralService $int)
    {
        return json($int->getIntegral(input('param.')));
    }

    public function sign(IntegralService $int)
    {
        $this->needLogin();
        return json($int->sign());
    }

    public function myList(IntegralService $int)
    {
        $this->needLogin();
        $param = input('param.');
        $param['user_id'] = $this->uid;
        return json($int->getIntegralList($param));
    }

    public function exchange(IntegralService $int)
    {
        $this->needLogin();
        $param = input('param.');
        $param['user_id'] = $this->uid;
        return json($int->exchange($param));
    }
}
