<?php

namespace app\api\controller\trade;

use app\api\controller\Base;
use app\service\CartService;

class Cart extends Base
{
    // 购物车列表
    public function list()
    {
        $service = new CartService();
        return json($service->detail((int)input('param.limit', 10), $this->user['id'], 1));
    }

    // 加入购物车
    public function add()
    {
        $post = input('post.');
        $service = new CartService();
        return json($service->addCart($post, $this->user['id']));
    }

    // 删除购物车商品
    public function del()
    {
        $service = new CartService();
        return json($service->removeCartGoods(input('param.id'), $this->user['id']));
    }

    // 清空购物车
    public function clear()
    {
        $service = new CartService();
        return json($service->clearCart($this->user['id']));
    }

    // 修改数量
    public function changeNum()
    {
        $param = input('post.');
        $param['user_id'] = $this->user['id'];
        $service = new CartService();
        return json($service->changeNum($param));
    }
}
