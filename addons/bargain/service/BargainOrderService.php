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
namespace addons\bargain\service;

use addons\bargain\model\BargainActivity;
use addons\bargain\model\BargainActivityGoods;
use addons\bargain\model\BargainOrder;
use app\model\goods\Goods;
use app\model\goods\GoodsRuleExtend;
use app\model\order\Order;
use app\model\order\OrderAddress;
use app\model\order\OrderDetail;
use app\model\order\OrderOverdue;
use app\model\order\OrderPayLog;
use app\model\order\OrderStatusChange;
use app\model\user\User;
use app\model\user\UserAddress;
use app\traits\OrderTrait;
use strategy\pay\PayProvider;
use think\facade\Db;
use think\facade\Log;
use utils\SparkTools;

class BargainOrderService
{
    use OrderTrait;

    /**
     * 获取订单信息
     * @param array $param
     * @param int $type
     * @return array
     */
    public function getOrderInfo(array $param, int $type = 1) : array
    {
        if ($type == 1) {
            $userInfo = getUserInfo();
        } else {
            $userInfo = getUserInfoInPlugin();
        }

        $info = (new BargainOrder())->findOne([
            'user_id' => $userInfo['id'],
            'id' => $param['order_id'],
            'status' => 2 // 可以购买
        ])['data'];
        if (empty($info)) {
            return dataReturn(-3, '尚未达到购买要求');
        }

        $bargainGoodsInfo = (new BargainActivityGoods())->findOne(['activity_id' => $info['bargain_id']], 'goods_id,sku')['data'];
        $goodsBaseInfo = (new Goods())->findOne(['id' => $bargainGoodsInfo['goods_id']], 'name,slider_image')['data'];
        $goodsInfo['name'] = $goodsBaseInfo['name'];
        $goodsInfo['image'] = json_decode($goodsBaseInfo['slider_image'], true)[0];

        $userInfo = (new User())->findOne(['id' => $userInfo['id']])['data'];
        $balance = $userInfo['balance'];

        $payWayConf = SparkTools::getPayWay();
        if (!empty($bargainGoodsInfo['sku'])) {
            $goodsInfo['sku'] = str_replace('※', ' ', $bargainGoodsInfo['sku']);
        }

        return dataReturn(0, 'success', [
            'goodsInfo' => $goodsInfo,
            'userInfo' => [
                'balance' => $balance
            ],
            'payWayMap' => $payWayConf['payWayMap'],
            'pay_way' => $payWayConf['payWay'],
            'trail' => [
                'pay_price' => round($info['leave_cut_amount'], 2),
                'order_price' => round($info['leave_cut_amount'], 2)
            ]
        ]);
    }

    /**
     * 创建订单
     * @param array $param
     * @param int $type
     * @return array
     */
    public function createOrder(array $param, int $type = 1) : array
    {
        Db::startTrans();
        try {
            // 设置平台
            $param['platform'] = isset(request()->header()['x-csrf-token']) ? request()->header()['x-csrf-token'] : '';

            if ($type == 1) {
                $userInfo = getUserInfo();
            } else {
                $userInfo = getUserInfoInPlugin();
            }

            $bargainOrder = new BargainOrder();
            $bargainOrderInfo = $bargainOrder->where('id', $param['order_id'])->where('user_id', $userInfo['id'])->where('status', 2)->find();
            if (empty($bargainOrderInfo)) {
                throw new \Exception('砍价订单有误');
            }
            $bargainOrderInfo = $bargainOrderInfo->toArray();

            $userId = $userInfo['id'];
            $bargainGoodsInfo = (new BargainActivityGoods())->findOne(['activity_id' => $bargainOrderInfo['bargain_id']], 'seller_id,goods_id,sku')['data'];
            $goodsInfo = (new Goods())->findOne(['id' => $bargainGoodsInfo['goods_id']])['data'];
            $goodsInfo['sku'] = $bargainGoodsInfo['sku'];

            // 写入订单
            $sellerId = $bargainGoodsInfo['seller_id'];
            $param['goods_name'] = $goodsInfo['name'];
            $param['seller_id'] = $sellerId;
            $orderParam = $this->writeOrderData($param, $userInfo, $goodsInfo, $bargainOrderInfo);
            if ($orderParam['code'] != 0) {
                throw new \Exception($orderParam['msg']);
            }
            $orderParam = $orderParam['data'];

            // 无需实际支付的
            if ($orderParam['payPrice'] <= 0) {
                // 删除快检表的数据，防止过多的扫描
                $overdueModel = new OrderOverdue();
                $overdueModel->delById($orderParam['orderId'], 'order_id');

                $res = $this->completeOrder([
                    'seller_ids' => [$sellerId], // 所属商户的
                    'id' => 0, // 原始订单id
                    'orderIds' => [$orderParam['orderId']],
                    'pay_order_no' => $orderParam['payOrderNo'],
                    'user_id' => $userId,
                    'order_price' => 0,
                    'pay_price' => 0,
                    'type' => 4 // 砍价
                ]);

                // 增加销量
                (new BargainActivity())->where('id', $bargainOrderInfo['bargain_id'])->inc('sales')->update();

                // 维护砍价状态
                $bargainOrder->where('id', $param['order_id'])->update([
                    'status' => 3, // 已购买
                    'update_time' => now()
                ]);

                Db::commit();
                return $res;
            }

            $config = getConfByType('base');
            // 发起支付
            $payProvider = new PayProvider($param['pay_way']);
            $payParam = [
                'out_trade_no' => $orderParam['payOrderNo'],
                'total_amount' => $orderParam['payPrice'],
                'subject' => '购买' . $goodsInfo['name'],
                'user_id' => $userId,
                'return_url' => $config['h5_domain'] . '/pages/order/order'
            ];

            $platform = $param['platform'] ?? '';
            $res = $payProvider->payByPlatform($platform, $param['pay_way'], $payParam);

            Db::commit();
        } catch (\Exception $e) {
            Db::rollback();
            Log::error('创建砍价订单失败 : ' . formatError($e));
            return dataReturn(-10, $e->getMessage());
        }

        return dataReturn(0, $orderParam['orderNo'], $res);
    }

