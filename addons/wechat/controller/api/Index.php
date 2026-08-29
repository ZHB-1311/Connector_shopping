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
namespace addons\wechat\controller\api;

use addons\wechat\model\WechatImageText;
use addons\wechat\model\WechatReply;
use app\BaseController;
use EasyWeChat\OfficialAccount\Application;
use think\facade\Log;

class Index extends BaseController
{
    public function serve()
    {
        $dbConfig = getConfByType('wechat');

        $config = [
            'app_id' => $dbConfig['wechat_appid'],
            'secret' => $dbConfig['wechat_app_secret'],
            'token' => $dbConfig['wechat_token'],
        ];

        $server = (new Application($config))->getServer();

        // 文本消息
        $server->addMessageListener('text', function ($message, $next) {
            return $this->handleMessage($message->Content);
        });

        // 订阅事件
        $server->addEventListener('subscribe', function ($message, $next) {
            $replyModel = new WechatReply();
            $info = $replyModel->findOne(['type' => 1])['data'];
            if (empty($info)) {
                return "欢迎关注";
            }

            return $this->getContentByType($info['msg_type'], $info);
        });

        // 点击菜单事件
        $server->addEventListener('CLICK', function ($message, $next) {
            return $this->handleMessage($message->EventKey);
        });

        // 其余消息类型走默认回复
        foreach (['image', 'voice', 'video', 'shortvideo', 'location', 'link'] as $type) {
            $server->addMessageListener($type, function ($message, $next) {
                return $this->handleDefault();
            });
        }

        return $server->serve()->send();
    }

    /**
     * 消息处理
     * @param $message
     * @return array|string|null
     */
    protected function handleMessage($message)
    {
        try {

            $replyModel = new WechatReply();
            $info = $replyModel->whereRaw('FIND_IN_SET("' . $message . '", key_word)')->where('type', 3)->find();
            if (empty($info)) {
                return $this->handleDefault();
            }

            return $this->getContentByType($info['msg_type'], $info);
        } catch (\Exception $e) {
            Log::error("公众号回复消息异常:" . $e->getMessage());
            return "系统异常";
        }
    }

    /**
     * 处理默认无效回复
     * @return array|string|null
     */
    protected function handleDefault()
    {
        $replyModel = new WechatReply();
        $info = $replyModel->findOne(['type' => 2])['data'];
        if (empty($info)) {
            return "";
        }

        return $this->getContentByType($info['msg_type'], $info);
    }

    /**
     * 根据类型获取内容
     * @param int $msgType
     * @param $param
     * @return array|string|null
     */
    protected function getContentByType(int $msgType, $param)
    {
        // 1:文字消息
        if ($msgType == 1) {
            return $param['content'];
        }

        //  2:图片消息
        if ($msgType == 2) {
            return ['MsgType' => 'image', 'MediaId' => $param['media_id']];
        }

        //  3:图文消息
        if ($msgType == 3) {
            // 查询具体的图文消息
            $imageTextModel = new WechatImageText();
            $info = $imageTextModel->findOne(['id' => $param['image_text_id']])['data'];
            if (empty($info)) {
                return "图文配置异常";
            }

            $config = getConfByType('base');

            return [
                'MsgType' => 'news',
                'ArticleCount' => 1,
                'Articles' => [[
                    'Title' => $info['title'],
                    'Description' => $info['description'],
                    'Url' => $config['h5_domain'] . '/#/pages/article/media?id=' . $info['id'],
                    'PicUrl' => $info['pic']
                ]]
            ];
        }

        //  4:声音消息
        if ($msgType == 4) {
            return ['MsgType' => 'voice', 'MediaId' => $param['media_id']];
        }
    }
}