<?php

namespace app\api\controller\goods;

use app\BaseController;
use app\service\GoodsCateService;

class GoodsCate extends BaseController
{
    // 商品分类列表
    public function cateList()
    {
        $this->crossDomain();
        $service = new GoodsCateService();
        return json($service->getCateList());
    }

    // 分类下商品
    public function getList()
    {
        $this->crossDomain();
        $service = new GoodsCateService();
        return json($service->getGoodsByCate((int)input('param.id')));
    }
}
