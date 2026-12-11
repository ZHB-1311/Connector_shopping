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

namespace addons\diy\controller\admin;

use app\common\model\system\SysSetting;
use app\PluginBaseController;
use think\facade\View;

class Diy extends PluginBaseController
{
    public function index()
    {
        $data = getConfByType('diy');
        $components = [];
        if (!empty($data['miniapp_home_diy'])) {
            $decoded = json_decode($data['miniapp_home_diy'], true);
            if (is_array($decoded)) {
                $components = $decoded;
            }
        }

        return jsonReturn(0, 'success', [
            'list' => [[
                'id' => 1,
                'name' => '小程序首页',
                'create_time' => '',
                'components' => $components
            ]]
        ]);
    }

    /**
     * 设置diy数据
     */
    public function edit()
    {
        $settingModel = new SysSetting();
        if (request()->isPost()) {
            $data = input('post.data');
            if ($data !== null) {
                $settingModel->updateByWhere(['value' => json_encode($data)], ['key' => 'miniapp_home_diy']);
            }
            $bg = input('post.bg');
            if ($bg !== null) {
                $settingModel->updateByWhere(['value' => json_encode($bg)], ['key' => 'miniapp_home_bg_diy']);
            }
            return jsonReturn(0, '保存成功');
        }

        if (input('param.act') === 'del') {
            return jsonReturn(0, '删除成功');
        }

        $data = getConfByType('diy');
        return jsonReturn(0, 'success', $data);
    }

    public function preview()
    {
        $data = getConfByType('diy');
        return jsonReturn(0, 'success', $data);
    }

    /**
     * 主题风格设置
     */
    public function theme()
    {
        $settingModel = new SysSetting();
        if (request()->isPost()) {

            return $settingModel->updateByWhere(['value' => input('post.theme')], ['key' => 'miniapp_home_theme']);
        }

        if (request()->isGet()) {
            $data = getConfByType('diy');
            return jsonReturn(0, 'success', $data);
        }
    }

    /**
     * 分类风格
     */
    public function cate()
    {
        $settingModel = new SysSetting();
        if (request()->isPost()) {

            return $settingModel->updateByWhere(['value' => input('post.cate_style')], ['key' => 'cate_style']);
        }

        if (request()->isGet()) {
            $data = getConfByType('diy');
            return jsonReturn(0, 'success', $data);
        }
    }
}