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

namespace utils;

use EasyWeChat\MiniApp\Application;

class WechatShipping
{
    protected $app;
    protected $appId;

    public function __construct()
    {
        $miniapp = getConfByType('miniapp');
        $this->appId = $miniapp['miniapp_app_id'];
        $this->app = new Application([
            'app_id' => $miniapp['miniapp_app_id'],
            'secret' => $miniapp['miniapp_app_secret'],
        ]);
    }

    /**
     * 查询小程序是否已完成交易结算管理确认
     * [调用该接口可查询小程序账号是否已完成交易结算管理确认（即对小程序已关联的所有商户号都完成了订单管理授权或解绑）。已完成订单管理授权的商户号，产生的订单均需要通过发货信息管理服务进行发货。]
     * @return array
     */
    public function confirmationCompleted(): array
    {
        $res = $this->app->createClient()->postJson('wxa/sec/order/is_trade_management_confirmation_completed', [
            'appid' => $this->appId
        ])->toArray();
        if ($res['errcode'] == 0) {
            return dataReturn(0, 'success', [
                'completed' => $res['completed']
            ]);
        }

        return dataReturn(-2, $res['errmsg']);
    }

    /**
     * 查询小程序是否已开通发货信息管理服务
     * @return array
     */
    public function tradeManaged(): array
    {
        $res = $this->app->createClient()->postJson('wxa/sec/order/is_trade_managed', [
            'appid' => $this->appId
        ])->toArray();
        if ($res['errcode'] == 0) {
            return dataReturn(0, 'success', [
                'is_trade_managed' => $res['is_trade_managed']
            ]);
        }

        return dataReturn(-2, $res['errmsg']);
    }

    /**
     * 发货信息录入接口
     * @param string $merchantId
     * @param string $orderNo
     * @param int $logisticsType 1、实体物流配送采用快递公司进行实体物流配送形式 2、同城配送 3、虚拟商品，虚拟商品，例如话费充值，点卡等，无实体配送形式 4、用户自提
     * @param string $openId
     * @param array $shipping
     * @return array
     */
    public function uploadShipping(string $merchantId, string $orderNo, int $logisticsType, string $openId, array $shipping): array
    {
        $params = [
            'order_key' => [
                'order_number_type' => 1,
                'mchid' => $merchantId,
                'out_trade_no' => $orderNo,
            ],
            'logistics_type' => $logisticsType,
            'delivery_mode' => 'UNIFIED_DELIVERY',
            'is_all_delivered' => true,
            'upload_time' => date(DATE_RFC3339),
            'payer' => [
                'openid' => $openId
            ]
        ];

        $express = $this->getDeliveryList()['data'];
        $shippingParam = [
            'tracking_no' => $shipping['tracking_no'] ?? '',
            'express_company' => $express[$shipping['express_company']] ?? '',
            'item_desc' => $shipping['item_desc'],
            'contact' => $this->handleContact($shipping['contact'])
        ];
        // 自提去掉物流
        if ($logisticsType == 4) {
            unset($shippingParam['tracking_no'], $shippingParam['express_company']);
        }

        $params['shipping_list'][] = $shippingParam;

        $res = $this->app->createClient()->postJson('wxa/sec/order/upload_shipping_info', $params)->toArray();
        return dataReturn(0, 'success', $res);
    }

    /**
     * 消息跳转路径设置接口
     * @param string $path
     * @return array
     */
    public function setMsgJumpPath(string $path): array
    {
        $res = $this->app->createClient()->postJson('wxa/sec/order/set_msg_jump_path', [
            'path' => $path
        ])->toArray();
        return dataReturn(0, 'success', $res);
    }

    /**
     * 确认收货提醒接口
     * @param $receivedTime
     * @param $transactionId
     * @return array
     */
    public function notifyConfirmReceive($receivedTime, $transactionId): array
    {
        $res = $this->app->createClient()->postJson('wxa/sec/order/notify_confirm_receive', [
            'transaction_id' => $transactionId,
            'received_time' => $receivedTime
        ])->toArray();
        return dataReturn(0, 'success', $res);
    }

    /**
     * 获取运力id列表get_delivery_list
     * 提醒: 本处是拿腾讯的快递编码 与本系统用的快递编码做转换
     * @return array
     */
    public function getDeliveryList(): array
    {
        //$res =         $this->app->createClient()->postJson('cgi-bin/express/delivery/open_msg/get_delivery_list');
        // 系统码 => 腾讯码
        $res = [
            'SFEXPRESS' => 'SF',
            'YTO' => 'YTO',
            'YUNDA' => 'YD',
            'STO' => 'STO',
            'ZTO' => 'ZTO',
            'JITU' => 'JTSD',
            'CHINAPOST' => 'YZPY',
            'EMS' => 'YZPY',
            'JD' => 'JDKY',
            'HTKY' => 'HTKY',
            'YUNDA56' => 'YDKY',
            'ZJS' => 'ZJS',
            'TTKDEX' => 'TTKDEX'
        ];
        return dataReturn(0, 'success', $res);
    }

    /**
     * 获取收货状态 订单状态枚举：(1) 待发货；(2) 已发货；(3) 确认收货；(4) 交易完成；(5) 已退款。
     * @param string $orderNo
     * @return array
     */
    public function getOrderInfo(string $orderNo): array
    {
        $res = $this->app->createClient()->postJson('wxa/sec/order/get_order', [
            'merchant_trade_no' => $orderNo
        ])->toArray();
        if ($res['errcode'] == 0) {
            return dataReturn(0, 'success', [
                'order_state' => $res['order']['order_state']
            ]);
        }

        return dataReturn(-2, $res['errmsg']);
    }

    /**
     * 处理联系人
     * @param array $contact
     * @return array
     */
    protected function handleContact(array $contact = []): array
    {
        if (isset($contact)) {
            if (isset($contact['consignor_contact']) && $contact['consignor_contact']) {
                $contact['consignor_contact'] = SparkTools::encryptTel($contact['consignor_contact']);
            }
            if (isset($contact['receiver_contact']) && $contact['receiver_contact']) {
                $contact['receiver_contact'] = SparkTools::encryptTel($contact['receiver_contact']);
            }
        }
        return $contact;
    }
}