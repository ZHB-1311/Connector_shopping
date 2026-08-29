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

namespace app\admin\validate;

use think\Validate;

class MarketIntelligenceValidate extends Validate
{
    protected $rule = [
        'title' => 'require|min:2|max:255',
        'content' => 'require|min:10',
        'type' => 'require|in:general,price,supply,tech,policy',
        'priority' => 'require|in:high,medium,low',
        'source' => 'max:100',
        'publish_time' => 'date',
        'expire_time' => 'date',
        'status' => 'require|in:0,1',
    ];

    protected $message = [
        'title.require' => '标题不能为空',
        'title.min' => '标题至少2个字符',
        'title.max' => '标题最多255个字符',
        'content.require' => '内容不能为空',
        'content.min' => '内容至少10个字符',
        'type.require' => '类型不能为空',
        'type.in' => '类型必须是general,price,supply,tech,policy之一',
        'priority.require' => '优先级不能为空',
        'priority.in' => '优先级必须是high,medium,low之一',
        'source.max' => '来源最多100个字符',
        'publish_time.date' => '发布时间格式错误',
        'expire_time.date' => '过期时间格式错误',
        'status.require' => '状态不能为空',
        'status.in' => '状态必须是0或1',
    ];
}