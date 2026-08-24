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
namespace addons\groupon\service;

use addons\groupon\model\GrouponActivity;
use addons\groupon\model\GrouponActivityGoods;
use addons\groupon\model\GrouponOrder;
use addons\groupon\model\GrouponOrderDetail;
use app\model\goods\Goods;
use app\model\goods\GoodsAttr;
use app\model\goods\GoodsContent;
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
use utils\SparkTools;

class OrderService
{
    use OrderTrait;

    /**
     * 获取团购列表
     * @param array $param
     * @return array
     */
    public function grouponList(array $param) : array
    {
        // 设置过期
        $grouponActivityModel = new GrouponActivity();
        $grouponActivityModel->where('end_time', '<', now())->where('status', 1)->update([
            'status' => 3, // 结束
            'is_show' => 2, // 下架
            'update_time' => now()
        ]);

        return $grouponActivityModel->getPageList($param['limit'], [
            'status' => 2, // 进行中
            'is_show' => 1, // 上架
            'check_status' => 2, // 审核通过
        ], 'id,name,image,price,groupon_price,join_num,sales');
    }

    /**
     * 获取团购商品详情
     * @param int $grouponId
     * @return array
     */
    public function goodsDetail(int $grouponId) : array
    {
        try {

            // 拼团信息
            $grouponActivityInfo = (new GrouponActivity())
                ->field('id,goods_id,name,image,price,groupon_price,join_num,sales,total_buy_limit,groupon_goods_rule')
                ->where(['id' => $grouponId])->find();
            $goodsId = $grouponActivityInfo['goods_id'];
            // 商品属性
            $goodsAttrModel = new GoodsAttr();
            $goodsAttr = $goodsAttrModel->getAllList([
                'goods_id' => $goodsId
            ], 'name,value', 'id asc')['data'];
            // 商品详情
            $goodsContentModel = new GoodsContent();
            $goodsContent = $goodsContentModel->findOne([
                'goods_id' => $goodsId
            ])['data'];
            // 商品详情
            $goodsModel = new Goods();
            $goodsDetail = $goodsModel->findOne([
                'id' => $goodsId,
                'is_show' => 1,
                'is_del' => 2
            ], 'name,spec,price,sales,slider_image,stock,unit,views,original_price')['data'];
            $goodsDetail['slider_image'] = json_decode($goodsDetail['slider_image'], true);
            // 商品规格
            $goodsRule['rule'] = json_decode($grouponActivityInfo['groupon_goods_rule'], true);
            // 规格的具体数据
            $goodsRuleMap = (new GrouponActivityGoods())->where('activity_id', $grouponId)->order('id asc')->select();
            // 积分详情
            unset($grouponActivityInfo['groupon_goods_rule']);

            // 待成团订单
            $grouponOrderModel = new GrouponOrder();
            $grouponOrderList = $grouponOrderModel->where('status', 1)->where('groupon_id', $grouponId)
                ->where('close_time', '>', now())->select();
            if (!empty($grouponOrderList)) {
                $grouponOrderList = changeArray($grouponOrderList->toArray());
            }

        } catch (\Exception $e) {
            return dataReturn(-3, $e->getMessage());
        }

        return dataReturn(0, 'success', compact('goodsDetail', 'goodsAttr', 'goodsContent', 'goodsRule', 'goodsRuleMap',
            'grouponActivityInfo', 'grouponOrderList'));
    }

