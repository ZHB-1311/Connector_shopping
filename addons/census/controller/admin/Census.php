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

namespace addons\census\controller\admin;

use addons\census\service\CensusService;
use app\PluginBaseController;

class Census extends PluginBaseController
{
    /**
     * 商品概况
     */
    public function goods()
    {
        if (request()->isGet()) {

            $param = input('param.');

            $censusService = new CensusService();
            return json($censusService->goodsInfo($param));
        }
    }

    /**
     * 商品排行
     */
    public function goodsRank()
    {
        if (request()->isGet()) {

            $param = input('param.');

            $censusService = new CensusService();
            return json($censusService->getRankList($param));
        }
    }
    public function search(){

        if (request()->isGet()) {

            $param = input('param.');

            $censusService = new CensusService();
            return  $censusService->searchInfo($param) ;
        }
    }

    public function searchRank()
    {
        if (request()->isGet()) {

            $param = input('param.');

            $censusService = new CensusService();
            return  $censusService->getSearchList($param) ;
        }
    }


}