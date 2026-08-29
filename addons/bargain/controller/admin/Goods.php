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

namespace addons\bargain\controller\admin;

use addons\bargain\service\BargainGoodsService;
use app\PluginBaseController;

class Goods extends PluginBaseController
{
    /**
     * 砍价商品列表
     */
    public function index()
    {
        $bargainGoodsService = new BargainGoodsService();
        return json($bargainGoodsService->getGoodsList(input('param.')));
    }

    /**
     * 审核商品
     */
    public function check()
    {
        $bargainGoodsService = new BargainGoodsService();
        return json($bargainGoodsService->doCheck(input('post.')));
    }

    /**
     * 强制下架
     */
    public function unshelf()
    {
        $bargainGoodsService = new BargainGoodsService();
        return json($bargainGoodsService->unshelf(input('post.')));
    }
}