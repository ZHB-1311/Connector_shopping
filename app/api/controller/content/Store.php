<?php

namespace app\api\controller\content;

use app\BaseController;
use app\service\StoreService;

class Store extends BaseController
{
    // 店铺首页
    public function index()
    {
        $this->crossDomain();
        $service = new StoreService();
        return json($service->getHomeData((int)input('param.id')));
    }

    // 店铺商品
    public function goodsList()
    {
        $this->crossDomain();
        $service = new StoreService();
        return json($service->getGoodsList(input('param.')));
    }

    // 优惠券
    public function couponList()
    {
        $this->crossDomain();
        $service = new StoreService();
        return json($service->getCouponList(input('param.')));
    }

    // 分类
    public function cateList()
    {
        $this->crossDomain();
        $service = new StoreService();
        return json($service->getCateList());
    }

    // 搜索
    public function search()
    {
        $this->crossDomain();
        $service = new StoreService();
        return json($service->search(input('param.')));
    }

    // 店铺信息
    public function info()
    {
        $this->crossDomain();
        $service = new StoreService();
        return json($service->getInfo(input('param.id')));
    }

    // 关注/取消
    public function follow()
    {
        $this->crossDomain();
        $service = new StoreService();
        return json($service->follow(input('param.')));
    }
}
