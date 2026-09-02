<?php

namespace app\model;

use think\Model;

/**
 * 客服当前服务中的客户（在线会话）
 */
class ChatNowService extends Model
{
    protected $table = 'sp_chat_now_service';

    public function customer()
    {
        return $this->hasOne(ChatCustomer::class, 'customer_id', 'customer_id');
    }
}
