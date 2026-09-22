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

namespace addons\chat\controller\index;

use addons\chat\service\CustomerService;
use app\BaseController;
use app\model\goods\Goods;
use app\model\system\Customer;

class Index extends BaseController
{
    public function index()
    {
        if (request()->isAjax()) {
            
            // 获取用户信息，允许游客访问
        $userInfo = [];
        if (session('home_user_id')) {
            $userInfo = getUserInfoInPlugin();
        }
        
        // 游客信息 - 使用cookie存储游客ID保持持久性
        if (empty($userInfo)) {
             $guestId = cookie('guest_id');
            if (empty($guestId)) {
                $guestId = 'guest_'.md5(uniqid().mt_rand(1000,9999).'_'.session_id());
                cookie('guest_id', $guestId, 30*24*3600); // 保存30天
            }
            
            $userInfo = [
                'id' => $guestId,
                'name' => '游客_'.substr(md5($guestId), 0, 6),
                'avatar' => '/statics/images/avatar.png',
               
            ];
        }

            // if (empty($userInfo)) {
            //     return jsonReturn(203, '重新登陆');
            // }

            $goodsId = input('param.goods_id', 0);

            if ($goodsId == 0) {
                $goodsInfo = '';
            } else {
                $goodsInfo = (new Goods())->findOne(['id' => $goodsId], 'name,price,slider_image as img,seller_id')['data'];
                $goodsInfo['img'] = json_decode($goodsInfo['img'], true)[0];
            }

            // 热门推荐
            $goodsList = (new Goods())->getLimitList([
                ['id', '<>', $goodsId],
                ['is_del', '=', 2],
                ['is_show', '=', 1]
            ], 2, 'id,name,price,slider_image as img', 'sales desc')['data'];

            foreach ($goodsList as $key => $vo) {
                $goodsList[$key]['img'] = json_decode($vo['img'], true)[0];
            }
            
                    //客服
        $customer = new Customer();
        $cus = $customer->order('ord1 desc')->select();
        
        
 

            return jsonReturn(0, 'success', [
                'userInfo' => $userInfo,
                'server_time' => time(),
                'goodsInfo' => $goodsInfo,
                'hotSales' => $goodsList,
                'cus'=>$cus
            ]);
        }

        return fetch('', [
            'port' => config('chat.ws_port'),
            'goodsId' =>  input('param.goods_id', 0)
        ]);
    }

public function getChatLog()
{
    $customerId = input('param.customer_id');
    $limit = input('param.limit', 15);
    
    // 如果是游客，优先使用前端传入的 customer_id（与 index() 返回的 id 一致），
    // 仅当未传时才回退到 cookie，避免旧 cookie 串到别人的会话。
    if (empty($customerId)) {
        $customerId = cookie('guest_id');
        if (empty($customerId)) {
            // 如果既没有传入customer_id也没有cookie，返回空记录
            return json([
                'code' => 0,
                'msg' => 'success',
                'data' => [
                    'data' => [],
                    'total' => 0,
                    'last_page' => 1
                ]
            ]);
        }
    }

    $customerService = new CustomerService();
    return json($customerService->getChatLog([
        'limit' => $limit,
        'customerId' => $customerId
    ]));
}
}