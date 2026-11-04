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

namespace app\api\service;

use app\model\goods\Goods;
use app\model\user\UserSearch;
use app\index\service\CateService;
use app\service\UserSearchService;

class IndexService
{
    /**
     * 获取首页数据
     * @return array
     */
    public function getIndexData()
    {
        $diyData = getConfByType('diy');


    //    print_r(json_decode($diyData['miniapp_home_diy'], true));

        return dataReturn(0, 'success', [
            'diyBg' => json_decode($diyData['miniapp_home_bg_diy'], true),
            'diyData' => json_decode($diyData['miniapp_home_diy'], true)
        ]);
    }

    /**
     * 搜索
     * @param array $param
     * @return array
     */
    // search：小程序/H5 搜索接口，登录用户会把搜索词和「有无结果」标志写入 sp_user_search
    public function search(array $param)
    {
        $keyword = trim((string)($param['keywords'] ?? ''));
        $cateService = new CateService();
        $data = $cateService->searchGoods(['search' => $keyword], 60, 1);

        $userInfo = getUserInfo();
        if (!empty($userInfo)) {
            (new UserSearch())->insertOne([
                'user_id'     => $userInfo['id'],
                'word'        => $keyword,
                'has_result'  => UserSearchService::judgeHasResult($data),
                'create_time' => now()
            ]);
        }

        if (is_int($data)) {
            return $data;
        }
        if (isset($data['data']['goods_id'])) {
            return (int)$data['data']['goods_id'];
        }
        return ['data' => $data['data']['goods_list'] ?? []];
    }

   
   function extractIdFromScript($script) {
    // 正则匹配 id=后面的数字
    preg_match('/id=(\d+)/', $script, $matches);
    
    if (isset($matches[1])) {
        return (int)$matches[1]; // 返回整数类型的ID
    }
    
    return null; // 或返回false
}
   
   
}