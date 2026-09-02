<?php
namespace app\middleware;

/**
 * 后台统一鉴权中间件
 *
 * 背景：各 admin 控制器各自调用 getJWT() 后再取下标，未登录时会因
 * "Undefined array key" 抛异常而返回 500（如 /admin/shipping/index）。
 * 这里在应用入口统一拦截，未登录 / token 失效时返回统一的 401 JSON。
 *
 * 说明：全局中间件早于路由解析执行，因此不能依赖 $request->controller()，
 * 直接按 pathinfo 首段判断。
 */
class AdminAuth
{
    // 不需要登录的控制器（小写）
    protected array $publicController = ['login'];

    public function handle($request, \Closure $next)
    {
        $segments = array_values(array_filter(explode('/', (string)$request->pathinfo()), 'strlen'));

        // 仅作用于 admin 应用（URL 以 /admin 开头）
        if (($segments[0] ?? '') !== 'admin') {
            return $next($request);
        }

        $controller = strtolower($segments[1] ?? 'index');
        if (in_array($controller, $this->publicController, true)) {
            return $next($request);
        }

        $userInfo = getJWT(getHeaderToken());
        if (empty($userInfo['id'])) {
            return json(['code' => 401, 'data' => [], 'msg' => '登录过期，请重新登录']);
        }

        return $next($request);
    }
}
