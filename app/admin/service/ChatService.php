<?php
namespace app\admin\service;

use app\model\ChatCustomer;
use app\model\ChatLog;
use app\model\ChatNowService;
use app\model\ChatServiceLog;
use app\model\order\Order;
use app\model\user\User;

class ChatService
{
    /**
     * 获取访客列表（包含游客）
     * @param string $customerType
     * @return array
     */
    public function getCustomerList(string $customerType = ''): array
    {
        $kefuInfo = getUserInfo(config('shop.jwt_key'));

        if (!$kefuInfo || !isset($kefuInfo['id'], $kefuInfo['code'])) {
            return dataReturn(-1, '客服信息获取失败');
        }

        try {
            // 当前服务的用户
            if ($customerType == 'first') {
                $customerRes = (new ChatNowService())->with(['customer'])
                    ->where(['kefu_id' => $kefuInfo['id']])
                    ->order('create_time desc')
                    ->select();

                $customerList = [];
                foreach ($customerRes as $vo) {
                    // 检查customer是否存在


                    $customerData = $vo['customer'] ?? [];
                    $customerId = $customerData['customer_id'] ?? '';

                    // 判断是否为游客
                    $isGuest = strpos($customerId, 'guest_') === 0;

                    $customerList[] = [
                        'customer_id' => $customerId,
                        'customer_name' => $customerData['customer_name'] ?? '未知用户',
                        'avatar' => $customerData['customer_avatar'] ?? '',
                        'last_word' => $this->getLastMessage($customerId) ?? '',
                        'time' => date('Y-m-d H:i', strtotime($vo['create_time'] ?? 'now')),
                        'online_status' => $customerData['online_status'] ?? 0,
                        'unread_msg' => 0,
                        'is_guest' => $isGuest ? 1 : 0
                    ];
                }
            } else {
                // 历史服务用户（最近7天）
                $customerRes = (new ChatServiceLog())
                    ->where(['kefu_code' => $kefuInfo['code']])
                    ->where('start_time', '>', date('Y-m-d', strtotime('-7 days')) . ' 00:00:00')
                    ->field('customer_id, MAX(id) as id, MAX(customer_name) as customer_name, MAX(customer_avatar) as customer_avatar, MAX(start_time) as start_time')
                    ->group('customer_id')
                    ->order('id desc')
                    ->select();

                $customerList = [];
                foreach ($customerRes as $vo) {
                    $customerId = $vo['customer_id'] ?? '';

                    // 判断是否为游客
                    $isGuest = strpos($customerId, 'guest_') === 0;

                    $customerList[] = [
                        'customer_id' => $customerId,
                        'customer_name' => $vo['customer_name'] ?? '未知用户',
                        'avatar' => $vo['customer_avatar'] ?? '',
                        'last_word' => $this->getLastMessage($customerId) ?? '',
                        'time' => date('H:i', strtotime($vo['start_time'] ?? 'now')),
                        'online_status' => $vo['online_status'] ?? 0,
                        'unread_msg' => 0,
                        'is_guest' => $isGuest ? 1 : 0
                    ];
                }
            }
        } catch (\Exception $e) {
            return dataReturn(-2, $e->getMessage());
        }

        return dataReturn(0, 'success', $customerList);
    }

    /**
     * 获取最后一条消息
     * @param string $customerId
     * @return string
     */
    protected function getLastMessage(string $customerId): string
    {
        $lastMsg = (new ChatLog())
            ->where(function($query) use ($customerId) {
                $query->where('from_id', $customerId)
                    ->whereOr('to_id', $customerId);
            })
            ->order('id', 'desc')
            ->value('content');

        return $lastMsg ?: '';
    }

    /**
     * 获取用户信息概览（支持游客）
     * @param string $customerId 支持字符串类型的游客ID
     * @return array
     */
    public function getCustomerInfo(string $customerId): array
    {
        try {
            // 获取基础聊天客户信息
            $customerInfo = (new ChatCustomer())
                ->where('customer_id', $customerId)
                ->find();

            if (empty($customerInfo)) {
                return dataReturn(-1, '客户信息不存在');
            }
            $customerInfo = $customerInfo->toArray();



            // 初始化返回数据
            $result = [
                'customerInfo' => $customerInfo,
                'is_guest' => 0,
                'info' => ['register_time'=>now()],
                'orderNum' => 0,
                'orderPrice' => 0,
                'lastOrderTime' => null,


            ];

            // 判断是否为游客
            if (strpos($customerId, 'guest_') === 0) {
                $result['is_guest'] = 1;
                return dataReturn(0, 'success', $result);
            }

            // 注册用户信息查询
            $customerId = (int)$customerId;
            $info = (new User())->where('id', $customerId)->find();

            if ($info) {
                $orderModel = new Order();
                $result['info'] = $info->toArray();
                $result['orderNum'] = $orderModel->where('user_id', $customerId)
                    ->where('pay_status', 2)
                    ->count('id');
                $result['orderPrice'] = $orderModel->where('user_id', $customerId)
                    ->where('pay_status', 2)
                    ->sum('pay_price');

                $lastOrder = $orderModel->where('user_id', $customerId)
                    ->where('pay_status', 2)
                    ->order('id', 'desc')
                    ->find();

                if ($lastOrder) {
                    $result['lastOrderTime'] = $lastOrder->create_time;
                }
            }

            return dataReturn(0, 'success', $result);

        } catch (\Exception $e) {
            return dataReturn(-1, $e->getMessage());
        }
    }

    /**
     * 获取聊天记录（支持游客）
     * @param array $param
     * @return array
     */
    public function getChatLog(array $param): array
    {
        try {
            $customerId = $param['customer_id'] ?? '';
            $limit = intval($param['limit'] ?? 10) ?: 10;

            $log = (new ChatLog())->where(function ($query) use ($customerId) {
                $query->where('from_id', $customerId)
                    ->whereOr('to_id', $customerId);
            })
                ->order('id', 'desc')
                ->paginate($limit)
                ->each(function($item) {
                    $item['time'] = date('Y-m-d H:i', strtotime($item['create_time']));

                    // 处理卡片消息
                    if ($item['msg_type'] == 'card') {
                        try {
                            $item['content'] = json_decode($item['content'], true);
                        } catch (\Exception $e) {
                            $item['content'] = ['name' => '商品信息', 'img' => ''];
                        }
                    }

                    return $item;
                })
                ->toArray();

            // 按时间正序排序
            sort($log['data']);

        } catch (\Exception $e) {
            return dataReturn(-3, $e->getMessage());
        }

        return dataReturn(0, 'success', $log);
    }


}