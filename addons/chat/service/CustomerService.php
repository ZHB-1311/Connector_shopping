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

use addons\chat\model\ChatCustomer;
use addons\chat\model\ChatLog;
use addons\chat\model\ChatNowService;
use addons\chat\model\ChatServiceLog;
use app\model\order\Order;
use app\model\user\User;

class CustomerService
{
 
   /**
 * 获取聊天记录
 * @param array $param
 * @return array
 */
public function getChatLog(array $param) : array
{
    try {
        $customerId = $param['customerId'] ?? '';
        $limit = $param['limit'] ?? 15;

        if (empty($customerId)) {
            return dataReturn(0, 'success', [
                'data' => [],
                'total' => 0,
                'last_page' => 1
            ]);
        }

        // 会话双方任一侧命中即可：from_id 或 to_id 等于访客标识。
        // 注意 ThinkPHP 里 where([..])->whereOr([..]) 会被拼成 AND，
        // 必须用单个 whereOr([条件1, 条件2]) 才能生成 (from_id=X OR to_id=X)。
        $log = (new ChatLog())->where(function ($query) use ($customerId) {
            $query->whereOr([
                ['from_id', '=', $customerId],
                ['to_id', '=', $customerId],
            ]);
        })
        ->order('id asc')
        ->paginate($limit)
        ->each(function($item, $key) {
            $item['time'] = date('Y-m-d H:i', strtotime($item['create_time']));
            
            // 如果是卡片消息，解码JSON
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

    } catch (\Exception $e) {
        return dataReturn(-3, $e->getMessage());
    }

    return dataReturn(0, 'success', $log);
}
}