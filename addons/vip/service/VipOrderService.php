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
namespace addons\vip\service;

use addons\vip\model\VipCard;
use addons\vip\model\VipCardUser;
use addons\vip\model\VipOrder;
use addons\vip\model\VipSaveLog;
use app\model\user\User;
use app\model\user\UserBalanceLog;
use strategy\pay\PayProvider;
use think\facade\Db;
use utils\SparkTools;

class VipOrderService
{
    /**
     * 获取会员卡基础信息
     * @param int $type
     * @return array
     */
    public function getBaseInfo(int $type = 1) : array
    {
        $payWay = SparkTools::getPayWay(); // 支付方式
        $cardList = []; // 可购买的会员卡
        $equityInfo = []; // 拥有的权益
        if ($type == 1) {
            $userInfo = getUserInfo();
        } else {
            $userInfo = getUserInfoInPlugin();
        }

        // 可用的全部的会员卡列表
        $validCardList = (new VipCard())->getAllList(['status' => 1], '*', 'price asc')['data'];
        foreach ($validCardList as $key => $vo) {
            if ($key == 0) {
                $equityInfo = [
                    'free_postage' => $vo['free_postage'],
                    'discount' => $vo['discount'],
                    'integral' => $vo['integral']
                ];
            }

            $cardList[] = [
                'id' => $vo['id'],
                'icon' => request()->domain() . '/static/images/card-icon.png',
                'title' => $vo['title'],
                'price' => $vo['price']
            ];
        }

        // 统一标注过期
        $vipUserCardModel = new VipCardUser();
        $vipUserCardModel->updateByWhere(['status' => 2], [
            ['end_time', '<', now()]
        ]);

        // vip信息
        $vipInfo = $vipUserCardModel->findOne([
            'status' => 1,
            'user_id' => $userInfo['id']
        ], 'end_time')['data'];

        // 累计节省
        $totalSave = (new VipSaveLog())->where('user_id', $userInfo['id'])->sum('amount');

        $userInfo['balance'] = (new User())->findOne(['id' => $userInfo['id']])['data']->balance;

        return dataReturn(0, 'success', compact('vipInfo', 'totalSave', 'payWay', 'cardList', 'equityInfo', 'userInfo'));
    }

    /**
     * 购买vip订单试算
     * @param array $param
     * @return array
     */
    public function trail(array $param) : array
    {
        $cardInfo = (new VipCard())->findOne([
            'id' => $param['card_id'],
            'status' => 1
        ], 'id,price,valid_day,free_postage,discount,integral')['data'];

        return dataReturn(0, 'success', $cardInfo);
    }

