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

namespace strategy\stock\impl;

use strategy\stock\StockInterface;

class BargainOrderStockImpl implements StockInterface
{
    public function dealStockAndSales($param)
    {
        // 砍价不在此处维护销量
        return false;
    }
}