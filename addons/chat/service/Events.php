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
namespace addons\chat\service;

class Events
{
   public static function customerLogin($ip, $db, $data, $socket, $onlineKeFu)
{
    $location = getLocationByIp($ip, 2);

    // 处理客户信息
    $has = $db->select('id')->from(env('database.prefix') . 'chat_customer')
        ->where('customer_id="' . $data['customer_id'] . '"')->row();
    
 
    $customerData = [
        'customer_id' => $data['customer_id'],
        'client_id' => $socket->id,
        'customer_name' => $data['customer_name'],
        'customer_avatar' => $data['customer_avatar'],
        'customer_ip' => $ip,
        'online_status' => 1,
        'province' => $location['province'],
        'city' => $location['city'],
        'pre_kefu_id' => 1, // 默认分配给超级管理员
        'update_time' => date('Y-m-d H:i:s')
    ];

    if (!empty($has)) {
        $db->update(env('database.prefix') . 'chat_customer')
            ->cols($customerData)
            ->where('id=' . $has['id'])
            ->query();
    } else {
        $customerData['create_time'] = date('Y-m-d H:i:s');
        $db->insert(env('database.prefix') . 'chat_customer')
            ->cols($customerData)
            ->query();
    }

    // 分配客服 - 默认分配给超级管理员(id=1)
    $kefuInfo = [
        'id' => 1,
        'code' => 'admin_super',
        'name' => '超级管理员',
        'avatar' => '/statics/images/logo.png'
    ];

    // 处理服务记录
    $serviceData = [
        'seller_id' => 1,
        'kefu_id' => $kefuInfo['id'],
        'customer_id' => $data['customer_id'],
        'client_id' => $socket->id,
        'service_log_id' => 1, // 这里应该使用实际的service_log_id
        'create_time' => time()
    ];

    // 检查是否已有服务记录
    $hasService = $db->select('id')->from(env('database.prefix') . 'chat_now_service')
        ->where('kefu_id="' . $kefuInfo['id'] . '" AND customer_id="' . $data['customer_id'] . '"')
        ->row();

    if (!empty($hasService)) {
        $db->update(env('database.prefix') . 'chat_now_service')
            ->cols($serviceData)
            ->where('id=' . $hasService['id'])
            ->query();
    } else {
        // 插入新服务记录
        $db->insert(env('database.prefix') . 'chat_now_service')
            ->cols($serviceData)
            ->query();
    }

    return $kefuInfo;
}

    protected static function distribution($db, $data, $onlineKeFu)
    {
        // 上次服务的客服
        $customerInfo = $db->select('kefu_code')->from(env('database.prefix') . 'chat_service_log')
            ->where("customer_id= '" . $data['customer_id'] . "' AND seller_id=" . $data['seller_id'])->row();
        if (!empty($customerInfo)) {

            // 上次的客服不在线,重新分配
            if (!isset($onlineKeFu[$customerInfo['kefu_code']])) {
                return self::circleDistribution($db, $onlineKeFu, $data['seller_id']);
            } else {
                return $onlineKeFu[$customerInfo['kefu_code']];
            }
        } else {

            // 第一次访问,重新分配
            return self::circleDistribution($db, $onlineKeFu, $data['seller_id']);
        }
    }

    protected static function circleDistribution($db, $onlineKeFu, $sellerId)
    {
        $db->beginTrans();

        try {

            // TODO 此处我的数组分配的情况放在mysql的，可以改成 redis 等更高效率的db中
            $sql = 'SELECT `kefu_map` FROM `' . env('database.prefix') . 'chat_distribution` WHERE `seller_id` = '
                . $sellerId . ' FOR UPDATE';
            $keFuInfo = $db->query($sql);
            $diffMap = [];
            foreach ($onlineKeFu as $vo) {
                $diffMap[$vo['id']] = $vo;
            }

            if (empty($keFuInfo) && empty($keFuInfo['0']['kefu_map'])) {
                $kefuMap = [];
            } else {
                $kefuMap = json_decode($keFuInfo['0']['kefu_map'], true);
            }

            if (empty($kefuMap)) {
                $oldMap = [];
                // 刷新在线的客服列表
                foreach ($kefuMap as $key => $vo) {
                    if (!isset($diffMap[$vo['id']])) {
                        unset($kefuMap[$key]);
                    } else {
                        $oldMap[$vo['id']] = 1;
                        $kefuMap[$key] = $diffMap[$vo['id']];
                        unset($diffMap[$vo['id']]);
                    }
                }

                // 将新加入的客服，补充到待接待的队列前端
                foreach($diffMap as $key => $vo) {
                    if (!isset($oldMap[$key])) {
                        array_unshift($kefuMap, $vo);
                    }
                }

                unset($diffMap, $oldMap);
            } else {
                $kefuMap = $onlineKeFu;
            }

            $returnKeFu = array_shift($kefuMap);
            array_push($kefuMap, $returnKeFu);

            if (empty($keFuInfo)) {
                $sql = "INSERT INTO `" . env('database.prefix') . "chat_distribution` SET `seller_id`=" . $sellerId . ",`kefu_map` = '"
                    . json_encode($kefuMap, JSON_UNESCAPED_UNICODE) . "'";
            } else {
                $sql = "UPDATE `" . env('database.prefix') . "chat_distribution` SET `kefu_map` = '"
                    . json_encode($kefuMap, JSON_UNESCAPED_UNICODE) . "' WHERE `seller_id` = " . $sellerId;
            }
            $db->query($sql);
            $db->commitTrans();

            if (empty($returnKeFu)) {
                return [];
            }

            return $returnKeFu;
        } catch (\Exception $e) {
            print_r(formatError($e) . PHP_EOL);
            $db->rollBackTrans();

            return [];
        }
    }
}