    /**
     * 创建订单
     * @param array $param
     * @param int $type
     * @return array
     */
    public function createOrder(array $param, int $type = 1) : array
    {
        $param['platform'] = isset(request()->header()['x-csrf-token']) ? request()->header()['x-csrf-token'] : '';

        $cardInfo = $this->trail($param)['data'];
        if (empty($cardInfo)) {
            return dataReturn(-2, '会员卡有误');
        }

        Db::startTrans();
        try {

            if ($type == 1) {
                $userInfo = getUserInfo();
            } else {
                $userInfo = getFrontUserInfo();
            }
            $orderNo = makeOrderNo('C');

            $userVipCard = (new VipCardUser())->where([
                'user_id' => $userInfo['id'],
                'status' => 1
            ])->find();
            if (!empty($userVipCard)) {
                throw new \Exception('您的会员卡尚未过期');
            }

            $payType = config('pay.pay_type');
            // 创建订单
            $orderId = (new VipOrder())->insertGetId([
                'card_id' => $param['card_id'],
                'order_no' => $orderNo,
                'price' => $cardInfo['price'],
                'pay_way' => $payType[$param['pay_way']],
                'user_id' => $userInfo['id'],
                'username' => $userInfo['name'],
                'status' => 1, // 待支付
                'create_time' => now()
            ]);

            // 无需实际支付的
            if ($cardInfo['price'] == 0) {
                $this->completeOrder([
                    'order_id' => $orderId,
                    'user_info' => $userInfo,
                    'card_info' => $cardInfo,
                    'third_code' => ''
                ]);
                Db::commit();

                return dataReturn(0, '支付成功');
            }

            // 如果采用余额支付
            if ($param['pay_way'] == 'balance') {

                $userModel = new User();
                $userBalance = $userModel->where('id', $userInfo['id'])->lock(true)->find()->balance;
                if ($userBalance < $cardInfo['price']) {
                    throw new \Exception('余额不足');
                }

                $this->completeOrder([
                    'order_id' => $orderId,
                    'user_info' => $userInfo,
                    'card_info' => $cardInfo,
                    'third_code' => ''
                ]);

                // 记录余额变动记录
                (new UserBalanceLog())->insert([
                    'type' => 1,
                    'user_id' => $userInfo['id'],
                    'balance' => 0 - $cardInfo['price'],
                    'order_id' => $orderId,
                    'order_no' => $orderNo,
                    'remark' => '购买超级会员',
                    'create_time' => now()
                ]);

                $userModel->where('id', $userInfo['id'])->dec('balance', $cardInfo['price'])->update();
                $res = [];
            } else {
                $config = getConfByType('base');
                // 发起支付
                $payProvider = new PayProvider($param['pay_way']);
                $payParam = [
                    'out_trade_no' => $orderNo,
                    'total_amount' => $cardInfo['price'],
                    'subject' => '购买会员卡',
                    'user_id' => $userInfo['id'],
                    'return_url' => $config['h5_domain'] . '/#/pages/vip/index'
                ];

                $platform = $param['platform'] ?? '';
                $res = $payProvider->payByPlatform($platform, $param['pay_way'], $payParam);
            }

            Db::commit();
        } catch (\Exception $e) {
            Db::rollback();
            return dataReturn(-10, $e->getMessage());
        }

        return dataReturn(0, '创建成功', $res);
    }

    /**
     * 完成会员卡订单
     * @param array $param
     * @return array
     */
    public function completeOrder(array $param) : array
    {
        // 完成订单状态
        (new VipOrder())->where('id', $param['order_id'])->update([
            'status' => 2, // 已支付
            'third_code' => $param['third_code'],
            'update_time' => now()
        ]);

        $cardInfo = $param['card_info'];
        $userInfo = $param['user_info'];

        // 发放会员卡
        (new VipCardUser())->insert([
            'card_id' => $cardInfo['id'],
            'order_id' => $param['order_id'],
            'user_id' => $userInfo['id'],
            'username' => $userInfo['name'],
            'free_postage' => $cardInfo['free_postage'],
            'discount' => $cardInfo['discount'],
            'integral' => $cardInfo['integral'],
            'start_time' => now(),
            'end_time' => date('Y-m-d H:i:s', time() + $cardInfo['valid_day'] * 86400),
            'status' => 1, // 生效中
            'create_time' => now()
        ]);

        // 付费会员：同步用户身份为 VIP 分组
        (new User())->where('id', $userInfo['id'])->update([
            'group_id' => 2,
            'update_time' => now()
        ]);

        return dataReturn(0);
    }

    /**
     * vip订单记录
     * @param array $param
     * @return array
     */
    public function getOrderList(array $param) : array
    {
        $where = [];
        if (!empty($param['username'])) {
            $where[] = ['username', '=', $param['username']];
        }

        if (!empty($param['status'])) {
            $where[] = ['status', '=', $param['status']];
        }

        if (!empty($param['time'])) {
            $where[] = ['create_time', 'between', [$param['time'][0] . ' 00:00:00', $param['time'][1] . ' 23:59:59']];
        }

        $list = (new VipOrder())->where($where)->with(['card'])->paginate($param['limit']);
        return dataReturn(0, 'success', $list);
    }
}