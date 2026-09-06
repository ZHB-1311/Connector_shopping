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
namespace addons\groupon\service;

use EasyWeChat\Factory;
use EasyWeChat\Kernel\Http\StreamResponse;
use think\facade\App;

class GrouponService
{
    /**
     * 拼团活动超时处理
     * @param int $grouponOrderId
     * @return array
     */
    public function overdue(int $grouponOrderId) : array
    {
        return dataReturn(0);
    }

    /**
     * 生成海报
     * @param array $param
     * @return array
     */
    public function getQrcode(array $param): array
    {
        $appConfig = getConfByType('miniapp');
        $config = [
            'app_id' => $appConfig['miniapp_app_id'],
            'secret' => $appConfig['miniapp_app_secret']
        ];

        $app = Factory::miniProgram($config);

        $scene = $param['id'];
        $response = $app->app_code->getUnlimit($scene, [
            'width' => 140,
            'page'  => 'pages/groupon/join'
        ]);

        // 保存小程序码到文件
        if ($response instanceof StreamResponse) {
            $qrcodeSrc = App::getRootPath() . 'public' . DS . 'qrcode';
            $fileName = md5($scene) . '.png';
            $response->save($qrcodeSrc, $fileName);
            return dataReturn(0, 'success', request()->domain() . '/qrcode/' . $fileName);
        }

        if (isset($response['errcode'])) {
            return dataReturn(-5, '生成海报错误，请确认小程序是否发布');
        }

        return dataReturn(0);
    }
}