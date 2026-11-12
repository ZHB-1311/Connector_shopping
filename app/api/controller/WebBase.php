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

        // 信任反代机（Apache 跑在同一台，REMOTE_ADDR 是 127.0.0.1），否则 request()->ip()
        // 取到的是 127.0.0.1 而不是真实浏览器 IP；反爬 token 绑定了真实 IP，IP 不匹配
        // 会导致所有「客户端跳转」发起的 API 请求 403（SSR 走 ssr 标记不受影响，
        // 表现为：刷新页面有数据、点链接进分类页却空列表）。设为信任后 ip() 才会
        // 从 X-Forwarded-For 解出真实浏览器 IP，与 token 里的 IP 对上。
        request()->setProxyServerIp(['127.0.0.1']);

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

    // antiScrape：用服务端签发的动态 token 代替写死的 pc；浏览器 token 绑定真实 IP+时效，
    // SSR 用专属 'ssr' 标记（同源密钥签发，爬虫拿不到密钥无法伪造）。小程序 miniapp 直接放行（非浏览器来源）。
    private function antiScrape(): void
    {
        // 取头，兼容两种大小写写法
        $csrf = (string) (request()->header('x-csrf-token') ?: request()->header('X-CSRF-TOKEN') ?: '');
        // 小程序端（H5/微信）仍走固定 miniapp，不动它的链路
        if ($csrf === 'miniapp') {
            return;
        }
        // 不是合法签名 token 直接拒：curl 照抄 pc 这种固定串会在这里被挡
        if (!$this->validApiToken($csrf)) {
            exit(json_encode(['code' => 403, 'data' => [], 'msg' => 'forbidden'], JSON_UNESCAPED_UNICODE));
        }
    }

    // validApiToken：校验 token = base64(ip|exp|nounce).hmac；验签 + 未过期 + IP 匹配
    private function validApiToken(string $token): bool
    {
        $parts = explode('.', $token, 2);
        if (count($parts) !== 2) {
            return false;
        }
        [$payload, $sig] = $parts;
        $secret = (string) env('WEB_API_TOKEN_SECRET', '');
        if ($secret === '') {
            return false;
        }
        // 重算签名并与传入值做时序安全比较，防止伪造
        $expect = hash_hmac('sha256', $payload, $secret);
        if (!hash_equals($expect, $sig)) {
            return false;
        }
        // 解出 payload：ip|exp|nounce
        $raw = base64_decode(strtr($payload, '-_', '+/'), true);
        if ($raw === false) {
            return false;
        }
        $seg = explode('|', $raw);
        if (count($seg) !== 3) {
            return false;
        }
        [$ip, $exp] = $seg;
        // 过期即作废（签发时给 120s），挡掉长期重放
        if ((int) $exp < time()) {
            return false;
        }
        // 浏览器 token 必须 IP 匹配；SSR 用 'ssr' 标记放行（其源 IP 是服务器自身，不等于浏览器 IP）
        $clientIp = (string) request()->ip();
        if ($ip !== 'ssr' && $ip !== $clientIp) {
            return false;
        }
        return true;
    }

}
