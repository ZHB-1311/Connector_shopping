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

namespace app\admin\controller\system;


use app\admin\controller\Base;
use app\admin\service\HomeService;
use app\admin\service\MenuService;
use think\facade\View;

class Index extends Base
{
    public function index()
    {
        if (session('admin_id') != 1) {
            $authMenu = json_decode(session('auth_menu') ?? '', true);
        } else {

            $authMenu = makeTree((new MenuService())->getSuperAdminNode());
        }

        $kefuInfo = [
            'id' => session('admin_id'),
            'name' => session('admin_name'),
            'code' => session('admin_code'),
            'avatar' => session('admin_avatar')
        ];

        View::assign([
            'port' => config('chat.ws_port'),
            'kefuInfo' => json_encode($kefuInfo),
            'menu' => json_encode($authMenu),
            'wechat' => hasInstalled('chat') ? 'true' : 'false'
        ]);

        return View::fetch('/index');
    }

    public function home(HomeService $homeService)
    {
        // 销售数据
        $sellData = $homeService->sellAmountData()['data'];
        // 访问数据
        $pvData = $homeService->userPVData()['data'];
        // 订单量
        $orderData = $homeService->orderData()['data'];
        // 用户注册数据
        $userData = $homeService->userData()['data'];
        // 订单统计图
        $orderChartsData = $homeService->fifteenDayOrderData()['data'];
        // 注册统计图
        $regData = $homeService->registerData()['data'];

        return jsonReturn(0, 'success', compact('sellData', 'pvData', 'orderData', 'userData', 'orderChartsData', 'regData'));
    }

    public function password(HomeService $homeService)
    {
        return json($homeService->editPassword(input('post.')));
    }

    public function updateSql()
    {
        if (request()->isPost()) {

            $homeService = new HomeService();
            return json($homeService->execSql(input('post.sql')));
        }
    }
    public function getPort()
    {
        return jsonReturn(0, 'success', config('chat.ws_port'));
    }
}