<?php
// +----------------------------------------------------------------------
// | 前台 Nuxt3 公开接口基类：可选登录（JWT），需要登录时返回 403
// +----------------------------------------------------------------------
namespace app\api\controller;

use app\BaseController;

class WebBase extends BaseController
{
    protected $uid = 0;
    protected $user = [];

    public function initialize()
    {
        crossDomain();

        $u = getJWT(getHeaderToken());
        if (!empty($u)) {
            $this->user = $u;
            $this->uid = intval($u['id'] ?? 0);
            if ($this->uid > 0) {
                session('home_user_id', $this->uid);
            }
        }
    }

    protected function needLogin()
    {
        if (!$this->uid) {
            exit(json_encode(['code' => 403, 'data' => [], 'msg' => '请登录']));
        }
    }

    protected function param(string $key, $default = null)
    {
        $v = input('param.' . $key);
        return $v === null || $v === '' ? $default : $v;
    }
}
