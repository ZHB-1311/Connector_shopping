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

namespace addons\groupon\controller\admin;

use addons\groupon\service\GrouponActivityService;
use app\PluginBaseController;

class Goods extends PluginBaseController
{
    /**
     * 拼团商品列表
     */
    public function index()
    {
        $grouponActivityService = new GrouponActivityService();
        return json($grouponActivityService->getGrouponList(input('param.')));
    }

    /**
     * 审核商品
     */
    public function check()
    {
        $grouponActivityService = new GrouponActivityService();
        return json($grouponActivityService->doCheck(input('post.')));
    }

    /**
     * 强制下架
     */
    public function unshelf()
    {
        $grouponActivityService = new GrouponActivityService();
        return json($grouponActivityService->unshelf(input('post.')));
    }
}