    /**
     * 获取订单信息
     * @param array $param
     * @param int $type
     * @return array
     */
    public function getOrderInfo(array $param, int $type = 1) : array
    {
        $orderData = json_decode($param['order_data'], true)[0];
        $goodsInfo = (new GrouponActivityGoods())->findOne([
            'activity_id' => $orderData['groupon_id'],
            'goods_id' => $orderData['goods_id'],
            'sku' => $orderData['rule']
        ])['data'];

        $goodsName = (new Goods())->findOne(['id' => $orderData['goods_id']], 'name')['data']->name;
        $goodsInfo['name'] = $goodsName;

        if ($type == 1) {
            $userInfo = getUserInfo();
        } else {
            $userInfo = getUserInfoInPlugin();
        }

        $userInfo = (new User())->findOne(['id' => $userInfo['id']])['data'];
        $balance = $userInfo['balance'];

        $payWayConf = SparkTools::getPayWay();
        if (!empty($goodsInfo['sku'])) {
            $goodsInfo['sku'] = str_replace('※', ' ', $goodsInfo['sku']);
        }

        return dataReturn(0, 'success', [
            'goodsInfo' => $goodsInfo,
            'userInfo' => [
                'balance' => $balance
            ],
            'payWayMap' => $payWayConf['payWayMap'],
            'pay_way' => $payWayConf['payWay'],
            'trail' => [
                'pay_price' => round($goodsInfo['groupon_price'] * $orderData['num'], 2),
                'order_price' => round($goodsInfo['groupon_price'] * $orderData['num'], 2)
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

            $grouponOrder = new GrouponOrder();
            $hasGroupon = [];
            // 检测拼团订单
            if (!empty($param['join_groupon_id'])) {
                $hasGroupon = $grouponOrder->field('id,left_num')->where('id', $param['join_groupon_id'])->find();
                if (empty($hasGroupon)) {
                    throw new \Exception('拼单信息有误');
                }
            }

            $orderInfo = $param['goods']['0'];
            if ($type == 1) {
                $userInfo = getUserInfo();
            } else {
                $userInfo = getUserInfoInPlugin();
            }
            $userId = $userInfo['id'];

            $goodsInfo = (new GrouponActivityGoods())->where([
                'activity_id' => $orderInfo['groupon_id'],
                'goods_id' => $orderInfo['goods_id'],
                'sku' => $orderInfo['rule']
            ])->find();

            // 购买数量限制
            $grouponActivityModel = new GrouponActivity();
            $grouponActivityInfo = $grouponActivityModel
                ->where([
                    'id' => $orderInfo['groupon_id'],
                    'status' => 2, // 进行中
                    'is_show' => 1, // 上架
                    'check_status' => 2, // 审核通过
                ])->find();
            if (empty($grouponActivityInfo)) {
                throw new \Exception('拼团活动错误');
            }

            if ($orderInfo['num'] > $grouponActivityInfo['once_buy_limit']) {
                throw new \Exception('一次最多购买' . $grouponActivityInfo['once_buy_limit'] . '件');
            }

            // 累计够买限制
            $orderModel = new Order();
            $totalNum = $orderModel->alias('o')->join([OrderDetail::getTable() => 'd'], 'o.id=d.order_id')
                ->field('sum(d.cart_num) as totalNum')
                ->where('d.goods_id', $orderInfo['goods_id'])
                ->where('o.user_id',$userId)->where('o.type', 2)->where('o.pay_status', 2)->find()->totalNum;
            if ($totalNum >= $grouponActivityInfo['total_buy_limit']) {
                throw new \Exception('您不可以购买该商品，最多可购买' . $grouponActivityInfo['total_buy_limit'] . '件');
            }

            // 写入订单
            $sellerId = $grouponActivityInfo['seller_id'];
            $param['goods_name'] = $grouponActivityInfo['name'];
            $param['seller_id'] = $sellerId;
            $orderParam = $this->writeOrderData($param, $userInfo, $goodsInfo, $orderInfo);
            if ($orderParam['code'] != 0) {
                throw new \Exception($orderParam['msg']);
            }
            $orderParam = $orderParam['data'];

            // 创建拼团订单
            if (empty($param['join_groupon_id'])) {
                $param['join_groupon_id'] = $grouponOrder->insertGetId([
                    'seller_id' => $sellerId,
                    'leader_id' => $userInfo['id'],
                    'leader_avatar' => $userInfo['avatar'],
                    'leader_name' => $userInfo['name'],
                    'groupon_id' => $orderInfo['groupon_id'],
                    'total_num' => $grouponActivityInfo['join_num'],
                    'left_num' => $grouponActivityInfo['join_num'],
                    'close_time' => date('Y-m-d H:i:s', time() + $grouponActivityInfo['valid_hour'] * 3600),
                    'status' => 0, // 待确认
                    'create_time' => now()
                ]);
            }

            $grouponOrderDetail = new GrouponOrderDetail();
            $grouponOrderDetail->insert([
                'seller_id' => $sellerId,
                'groupon_order_id' => $param['join_groupon_id'],
                'user_id' => $userId,
                'avatar' => $userInfo['avatar'],
                'order_id' => $orderParam['orderId'],
                'status' => 0, // 待支付
                'create_time' => now()
            ]);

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
                    'type' => 2 // 拼团
                ]);

                if (empty($hasGroupon)) {
                    $leftNum = $grouponActivityInfo['join_num'] - 1;
                } else {
                    $leftNum = $hasGroupon['left_num'] - 1;
                }

                $grouponOrder->where('id', $param['join_groupon_id'])->update([
                    'left_num' => $leftNum,
                    'status' => ($leftNum == 0) ? 2 : 1, // 2成团 1拼团中
                    'update_time' => now()
                ]);

                $grouponOrderDetail->where('order_id', $orderParam['orderId'])->update([
                    'status' => 2, // 已支付
                    'update_time' => now()
                ]);

                if ($leftNum == 0) {
                    // 查同团中的人，一起维护状态
                    $grouponOrderId = $grouponOrderDetail->where('order_id', $orderParam['orderId'])->value('groupon_order_id');
                    $orderIds = $grouponOrderDetail->where('groupon_order_id', $grouponOrderId)->column('order_id');

                    $orderModel->whereIn('id', $orderIds)->update([
                        'groupon_status' => 2, // 2成团 1拼团中
                        'update_time' => now()
                    ]);

                    $grouponActivityModel->where('id', $orderInfo['groupon_id'])->inc('sales')->update();
                }

                Db::commit();
                return $res;
            }

            $config = getConfByType('base');
            // 发起支付
            $payProvider = new PayProvider($param['pay_way']);
            $payParam = [
                'out_trade_no' => $orderParam['payOrderNo'],
                'total_amount' => $orderParam['payPrice'],
                'subject' => '购买' . $grouponActivityInfo['name'],
                'user_id' => $userId,
                'return_url' => $config['h5_domain'] . '/pages/order/order'
            ];

            $platform = $param['platform'] ?? '';
            $res = $payProvider->payByPlatform($platform, $param['pay_way'], $payParam);
            if ($res['code'] != 0) {
                throw new \Exception($res['msg']);
            }

            Db::commit();
        } catch (\Exception $e) {
            Db::rollback();
            return dataReturn(-10, $e->getMessage());
        }