    /**
     * 写入订单信息
     * @param array $param
     * @param array $userInfo
     * @param Goods $goodsInfo
     * @param array $orderInfo
     * @return array
     */
    protected function writeOrderData(array $param, array $userInfo, Goods $goodsInfo, array $orderInfo) : array
    {
        $payOrderNo = makeOrderNo('P');
        $orderNo = makeOrderNo('D');
        $payType = config('pay.pay_type');
        $payPrice = $orderInfo['leave_cut_amount'];
        $userId = $userInfo['id'];

        // 1、创建订单
        $order = [
            'seller_id' => $param['seller_id'],
            'pid' => 0,
            'type' => 4, // 拼团订单
            'order_no' => $orderNo,
            'pay_order_no' => $payOrderNo,
            'user_id' => $userInfo['id'],
            'total_num' => 1,
            'postage' => 0,
            'order_price' => $payPrice,
            'pay_way' => $payType[$param['pay_way']],
            'pay_price' => $payPrice,
            'pay_postage' => 0,
            'vip_discount' => 0,
            'coupon_amount' => 0,
            'pay_status' => 1,
            'status' => 2, // 已确认/待支付
            'source' => $param['platform'],
            'remark' => $param['remark'],
            'groupon_status' => 1, // 拼团状态 1:进行中
            'create_time' => now()
        ];

        $orderModel = new Order();
        $orderId = $orderModel->insertGetId($order);

        // 2、记录订单快检表
        $overduePayType = config('pay.overdue_pay_type');
        if (isset($overduePayType[$param['pay_way']])) {
            $this->writeOverdueData($orderId, 4);
        }

        // 3、记录支付记录
        $payLog = [
            'order_id' => $orderId,
            'seller_id' => $param['seller_id'],
            'pay_way' => $payType[$param['pay_way']],
            'pay_order_no' => $payOrderNo,
            'status' => 1,
            'create_time' => now()
        ];

        $orderPayLogModel = new OrderPayLog();
        $orderPayLogModel->insert($payLog);

        // 4、处理用户的货地址表
        $userAddressModel = new UserAddress();
        $addressInfo = $userAddressModel->where('id', $param['address_id'])->where('user_id', $userId)->find();
        if (empty($addressInfo)) {
            return dataReturn(-3, "请输入正确的地址");
        }

        $address = [
            'order_id' => $orderId,
            'seller_id' => $param['seller_id'],
            'user_id' => $userId,
            'address_id' => $param['address_id'],
            'user_name' => $addressInfo['real_name'],
            'phone' => $addressInfo['phone'],
            'province' => $addressInfo['province'],
            'city' => $addressInfo['city'],
            'county' => $addressInfo['county'],
            'detail' => $addressInfo['detail'],
            'post_code' => $addressInfo['post_code'],
            'longitude' => $addressInfo['longitude'],
            'latitude' => $addressInfo['latitude'],
            'create_time' => now()
        ];

        $orderAddressModel = new OrderAddress();
        $orderAddressModel->insert($address);

        $goodsRuleInfo = (new GoodsRuleExtend())->field('id')
            ->where('goods_id', $goodsInfo['id'])->where('sku', $goodsInfo['sku'])->find();
        // 5、写入订单商品详情
        $orderDetail[] = [
            'order_id' => $orderId,
            'seller_id' => $param['seller_id'],
            'goods_id' => $goodsInfo['id'], // 截取
            'goods_name' => $goodsInfo['name'],
            'price' => $payPrice,
            'logo' => json_decode($goodsInfo['slider_image'], true)[0],
            'rule_id' => empty($goodsRuleInfo) ? 0 : $goodsRuleInfo['id'],
            'rule' => $goodsInfo['sku'], // 规格
            'cart_num' => 1,
            'coupon_amount' => 0,
            'vip_discount' => 0
        ];

        $orderDetailModel = new OrderDetail();
        $orderDetailModel->insertAll($orderDetail);

        // 6、维护状态变更日志
        $orderStatusModel = new OrderStatusChange();
        $orderStatusModel->insert([
            'order_id' => $orderId,
            'seller_id' => $param['seller_id'],
            'original_status' => 1,
            'new_status' => 2,
            'msg' => '订单创建',
            'create_time' => now()
        ]);

        // 7、建立关联关系
        (new BargainOrder())->where('id', $orderInfo['id'])->update([
            'order_id' => $orderId
        ]);

        return dataReturn(0, '创建订单成功', compact('orderNo', 'payOrderNo', 'orderId', 'payPrice'));
    }
}