<?php

namespace app\api\controller\content;

use app\BaseController;
use app\service\BrandService;

class Brand extends BaseController
{
    // 品牌列表
    public function index()
    {
        $this->crossDomain();
        $service = new BrandService();
        $where['status'] = 1;
        return json($service->getBrandList($where));
    }

    // 品牌商品
    public function info()
    {
        $this->crossDomain();
        $service = new BrandService();
        return json($service->getBrandInfoList((int)input('param.id'), input('param.limit', 30), input('param.order', 'id desc')));
    }
}
