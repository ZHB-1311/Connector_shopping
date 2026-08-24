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
namespace addons\groupon\subscribe;

use addons\groupon\model\GrouponActivity;
use addons\groupon\model\GrouponOrder;
use addons\groupon\model\GrouponOrderDetail;
use app\model\order\Order;

class GrouponSubscribe
{
    /**
     * 获取首页拼团数据
     * @return array
     */
    public function onGrouponHomeData() : array
    {
        try {
            // 设置过期
            $grouponActivityModel = new GrouponActivity();
            $grouponActivityModel->where('end_time', '<', now())->where('status', 1)->update([
                'status' => 3, // 结束
                'is_show' => 2, // 下架
                'update_time' => now()
            ]);

            $list = $grouponActivityModel->field('id,name,image,price,groupon_price,join_num')
                ->where([
                    'status' => 2, // 进行中
                    'is_show' => 1, // 上架
                    'check_status' => 2, // 审核通过
                ])->order('id desc')->limit(3)->select();

            $num = (new Order())->where('type', 2)->count('id');
        } catch (\Exception $e) {
            return dataReturn(-10, '系统错误');
        }

        return dataReturn(0, 'success', compact('list', 'num'));
    }

    /**
     * 完成拼团订单的支付
     * @param $orderInfo
     * @return array
     */
    public function onGrouponOrderPaid($orderInfo) : array
    {
        // 非拼团订单不处理
        if ($orderInfo['type'] != 2) {
            return dataReturn(0);
        }

        try {

            $grouponOrderDetail = new GrouponOrderDetail();
            $grouponOrder = new GrouponOrder();

            // 维护订单状态
            $detailInfo = $grouponOrderDetail->whereIn('order_id', $orderInfo['orderIds'])->find();
            $grouponOrderDetail->where('id', $detailInfo['id'])->update([
                'status' => 2, // 已支付
                'update_time' => now()
            ]);

            // 维护拼团状态
            $grouponOrderInfo = $grouponOrder->where('id', $detailInfo['groupon_order_id'])->find();
            $leftNum = $grouponOrderInfo['left_num'] - 1;
            $status = ($leftNum == 0) ? 2 : 1;
            $grouponOrder->where('id', $detailInfo['groupon_order_id'])->update([
                'left_num' => $leftNum,
                'status' => $status,
                'update_time' => now()
            ]);

            if ($leftNum == 0) {
                // 查同团中的人，一起维护状态
                $grouponOrderId = $grouponOrderDetail->where('order_id', $orderInfo['id'])->value('groupon_order_id');
                $orderIds = $grouponOrderDetail->where('groupon_order_id', $grouponOrderId)->column('order_id');

                (new Order())->whereIn('id', array_values($orderIds))->update([
                    'groupon_status' => 2, // 2成团 1拼团中
                    'update_time' => now()
                ]);

                (new GrouponActivity())->where('id', $grouponOrderInfo['groupon_id'])->inc('sales')->update();
            }

        } catch (\Exception $e) {
            return dataReturn(-10, $e->getMessage());
        }

        return dataReturn(0);
    }
}