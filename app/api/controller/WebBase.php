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

        // 反爬校验：缺约定头/脚本 UA 直接 403（放在登录解析之后、游客也会过这道）
        $this->antiScrape();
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

    // antiScrape：公开接口的轻量反爬——校验 x-csrf-token 头（前端所有请求都带，PC=pc/小程序=miniapp）+ 挡常见脚本库默认 UA；
    // 不校验 Referer/Accept：分类页 goods 接口在 Nuxt SSR 期间由 node 服务端发起，没有 Referer，硬校验会打死首屏
    private function antiScrape(): void
    {
        // 头不存在或值不对直接拒；curl/python-requests 默认不带这个头，最廉价的爬虫一步挡掉
        $csrf = (string) (request()->header('x-csrf-token') ?: request()->header('X-CSRF-TOKEN') ?: '');
        if (!in_array($csrf, ['pc', 'miniapp'], true)) {
            exit(json_encode(['code' => 403, 'data' => [], 'msg' => 'forbidden'], JSON_UNESCAPED_UNICODE));
        }
        // 空 UA 不挡（Nuxt SSR 的 undici 默认不发 User-Agent，挡了会打死首屏），只挡已知脚本库默认 UA；
        // 浏览器不在名单里，正常访问不受影响
        $ua = strtolower((string) request()->header('user-agent', ''));
        if ($ua !== '' && preg_match('/python-requests|python-urllib|curl\/|wget|go-http-client|java\/|okhttp|scrapy|httpclient|libwww|node-fetch|axios\/[0-9]/', $ua)) {
            exit(json_encode(['code' => 403, 'data' => [], 'msg' => 'forbidden'], JSON_UNESCAPED_UNICODE));
        }
    }
}
