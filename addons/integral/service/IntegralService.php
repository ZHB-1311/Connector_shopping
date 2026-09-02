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
namespace addons\integral\service;

use addons\integral\model\IntegralActivity;
use app\model\system\WebsiteSlider;
use app\model\user\User;
use app\model\user\UserIntegralLog;

class IntegralService
{
    /**
     * 获取积分商城数据
     * @param array $param
     * @return array
     */
    public function getHomeData(array $param) : array
    {
        // 幻灯数据
        $sliderList = (new WebsiteSlider())->getAllList(['position' => 1])['data'];

        // 积分商品
        $goodsList = (new IntegralActivity())->getPageList(intval($param['limit'] ?? 10) ?: 10, [
            'is_show' => 1,
            'check_status' => 2
        ])['data'];

        return dataReturn(0, 'success', compact('sliderList', 'goodsList'));
    }

    /**
     * 获取积分明细
     * @param array $param
     * @param int $type
     * @return array
     */
    public function getIntegralDetail(array $param, int $type = 1) : array
    {
        if ($type == 1) {
            $userInfo = getUserInfo();
        } else {
            $userInfo = getUserInfoInPlugin();
        }

        // 未登录 / token 失效：返回统一鉴权错误，避免直接 500
        if (empty($userInfo['id'])) {
            return dataReturn(-1, '请先登录');
        }

        $limit = intval($param['limit'] ?? 10) ?: 10;
        $list = (new UserIntegralLog())->getPageList($limit, ['user_id' => $userInfo['id']])['data'];

        $userInfo = (new User())->findOne(['id' => $userInfo['id']])['data'];
        $integral = empty($userInfo) ? 0 : $userInfo['integral'];

        return dataReturn(0, 'success', compact('list', 'integral'));
    }
}