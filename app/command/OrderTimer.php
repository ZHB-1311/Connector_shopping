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
namespace app\command;

use addons\groupon\model\GrouponOrder;
use addons\groupon\model\GrouponOrderDetail;
use addons\integral\model\IntegralOrder;
use app\model\BaseModel;
use app\model\order\Order;
use app\model\order\OrderOverdue;
use app\model\user\UserBalanceRecharge;
use think\console\Command;
use think\console\Input;
use think\console\Output;

class OrderTimer extends Command
{
    protected function configure()
    {
        $this->setName('orderTimer')
            ->setDescription('SparkShop商城各种订单超时定时器');
    }

    protected function execute(Input $input, Output $output)
    {
        $overTimeOrderModel = new OrderOverdue();
        $overTimeOrderList = $overTimeOrderModel->field('order_id,type')->where([
            ['overdue_time', '<', now()]
        ])->select();
        // 日志标记
        echo $overTimeOrderModel->getLastSql() . PHP_EOL;

        if (!empty($overTimeOrderList)) {

            $orderModel = new Order();
            $balanceRechargeModel = new UserBalanceRecharge();
            $integralOrderModel = new IntegralOrder();
            $grouponOrderModel = new GrouponOrder();
            $grouponOrderDetailModel = new GrouponOrderDetail();

            foreach ($overTimeOrderList as $vo) {

                // 移除快检表的数据
                $overTimeOrderModel->delByWhere(['order_id' => $vo['order_id'], 'type' => $vo['type']]);
                switch ($vo['type']) {
                    case 1:
                        $this->dealOrder($vo, $orderModel);
                        break;
                    case 2:
                        $this->dealGroupBuyOrder($vo, $grouponOrderModel, $grouponOrderDetailModel, $orderModel);
                        break;
                    case 3:
                        $this->dealSeckillOrder($vo, $orderModel);
                        break;
                    case 4:
                        $this->dealBargaining($vo);
                        break;
                    case 5:
                        $this->dealBalanceOrder($vo, $balanceRechargeModel);
                        break;
                    case 6:
                        $this->dealIntegralOrder($vo, $integralOrderModel);
                        break;
                }
            }
        }
    }

    /**
     * 处理普通订单
     * @param $orderInfo
     * @param Order $orderModel
     * @return array
     */
    protected function dealOrder($orderInfo, Order $orderModel) : array
    {
        return $orderModel->updateByWhere([
            'status' => 8, // 已关闭
            'close_time' => now()
        ], [
            ['original_id', '=', $orderInfo['order_id']],
            ['status', 'in', [1, 2]],
        ]);
    }

    /**
     * 处理团购订单
     * @param $orderInfo
     * @param GrouponOrder $grouponOrderModel
     * @param GrouponOrderDetail $grouponOrderDetailModel
     * @param Order $orderModel
     * @return array
     */
    protected function dealGroupBuyOrder($orderInfo, GrouponOrder $grouponOrderModel, GrouponOrderDetail $grouponOrderDetailModel, Order $orderModel) : array
    {
        $grouponOrderDetailInfo = $grouponOrderDetailModel->findOne([
            'order_id' => $orderInfo['order_id']
        ])['data'];

        $grouponOrderDetailModel->updateById([
            'status' => 4,
            'update_time' => now()
        ], $grouponOrderDetailInfo['id']);
        $orderModel->where('id', $orderInfo['order_id'])->update([
            'status' => 7, // 已取消
            'pay_status' => 3, // 已退款
            'groupon_status' => 3, // 拼团已取消
            'update_time' => now()
        ]);

        // 是否需要关闭整个的拼团
        $hasOther = $grouponOrderDetailModel->where('groupon_order_id', $grouponOrderDetailInfo['groupon_order_id'])
            ->where('status', 2)
            ->count('id');
        if (empty($hasOther)) {
            $grouponOrderModel->updateByWhere([
                'status' => 4, // 超时关闭
                'update_time' => now()
            ], ['id' => $grouponOrderDetailInfo['groupon_order_id']]);
        }

        return dataReturn(0);
    }

    /**
     * 处理秒杀订单
     * @param $orderInfo
     * @param Order $orderModel
     * @return array
     */
    protected function dealSeckillOrder($orderInfo, Order $orderModel) : array
    {
        return $orderModel->updateById([
            'status' => 8, // 已关闭
            'close_time' => now()
        ], $orderInfo['order_id']);
    }

    /**
     * 处理砍价订单 TODO 待更新
     * @param $orderInfo
     * @return array
     */
    protected function dealBargaining($orderInfo) : array
    {
        return dataReturn(0);
    }

    /**
     * 处理余额充值订单
     * @param $orderInfo
     * @param UserBalanceRecharge $balanceRechargeModel
     * @return array
     */
    protected function dealBalanceOrder($orderInfo, UserBalanceRecharge $balanceRechargeModel) : array
    {
        return $balanceRechargeModel->updateById([
            'status' => 4
        ], $orderInfo['order_id']);
    }

    /**
     * 维护积分订单
     * @param $orderInfo
     * @param IntegralOrder $integralOrderModel
     * @return array
     */
    protected function dealIntegralOrder($orderInfo, IntegralOrder $integralOrderModel) : array
    {
        return $integralOrderModel->updateById([
            'status' => 8, // 已关闭
            'close_time' => now()
        ], $orderInfo['order_id']);
    }
}