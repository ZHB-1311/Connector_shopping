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
namespace addons\integral\model;

use app\model\BaseModel;
use app\model\seller\Seller;

class IntegralActivity extends BaseModel
{
    /**
     * 活动商品
     */
    public function activityGoods()
    {
        return $this->hasMany(IntegralActivityGoods::class, 'activity_id', 'id');
    }

    public function sellerInfo()
    {
        return $this->hasOne(Seller::class, 'id', 'seller_id')->visible(['id', 'name']);
    }
}