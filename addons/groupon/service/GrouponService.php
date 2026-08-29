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

use EasyWeChat\MiniApp\Application;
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

        $app = new Application($config);

        $scene = $param['id'];
        $response = $app->createClient()->postJson('wxa/getwxacodeunlimit', [
            'scene' => $scene,
            'width' => 140,
            'page'  => 'pages/groupon/join'
        ]);

        // 保存小程序码到文件
        $qrcodeSrc = App::getRootPath() . 'public' . DS . 'qrcode';
        $fileName = md5($scene) . '.png';
        $content = $response->getBody()->getContents();
        $json = json_decode($content, true);
        if (isset($json['errcode']) && $json['errcode'] != 0) {
            return dataReturn(-5, '生成海报错误，请确认小程序是否发布');
        }

        file_put_contents($qrcodeSrc . DS . $fileName, $content);
        return dataReturn(0, 'success', request()->domain() . '/qrcode/' . $fileName);
    }
}