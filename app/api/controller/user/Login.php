<?php

namespace app\api\controller\user;

use app\api\service\LoginService;
use app\BaseController;
use app\model\user\UserAgreement;

class Login extends BaseController
{
    // 短信登录
    public function loginBySms()
    {
        $this->crossDomain();
        $service = new LoginService();
        return json($service->doLoginBySms(input('post.')));
    }

    // 账号登录
    public function loginByAccount()
    {
        $this->crossDomain();
        $service = new LoginService();
        return json($service->doLoginByAccount(input('post.')));
    }

    // 注册
    public function reg()
    {
        $this->crossDomain();
        $service = new LoginService();
        return json($service->userReg(input('post.')));
    }

    // 微信登录
    public function loginByWechat()
    {
        $this->crossDomain();
        $service = new LoginService();
        return json($service->loginByWechat(input('post.')));
    }

    // 协议
    public function agreement()
    {
        $this->crossDomain();
        $model = new UserAgreement();
        return json(dataReturn(0, 'success', $model->where('type', input('param.type', 1))->find()));
    }
}
