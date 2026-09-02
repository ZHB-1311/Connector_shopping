<?php

namespace app\api\controller\user;

use app\api\controller\Base;
use app\service\FootprintService;
use app\service\StoreService;
use app\service\UserService;

class User extends Base
{
    // 用户基础信息
    public function getBaseInfo()
    {
        $service = new UserService();
        return json($service->getMyBaseInfo($this->user['id']));
    }

    // 用户资料
    public function getUserInfo()
    {
        $service = new UserService();
        return json($service->getUserInfo($this->user['id']));
    }

    // 更新资料
    public function info()
    {
        $post = input('post.');
        $post['user_id'] = $this->user['id'];
        $service = new UserService();
        return json($service->updateInfo($post));
    }

    // 等级信息
    public function getLevelInfo()
    {
        $service = new UserService();
        return json($service->getLevelInfo($this->user['id']));
    }

    // 更换手机号
    public function changePhone()
    {
        $post = input('post.');
        $post['user_id'] = $this->user['id'];
        $service = new UserService();
        return json($service->changePhone($post));
    }

    // 绑定手机号
    public function bindPhoneNumber()
    {
        $post = input('post.');
        $post['user_id'] = $this->user['id'];
        $service = new UserService();
        return json($service->bindPhoneNumber($post));
    }

    // 修改密码
    public function changePassword()
    {
        $post = input('post.');
        $post['user_id'] = $this->user['id'];
        $service = new UserService();
        return json($service->changePassword($post));
    }

    // 商家申请记录
    public function applyLog()
    {
        $service = new UserService();
        return json($service->applyInfo());
    }

    // 提交商家申请
    public function apply()
    {
        $post = input('post.');
        $service = new StoreService();
        return json($service->doApply($post));
    }

    // 商家数据
    public function sellerData()
    {
        $service = new StoreService();
        return json($service->getSellerData());
    }

    // 足迹列表
    public function footprint()
    {
        $service = new FootprintService();
        return json($service->getFootprintList(input('param.')));
    }

    // 删除足迹
    public function delFootprint()
    {
        $service = new FootprintService();
        return json($service->delFootprint());
    }
}
