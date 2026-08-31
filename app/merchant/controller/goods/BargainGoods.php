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
namespace app\merchant\controller\goods;


use app\merchant\controller\Base;
use app\merchant\service\BargainGoodsService;

class BargainGoods extends Base
{
    /**
     * 砍价商品列表
     */
    public function index(BargainGoodsService $bargainGoodsService)
    {
        return json($bargainGoodsService->getGoodsList(input('param.')));
    }

    /**
     * 添加砍价商品
     */
    public function add(BargainGoodsService $bargainGoodsService)
    {
        if (request()->isPost()) {
            return json($bargainGoodsService->addGoods(input('post.')));
        }
    }

    /**
     * 编辑砍价商品
     */
    public function edit(BargainGoodsService $bargainGoodsService)
    {
        if (request()->isPost()) {
            return json($bargainGoodsService->editGoods(input('post.')));
        }

        return json($bargainGoodsService->buildEditParam(input('param.activity_id')));
    }

    /**
     * 删除砍价商品
     */
    public function del(BargainGoodsService $bargainGoodsService)
    {
        return json($bargainGoodsService->delGoods(input('param.id')));
    }
}