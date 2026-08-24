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
namespace addons\bargain\model;

use app\model\BaseModel;

class BargainOrder extends BaseModel
{
    public function detail()
    {
        return $this->hasMany(BargainOrderDetail::class, 'bargain_order_id', 'id');
    }

    public function activity()
    {
        return $this->hasOne(BargainActivity::class, 'id', 'bargain_id')->bind(['name']);
    }
}