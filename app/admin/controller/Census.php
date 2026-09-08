<?php
namespace app\admin\controller;

use think\facade\Db;

class Census extends Base
{
    public function index()
    {
        try {
            $data = [
                'user_count' => (int)Db::name('user')->count(),
                'seller_count' => (int)Db::name('seller')->count(),
                'goods_count' => (int)Db::name('goods')->where('is_del', 2)->count(),
                'order_count' => (int)Db::name('order')->count(),
                'order_amount' => (float)Db::name('order')->where('pay_status', '>=', 2)->sum('pay_price'),
                'today_orders' => (int)Db::name('order')->whereTime('create_time', 'today')->count(),
                'today_amount' => (float)Db::name('order')->whereTime('create_time', 'today')->where('pay_status', '>=', 2)->sum('pay_price'),
            ];
            return jsonReturn(0, 'success', $data);
        } catch (\Exception $e) {
            return jsonReturn(-1, $e->getMessage());
        }
    }

    public function search()
    {
        $keyword = trim(input('param.keyword', ''));
        if (empty($keyword)) {
            return jsonReturn(0, 'success', ['users' => [], 'orders' => [], 'goods' => []]);
        }
        try {
            $data = [
                'users' => Db::name('user')->where('nickname|phone', 'like', '%' . $keyword . '%')->limit(10)->select()->toArray(),
                'orders' => Db::name('order')->where('order_no|pay_order_no', 'like', '%' . $keyword . '%')->limit(10)->select()->toArray(),
                'goods' => Db::name('goods')->where('name|sku', 'like', '%' . $keyword . '%')->where('is_del', 2)->limit(10)->select()->toArray(),
            ];
            return jsonReturn(0, 'success', $data);
        } catch (\Exception $e) {
            return jsonReturn(-1, $e->getMessage());
        }
    }
}
