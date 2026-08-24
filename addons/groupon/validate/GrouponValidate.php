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

namespace addons\groupon\validate;

use think\Validate;

class GrouponValidate extends Validate
{
    protected $rule = [
        'name|商品标题' => 'require|max:155',
        'activity_time|活动起止时间' => 'require',
        'join_num|最低参团人数' => 'require|number',
        'once_buy_limit|单次购买数量' => 'require|number',
        'total_buy_limit|累计购买数量' => 'require|number',
        'valid_hour|拼团有效期' => 'require|number',
        'virtually_complete|虚拟成团' => 'require|number',
        'status|是否开启' => 'require|number',
    ];
}