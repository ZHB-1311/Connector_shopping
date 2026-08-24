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
namespace app\merchant\validate;

use think\Validate;

class BargainGoodsValidate extends Validate
{
    protected $rule = [
        'name|商品标题' => 'require|max:155',
        'activity_time|活动起止时间' => 'require',
        'join_num|帮砍人数' => 'require|number',
        'one_person_buy_limit|每人发起次数' => 'require|number',
        'status|是否开启' => 'require|number',
    ];
}