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

namespace addons\bargain\controller\api;

use addons\bargain\service\BargainService;
use app\api\controller\Base;

class Index extends Base
{
    /**
     * 砍价列表
     */
    public function index()
    {
        $bargainService = new BargainService();
        return json($bargainService->getBargainList(input('param.')));
    }

    /**
     * 获取小程序二维码
     */
    public function getQrCode()
    {
        $bargainService = new BargainService();
        return json($bargainService->getQrcode(input('post.')));
    }

    /**
     * 获取砍价商品
     */
    public function getGoods()
    {
        $bargainService = new BargainService();
        return json($bargainService->getGoodsInfo(input('post.order_id')));
    }
}