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
namespace addons\bargain\subscribe;

use addons\bargain\model\BargainActivity;
use addons\bargain\model\BargainOrder;

class BargainSubscribe
{
    /**
     * 获取首页砍价数据
     * @return array
     */
    public function onBargainHomeData() : array
    {
        try {
            // 设置过期
            $bargainActivityModel = new BargainActivity();
            $bargainActivityModel->where('end_time', '<', now())->update([
                'status' => 3,
                'is_show' => 2,
                'update_time' => now()
            ]);

            $list = $bargainActivityModel->field('id,name,image,min_bargain_price as price')
                ->where('check_status', 2)->where('is_show', 1)
                ->where('status', 2)->order('id desc')->limit(3)->select();
        } catch (\Exception $e) {
            return dataReturn(-10, '系统错误');
        }

        return dataReturn(0, 'success', $list);
    }

    /**
     * 完成砍价订单的支付
     * @param $orderInfo
     * @return array
     */
    public function onBargainOrderPaid($orderInfo) : array
    {
        // 非砍价订单不处理
        if ($orderInfo['type'] != 4) {
            return dataReturn(0);
        }

        try {

            $bargainOrderModel = new BargainOrder();
            $info = $bargainOrderModel->whereIn('order_id', $orderInfo['orderIds'])->find();

            // 维护砍价状态
            $bargainOrderModel->whereIn('order_id', $orderInfo['orderIds'])->update([
                'status' => 3, // 已购买
                'update_time' => now()
            ]);

            // 增加销量
            (new BargainActivity())->where('id', $info['bargain_id'])->inc('sales')->update();

        } catch (\Exception $e) {
            return dataReturn(-10, $e->getMessage());
        }

        return dataReturn(0);
    }
}