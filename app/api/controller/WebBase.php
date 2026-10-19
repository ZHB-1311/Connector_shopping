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

        // Nuxt 的 apiPost 以 application/json 提交；ThinkPHP 只把表单体合入 post/param，
        // 这里把 JSON 体显式合并进来，保证 input('post.') / input('param.') 能取到值。
        $this->mergeJsonBody();

        $u = getJWT(getHeaderToken());
        if (!empty($u)) {
            $this->user = $u;
            $this->uid = intval($u['id'] ?? 0);
            if ($this->uid > 0) {
                session('home_user_id', $this->uid);
            }
        }
    }

    protected function mergeJsonBody(): void
    {
        // Nuxt 的 apiPost 以 application/json 提交；ThinkPHP 默认不把 JSON 体合入 post，
        // 这里显式合并，保证 input('post.') / input('param.') 能取到值。
        $raw = (string) file_get_contents('php://input');
        if ($raw === '' || $raw[0] !== '{') {
            return;
        }
        if (strpos((string) request()->header('content-type', ''), 'application/json') === false) {
            return;
        }
        $data = json_decode($raw, true);
        if (!is_array($data)) {
            return;
        }
        request()->withPost(array_merge((array) request()->post(), $data));
    }

    protected function needLogin()
    {
        if (!$this->uid) {
            exit(json_encode(['code' => 403, 'data' => [], 'msg' => '请登录']));
        }
    }

    /** 供应求购接口口径：未登录返回 401（PRD 附录 A） */
    protected function needLogin401()
    {
        if (!$this->uid) {
            exit(json_encode(['code' => 401, 'data' => [], 'msg' => '请登录']));
        }
    }

    protected function param(string $key, $default = null)
    {
        $v = input('param.' . $key);
        return $v === null || $v === '' ? $default : $v;
    }
}
