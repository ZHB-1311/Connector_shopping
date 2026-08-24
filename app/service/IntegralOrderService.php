<?php


namespace app\service;

use app\model\marketing\IntegralOrder;
use app\model\marketing\IntegralActivity;
use app\model\user\UserAddress;
use think\db\exception\DbException;
use think\facade\Db;
use think\Model;

class IntegralOrderService
{
    /**
     * 获取用户的订单列表
     * @param array $param
     * @param int $userId
     * @return array
     * @throws DbException
     */
    public function getUserOrderList(array $param, int $userId): array
    {


        $limit = $param['limit'];
        $status = $param['status'];
        $keywords = $param['keywords'];

        $where[] = ['order.id', '>=', 0];
        // 小程序端 status = 0 表示待评价
        if ($status == 0) {
            $where[] = ['order.status', '=', 6];
            $where[] = ['order.user_comments', '=', 1];
        } else if ($status > 0) {
            $where[] = ['order.status', 'in', $status];
        }

        if (!empty($keywords)) {
            $where[] = ['order.order_no', '=', $keywords];
        }


        $goodsIdList = [];
        $orderModel = new IntegralOrder();
        $iamodel = new IntegralActivity();
        $orderList = $orderModel->field('order.*,ia.name,ia.image')->alias('order')
            ->join([$iamodel->getTable()=>'ia'],'order.activity_id = ia.id')
            ->where('order.user_id', $userId)
            ->where($where)
            ->order('order.id desc')->paginate(20) ;
       return dataReturn(0, 'success', $orderList);
    }


    /**
     * 查询订单详情
     * @param int $id
     * @param int $userId
     * @return array
     * @throws DbException
     * @throws DataNotFoundException
     * @throws ModelNotFoundException
     */
    public function getOrderDetail(int $id, int $userId): array
    {
        $orderStatus = config('order.order_status');
        $payWay = config('order.pay_way');
        $orderModel = new IntegralOrder();
        $iamodel = new IntegralActivity();
        $add = new UserAddress();

        // 订单信息
        $orderInfo = $orderModel->alias('order')
                ->join([$iamodel->getTable()=>'ia'],'order.activity_id = ia.id')
                ->join([$add->getTable()=>'add'],'order.address_id = add.id')
                ->where('order.id', $id)
                ->where('order.user_id', $userId)
                ->find();




        if (empty($orderInfo)) {
            return dataReturn(-11, '订单信息错误');
        }



        return dataReturn(0, 'success', [
            'order' => $orderInfo,

        ]);
    }

    /**
     * 处理订单收货
     * @param int $orderId
     * @param int $userId
     * @param string $userName
     * @return array
     */
    public function doReceived(int $orderId, int $userId, string $userName): array
    {
        $orderModel = new IntegralOrder();
        $orderInfo = $orderModel->findOne([
            'id' => $orderId,
            'user_id' => $userId
        ])['data'];

        if (empty($orderInfo)) {
            return dataReturn(-1, '订单信息异常');
        }

        if ($orderInfo['status'] != 4) {
            return dataReturn(-2, '该订单尚未发货');
        }

        // 查询是否开启会员等级
        $experience = 0;
        // 触发确认收货后事件
        $res = $orderModel->updateById([
            'status' => 6,

            'received_time' => now(),
            'update_time' => now()
        ], $orderId);
        if ($res['code'] != 0) {
            return $res;
        }
        return dataReturn(0, '已发货成功');



    }

}