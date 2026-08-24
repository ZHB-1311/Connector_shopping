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

use addons\groupon\model\GrouponActivity;
use addons\groupon\model\GrouponOrder;
use addons\groupon\model\GrouponOrderDetail;
use app\model\order\Order;
use strategy\pay\PayProvider;
use think\console\Command;
use think\console\Input;
use think\console\input\Argument;
use think\console\Output;
use think\facade\Db;
use think\facade\Log;

class GrouponOverTime extends Command
{
    protected $orderModel;
    protected $grouponActivityModel;
    protected $grouponOrderModel;
    protected $grouponOrderDetailModel;

    protected function configure()
    {
        $this->setName('拼团超时检测')->addArgument('option', Argument::OPTIONAL, "your option");
    }

    protected function execute(Input $input, Output $output)
    {
        // 未安装不检测
        if (!hasInstalled('groupon')) {
            return dataReturn(0);
        }

        Db::startTrans();
        try {

            // 暂不做分页处理，慢了以后再优化
            $this->grouponOrderModel = new GrouponOrder();
            $this->grouponOrderDetailModel = new GrouponOrderDetail();
            $this->grouponActivityModel = new GrouponActivity();
            $this->orderModel = new Order();
            $list = $this->grouponOrderModel->where('status', 1)->where('close_time', '<', now())->select()->toArray();

            $grouponIds = array_column($list, 'groupon_id');
            // 查询每个活动的配置
            $activityList = $this->grouponActivityModel->field('id,virtually_complete')->whereIn('id', array_unique($grouponIds))->select()->toArray();
            $grouponId2Complete = array_column($activityList, 'virtually_complete', 'id');

            // 开始处理每个超时订单
            foreach ($list as $vo) {
                // 虚拟成团
                if ($grouponId2Complete[$vo['groupon_id']] == 1) {
                    $this->completeOrder($vo['groupon_id'], $vo['id']);
                } else {
                    $this->closeOrder($vo['id']); // 超时关闭
                }
            }

            Db::commit();
        } catch (\Exception $e) {
            Db::rollback();
            Log::error('拼团超时检测错误' . $e->getFile() . '|' . $e->getLine() . '|' . $e->getMessage());
            return dataReturn(-1, $e->getMessage());
        }

        return dataReturn(0);
    }

    /**
     * 完成拼团
     * @param $grouponId
     * @param $grouponOrderId
     * @return void
     */
    protected function completeOrder($grouponId, $grouponOrderId)
    {
        $this->grouponActivityModel->where('id', $grouponId)->inc('sales')->update();
        $this->grouponOrderModel->where('id', $grouponOrderId)->update([
            'status' => 2, // 2成团 1拼团中
            'update_time' => now()
        ]);

        $orderDetailList = $this->grouponOrderDetailModel->where('groupon_order_id', $grouponOrderId)->select();
        $orderIds = [];
        foreach ($orderDetailList as $vo) {
            $orderIds[] = $vo['order_id'];
        }

        $this->orderModel->whereIn('id', $orderIds)->update([
            'groupon_status' => 2, // 2成团 1拼团中
            'update_time' => now()
        ]);
    }

    /**
     * 关闭订单
     * @param $grouponOrderId
     * @return void
     */
    protected function closeOrder($grouponOrderId)
    {
        $orderDetailList = $this->grouponOrderDetailModel->where('groupon_order_id', $grouponOrderId)->select();
        $orderIds = [];
        foreach ($orderDetailList as $vo) {
            $orderIds[] = $vo['order_id'];
        }

        $orderList = $this->orderModel->whereIn('id', $orderIds)->select();
        $payId2Way = config('pay.pay_id_type');
        // 关闭订单并退款
        foreach ($orderList as $vo) {

            $this->orderModel->where('id', $vo['id'])->update([
                'status' => 7, // 已取消
                'pay_status' => 3, // 已退款
                'groupon_status' => 4, // 超时关闭
                'update_time' => now()
            ]);

            $provider = new PayProvider($payId2Way[$vo['pay_way']]);
            $provider->getStrategy()->refund([
                'order_no' => $vo['pay_order_no'],
                'refund_order_no' => makeOrderNo('R'), // 生成退款单号
                'pay_price' => $vo['pay_price'],
                'refund_price' => $vo['pay_price'],
                'user_id' => $vo['user_id']
            ]);
        }

        // 维护订单状态
        $this->grouponOrderDetailModel->where('groupon_order_id', $grouponOrderId)
            ->where('status', 2)->update([
                'status' => 4, // 超时关闭
                'update_time' => now()
            ]);

        $this->grouponOrderModel->where('id', $grouponOrderId)->update([
            'status' => 4, // 超时关闭
            'update_time' => now()
        ]);
    }
}