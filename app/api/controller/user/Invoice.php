<?php

namespace app\api\controller\user;

use app\api\controller\Base;
use app\service\InvoiceService;

class Invoice extends Base
{
    // 开票资料列表
    public function list()
    {
        $service = new InvoiceService();
        return json($service->getInvoiceList(input('param.'), $this->user['id']));
    }

    // 新增/修改开票资料
    public function save()
    {
        $service = new InvoiceService();
        return json($service->saveInvoice(input('post.'), $this->user['id']));
    }

    // 删除开票资料
    public function del()
    {
        $service = new InvoiceService();
        return json($service->delInvoice(intval(input('param.id')), $this->user['id']));
    }
}
