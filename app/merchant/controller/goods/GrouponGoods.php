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
use app\merchant\service\GrouponActivityService;

class GrouponGoods extends Base
{
    /**
     * 拼团商品列表
     */
    public function index(GrouponActivityService $grouponActivityService)
    {
        return json($grouponActivityService->getGrouponList(input('param.')));
    }

    /**
     * 添加拼团商品
     */
    public function add(GrouponActivityService $grouponActivityService)
    {
        if (request()->isPost()) {
            return json($grouponActivityService->addGrouponGoods(input('post.')));
        }
    }

    /**
     * 编辑商品
     */
    public function edit(GrouponActivityService $grouponActivityService)
    {
        if (request()->isPost()) {
            return json($grouponActivityService->editGrouponGoods(input('post.')));
        }

        return json($grouponActivityService->buildEditParam(input('param.activity_id')));
    }

    /**
     * 删除拼团商品
     */
    public function del(GrouponActivityService $grouponActivityService)
    {
        return json($grouponActivityService->delGrouponGoods(input('param.id')));
    }

    /**
     * 上下架
     */
    public function shelf(GrouponActivityService $grouponActivityService)
    {
        return json($grouponActivityService->shelf(input('post.')));
    }
}