<?php

namespace app\api\controller\user;

use app\api\controller\Base;
use app\service\QuotationService;

class Quotation extends Base
{
    // 报价单列表 type=1 我的报价 type=2 收到的报价
    public function list()
    {
        $service = new QuotationService();
        return json($service->getList($this->user['id'], (int)input('param.type', 1)));
    }

    // 报价单号
    public function no()
    {
        $service = new QuotationService();
        return json(dataReturn(0, 'success', $service->generateQuotationNo()));
    }

    // 保存报价单
    public function save()
    {
        session('home_user_id', $this->user['id']);
        $service = new QuotationService();
        return $service->createQuotation(input('post.'));
    }

    // 报价单详情
    public function detail()
    {
        $service = new QuotationService();
        return json($service->getQuotationDetail($this->user['id'], (int)input('param.id')));
    }

    // 删除报价单
    public function del()
    {
        $service = new QuotationService();
        return json($service->del((int)input('param.id')));
    }
}
