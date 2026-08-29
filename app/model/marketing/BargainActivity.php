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
namespace app\model\marketing;

use app\model\BaseModel;

class BargainActivity extends BaseModel
{
    public function activityGoods()
    {
        return $this->hasMany(BargainActivityGoods::class, 'activity_id', 'id');
    }

    public function goods()
    {
        return $this->hasOne(BargainActivityGoods::class, 'activity_id', 'id')->bind(['goods_price']);
    }
}