<?php
// +----------------------------------------------------------------------
// | SparkShop 坚持做优秀的商城系统
// +----------------------------------------------------------------------
// | Copyright (c) 2022~2099 http://sparkshop.cn All rights reserved.
// +----------------------------------------------------------------------
// | Licensed ( http://www.apache.org/licenses/LICENSE-2.0 )
// +----------------------------------------------------------------------
// | Author: NickBai  <1902822973@qq.com>
// +----------------------------------------------------------------------

namespace app\admin\controller\user;


use app\admin\controller\Base;
use app\admin\service\CustomerService;
use app\model\system\WebsiteSlider;

class Customer extends Base
{
    /**
     * 获取列表
     */
    public function index(CustomerService $sliderService)
    {
        return json($sliderService->getList(input('param.')));
    }

    /**
     * 添加
     */
    public function add(CustomerService $sliderService)
    {
        if (request()->isPost()) {

            return json($sliderService->addSlider(input('post.')));
        }
    }

    /**
     * 编辑
     */
    public function edit(CustomerService $sliderService, WebsiteSlider $websiteSliderModel)
    {
        if (request()->isPost()) {

            return json($sliderService->editSlider(input('post.')));
        }
    }

    /**
     * 删除
     */
    public function del(CustomerService $websiteSliderModel)
    {
        return json($websiteSliderModel->delById(input('param.id')));
    }
}

