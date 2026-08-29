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

namespace strategy\stock;

use strategy\stock\impl\BargainOrderStockImpl;
use strategy\stock\impl\ComOrderStockImpl;
use strategy\stock\impl\GrouponOrderStockImpl;
use strategy\stock\impl\SeckillOrderStockImpl;

class StockProvider
{
    protected $strategy;

    public function __construct($type)
    {
        // 订单类型 1:普通订单 2:拼团订单 3:秒杀订单 4:砍价订单
        switch ($type) {
            // 普通订单
            case 1:
                $this->strategy = new ComOrderStockImpl();
                break;
            // 拼团订单
            case 2:
                $this->strategy = new GrouponOrderStockImpl();
                break;
            // 秒杀订单
            case 3:
                $this->strategy = new SeckillOrderStockImpl();
                break;
            // 砍价订单
            case 4:
                $this->strategy = new BargainOrderStockImpl();
                break;
        }
    }

    public function getStrategy()
    {
        return $this->strategy;
    }
}