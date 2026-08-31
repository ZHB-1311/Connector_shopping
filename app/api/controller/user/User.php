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
namespace app\api\controller\user;


use app\api\controller\Base;
use app\service\FootprintService;
use app\service\StoreService;
use app\service\UserService;

class User extends Base
{
    /**
     * 获取用户中心首页数据
     */
    public function index(UserService $userService)
    {
        return json($userService->getMyBaseInfo($this->user['id']));
    }

    /**
     * 获取用户基础数据
     */
    public function info(UserService $userService)
    {
        return json($userService->getUserInfo($this->user['id']));
    }

    /**
     * 修改用户信息
     */
    public function update(UserService $userService)
    {
        return json($userService->updateInfo(input('post.')));
    }

    /**
     * 修改绑定手机号
     */
    public function changePhone(UserService $userService)
    {
        $param = input('post.');
        $param['user_id'] = $this->user['id'];

        return json($userService->changePhone($param));
    }

    /**
     * 修改密码
     */
    public function changePassword(UserService $userService)
    {
        $param = input('post.');
        $param['user_id'] = $this->user['id'];

        return json($userService->changePassword($param));
    }

    /**
     * 获取等级信息
     */
    public function level(UserService $userService)
    {
        return json($userService->getLevelInfo());
    }

    /**
     * 申请入驻
     */
    public function apply(StoreService $service)
    {
        return json($service->doApply(input('post.')));
    }

    /**
     * 获取商户入驻基础信息
     */
    public function sellerData(StoreService $service)
    {
        return json($service->getSellerData());
    }

    /**
     * 申请记录
     */
    public function applyLog(UserService $service)
    {
        return json($service->applyInfo());
    }

    /**
     * 查看初始密码
     */
    public function showPwd(UserService $service)
    {
        return json($service->showPwd(input('post.pwd')));
    }
  /**
     * 我的足迹
     */
    public function footprint(FootprintService $service)
    {
        return json($service->getFootprintList(input('param.')));
    }

    /**
     * 清理我的足迹
     */
    public function clearFootprint(FootprintService $service)
    {
        return json($service->delFootprint());
    }

    /**
     * 绑定手机号
     */
    public function bindPhoneNumber(UserService $service)
    {
        return json($service->bindPhoneNumber(input('post.')));
    }
}