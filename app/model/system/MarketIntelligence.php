<?php

namespace app\model\system;


use app\model\BaseModel;

class MarketIntelligence  extends BaseModel
{


    protected $append = ['type_text', 'priority_text' ];

    // 类型文本访问器
    public function getTypeTextAttr($value, $data)
    {
        $types = [
            'general' => '通用',
            'price' => '价格',
            'supply' => '供应',
            'tech' => '技术',
            'policy' => '政策',
        ];
        return $types[$data['type']] ?? '未知';
    }

    // 优先级文本访问器
    public function getPriorityTextAttr($value, $data)
    {
        $map = [
            'high' => '高',
            'medium' => '中',
            'low' => '低',
        ];
        return $map[$data['priority']] ?? '未知';
    }

    // 发布时间格式化
    public function getPublishTimeTextAttr($value, $data)
    {
        if (empty($data['publish_time'])) {
            return '';
        }
        return date('Y-m-d H:i', strtotime($data['publish_time']));
    }

    // 过期时间格式化
    public function getExpireTimeTextAttr($value, $data)
    {
        if (empty($data['expire_time'])) {
            return '永不过期';
        }
        return date('Y-m-d H:i', strtotime($data['expire_time']));
    }

    // 是否过期
    public function getIsExpiredAttr($value, $data)
    {
        if (empty($data['expire_time'])) {
            return false;
        }
        return strtotime($data['expire_time']) < time();
    }
}