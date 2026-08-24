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
namespace app\model\seller;

use app\model\BaseModel;
use app\model\system\SellerUser;

class Seller extends BaseModel
{
    public function cate()
    {
        return $this->hasOne(SellerCate::class, 'id', 'cate_id')->bind(['cate_name' => 'name']);
    }

    public function type()
    {
        return $this->hasOne(SellerType::class, 'id', 'type_id')->bind(['type_name' => 'name']);
    }

    public function account()
    {
        return $this->hasOne(SellerUser::class, 'seller_id', 'id')->where('is_super', 1)->bind(['account_name' => 'account']);
    }
}