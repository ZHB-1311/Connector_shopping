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

namespace app\api\controller\user;


use app\api\controller\Base;
use app\service\UserCollectService;

class UserCollect extends Base
{
    /**
     * 我的收藏
     */
    public function myCollect(UserCollectService $userCollectService)
    {
        return json($userCollectService->getMyCollect(input('param.')));
    }

    /**
     * 收藏
     */
    public function add(UserCollectService $userCollectService)
    {
        // 白名单取参：input('param.') 会混入路由解析出的 action 等字段，
        // 直接整体入库会触发 fields not exists 异常
        $param = [
            'goods_id'   => input('param.goods_id'),
            'goods_name' => input('param.goods_name'),
            'goods_pic'  => input('param.goods_pic'),
            'price'      => input('param.price'),
        ];

        return json($userCollectService->addCollect($param));
    }

    /**
     * 移除收藏
     */
    public function remove(UserCollectService $userCollectService)
    {
        return json($userCollectService->removeCollect(input('param.id')));
    }

    /**
     * 通过goods_id 移除收藏
     */
    public function removeByGoodsId(UserCollectService $userCollectService)
    {
        return json($userCollectService->removeCollectByGoodsId(input('param.goods_id')));
    }
}