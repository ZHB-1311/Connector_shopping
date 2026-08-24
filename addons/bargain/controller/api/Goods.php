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

class Goods extends Base
{
    /**
     * 砍价详情
     */
    public function detail()
    {
        $bargainService = new BargainService();
        return json($bargainService->getBargainDetail(input('param.')));
    }

    /**
     * 砍价
     */
    public function bargain()
    {
        $bargainService = new BargainService();
        return json($bargainService->startBargain(input('post.')));
    }
}