        return dataReturn(0, $orderParam['orderNo'], $res);
    }

    /**
     * 获取拼团详情
     * @param int $grouponOrderId
     * @param int $type
     * @return array
     */
    public function getGrouponDetail(int $grouponOrderId, int $type = 1) : array
    {
        if ($type == 1) {
            $userInfo = getUserInfo();
        } else {
            $userInfo = getUserInfoInPlugin();
        }

        // 未登录
        if (empty($userInfo)) {
            $userInfo['id'] = 0;
        }

        $grouponOrderModel = new GrouponOrder();
        $grouponOrderInfo = $grouponOrderModel->findOne([
            'id' => $grouponOrderId,
            'status' => 1
        ], 'left_num,leader_id,leader_avatar,total_num,close_time,groupon_id')['data'];

        if (empty($grouponOrderInfo)) {
            return dataReturn(-2, '拼团信息错误');
        }

        // 活动超时
        if ($grouponOrderInfo['close_time'] < now()) {
            (new GrouponService())->overdue($grouponOrderId);
            return dataReturn(-3, '该拼团活动超时');
        }

        // 参与详情
        $grouponOrderDetail = (new GrouponOrderDetail())->getAllList([
            'groupon_order_id' => $grouponOrderId,
            'status' => 2
        ], 'user_id,avatar')['data'];
        $hasJoin = false;
        $hashJoinUser = [];
        foreach ($grouponOrderDetail as $key => $vo) {
            if ($vo['user_id'] == $userInfo['id']) {
                $hasJoin = true;
            }

            if ($vo['user_id'] == $grouponOrderInfo['leader_id']) {
                unset($grouponOrderDetail[$key]);
                continue;
            }

            $hashJoinUser[] = $vo['avatar'];
        }

        for ($i = 0; $i < $grouponOrderInfo['total_num']; $i++) {
            $joinList[] = [
                'avatar' => ''
            ];
        }

        $joinList[0] = [
            'avatar' => $grouponOrderInfo['leader_avatar']
        ];

        foreach ($joinList as $key => $vo) {
            if ($key == 0) {
                continue;
            }

            if (isset($hashJoinUser[$key - 1])) {
                $joinList[$key]['avatar'] = $hashJoinUser[$key - 1];
            }
        }

        // 商品信息
        $goodsInfo = (new GrouponActivity())->findOne([
            'id' => $grouponOrderInfo['groupon_id']
        ], 'id,name,image,groupon_price,join_num,price')['data'];

        return dataReturn(0, 'success', compact('grouponOrderInfo', 'hasJoin', 'joinList', 'goodsInfo'));
    }

    /**
     * 取消拼团订单
     * @param int $grouponOrderId
     * @return array
     */
    public function cancelOrder(int $grouponOrderId, int $type = 1) : array
    {
        if ($type == 1) {
            $userInfo = getUserInfo();
        } else {
            $userInfo = getUserInfoInPlugin();
        }

        $grouponOrderDetailModel = new GrouponOrderDetail();
        $grouponOrderModel = new GrouponOrder();
        $orderModel = new Order();

        Db::startTrans();
        try {

            $detailInfo = $grouponOrderDetailModel->where('groupon_order_id', $grouponOrderId)->where('status', 2)
                ->where('user_id', $userInfo['id'])->find();
            if (empty($detailInfo)) {
                throw new \Exception('取消的订单不存在');
            }

            $totalOrder = $grouponOrderDetailModel->where('groupon_order_id', $grouponOrderId)->where('status', 2)->count('id');
            // 维护订单状态
            $grouponOrderDetailModel->where('id', $detailInfo['id'])->update([
                'status' => 3,
                'update_time' => now()
            ]);
            $orderModel->where('id', $detailInfo['order_id'])->update([
                'status' => 7, // 已取消
                'pay_status' => 3, // 已退款
                'groupon_status' => 3, // 拼团已取消
                'update_time' => now()
            ]);

            // 仅有一个人,关闭整个拼团
            if ($totalOrder == 1) {
                $grouponOrderModel->where('id', $detailInfo['groupon_order_id'])->update([
                    'status' => 3,
                    'update_time' => now()
                ]);
            } else {
                // 是不是团长,如果是，更换团长
                $grouponOrderInfo = $grouponOrderModel->where('id', $detailInfo['groupon_order_id'])->find();
                if ($grouponOrderInfo['leader_id'] == $userInfo['id']) {
                    // 选取最早的下单的一个用户当团长
                    $detailUser = $grouponOrderDetailModel->field('user_id')->where('groupon_order_id', $grouponOrderId)
                        ->where('status', 2)->order('id asc')->find();

                    $userInfo = (new User())->where('id', $detailUser['user_id'])->find();
                    $grouponOrderModel->where('id', $detailInfo['groupon_order_id'])->update([
                        'leader_id' => $userInfo['id'],
                        'leader_avatar' => $userInfo['avatar'],
                        'leader_name' => $userInfo['nickname'],
                        'left_num' => $grouponOrderInfo['left_num'] + 1, // 减少数量
                        'update_time' => now()
                    ]);
                }
            }

            // 原路退回金额
            $orderInfo = $orderModel->where('id', $detailInfo['order_id'])->find();
            $payId2Way = config('pay.pay_id_type');
            $provider = new PayProvider($payId2Way[$orderInfo['pay_way']]);

            $res = $provider->getStrategy()->refund([
                'order_no' => $orderInfo['pay_order_no'],
                'refund_order_no' => makeOrderNo('R'), // 生成退款单号
                'pay_price' => $orderInfo['pay_price'],
                'refund_price' => $orderInfo['pay_price'],
                'user_id' => $orderInfo['user_id']
            ]);

            if ($res['code'] != 0) {
                throw new \Exception($res['msg']);
            }

            Db::commit();
        } catch (\Exception $e) {
            Db::rollback();
            return dataReturn(-5, $e->getMessage());
        }

        return dataReturn(0, '取消成功');
    }

    /**
     * 写入订单信息
     * @param array $param
     * @param array $userInfo
     * @param GrouponActivityGoods $goodsInfo
     * @param array $orderInfo
     * @return array
     */
    protected function writeOrderData(array $param, array $userInfo, GrouponActivityGoods $goodsInfo, array $orderInfo) : array
    {
        $payOrderNo = makeOrderNo('P');
        $orderNo = makeOrderNo('D');
        $payType = config('pay.pay_type');
        $payPrice = round($goodsInfo['groupon_price'] * $orderInfo['num'], 2);
        $userId = $userInfo['id'];

        // 1、创建订单
        $order = [
            'pid' => 0,
            'seller_id' => $param['seller_id'],
            'type' => 2, // 拼团订单
            'order_no' => $orderNo,
            'pay_order_no' => $payOrderNo,
            'user_id' => $userInfo['id'],
            'total_num' => $orderInfo['num'],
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
            $this->writeOverdueData($orderId, 2);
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
            'user_id' => $userId,
            'seller_id' => $param['seller_id'],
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
            ->where('goods_id', $orderInfo['goods_id'])->where('sku', $goodsInfo['sku'])->find();
        // 5、写入订单商品详情
        $orderDetail[] = [
            'order_id' => $orderId,
            'seller_id' => $param['seller_id'],
            'goods_id' => $goodsInfo['goods_id'], // 截取
            'goods_name' => $param['goods_name'],
            'price' => $goodsInfo['groupon_price'],
            'logo' => $goodsInfo['image'],
            'rule_id' => empty($goodsRuleInfo) ? 0 : $goodsRuleInfo['id'],
            'rule' => $goodsInfo['sku'], // 规格
            'cart_num' => $orderInfo['num'],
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

        return dataReturn(0, '创建订单成功', compact('orderNo', 'payOrderNo', 'orderId', 'payPrice'));
    }
}