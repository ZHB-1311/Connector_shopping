<?php

namespace app\api\controller\user;

use app\api\controller\Base;
use app\service\BalanceLogService;

class BalanceLog extends Base
{
    // 余额明细
    public function getList()
    {
        $param = input('param.');
        $param['user_id'] = $this->user['id'];
        $service = new BalanceLogService();
        return json($service->getBalanceList($param));
    }

    // 余额汇总
    public function getTotal()
    {
        $param = input('param.');
        $param['user_id'] = $this->user['id'];
        $service = new BalanceLogService();
        return json($service->getTotalInfo($param));
    }
}
