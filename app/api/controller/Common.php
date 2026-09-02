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
namespace app\api\controller;

use app\BaseController;
use app\service\GoodsService;
use think\facade\Filesystem;
use utils\SparkTools;

class Common extends BaseController
{
    public function initialize()
    {
        crossDomain();
    }

    /**
     * 发送登录短信
     */
    public function sendMsg()
    {
        $phone = input('post.phone');
        $type = input('post.type', 'login_sms_code');

        $res = SparkTools::sendSms(['phone' => $phone, 'type' => $type]);
        if ($res['code'] != 0) {
            return json($res);
        }

        // 开发态降级：短信未配置时把验证码回显，便于联调
        if (!empty($res['data']['dev_code'])) {
            $res['msg'] = '短信服务商未配置，开发态验证码：' . $res['data']['dev_code'];
        } else {
            $res['msg'] = '短信发送成功';
        }

        return json($res);
    }

    /**
     * 上传
     */
    public function uploadFile()
    {
        $file = request()->file('file');
        
        // 上传到本地服务器
        try {

            // 存到本地
            $saveName = Filesystem::disk('public')->putFile('api', $file);
            $url = request()->domain() . '/storage/' . $saveName;
            $url = str_replace('\\', '/', $url);
            $storeWay = getConfByType('store')['store_way'];

            // 检测文件后缀
            $ext = $file->getOriginalExtension();
            $ext = strtolower($ext);
            if (strstr($ext, 'php')) {
                unlink(app()->getRootPath() . 'public/storage/' . $saveName);
                return json(['code' => -4, 'data' => [], 'msg' => '文件类型错误']);
            }

            $filePath = app()->getRootPath() . 'public/storage/' . $saveName;
            if (!checkIllegal($filePath)) {
                unlink($filePath);
                return json(['code' => -4, 'data' => [], 'msg' => '错误的图片类型']);
            }

            if ($storeWay != 'local') {
                $url = SparkTools::storeOSS($storeWay, $file, $saveName);
            }

        } catch (\Exception $e) {
            return json(['code' => -1, 'data' => [], 'msg' => $e->getMessage()]);
        }

        return json(['code' => 0, 'data' => ['url' => $url], 'msg' => 'upload success']);
    }

    /**
     * 图片转base64
     */
    public function changeImg()
    {
        $src = input('param.path');

        return json(SparkTools::image2Base64($src));
    }
    /**
     * 猜你喜欢
     */
    public function userLike(GoodsService $service)
    {
        return json($service->guessYouLike(input('post.')));
    }
}