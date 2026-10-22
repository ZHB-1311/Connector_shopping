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
    public function search(array $param) 
    {
//        $goodsModel = new Goods();
//
//        $where[] = ['is_del', '=', 2];
//        $where[] = ['is_show', '=', 1];
//        $where[] = ['name', 'like', '%' . $param['keywords'] . '%'];
//        $where[] = ['sku', 'like', '%' . $param['keywords'] . '%'];
//        $field = 'id,name,slider_image,sales,price,original_price';
//
//        $list = $goodsModel->getPageList($param['limit'], $where, $field);
//
//
//
//        $list['data']->each(function ($item) {
//            $item->pic = json_decode($item['slider_image'], true)['0'];
//            return $item;
//        });
//
     $userInfo = getUserInfo();
        if (!empty($userInfo)) {
            (new UserSearch())->insertOne([
                'user_id' => $userInfo['id'],
                'word' => $param['keywords'],
                'create_time' => now(),
            ]);
        }
     //   return $list;
        $search['search'] =$param['keywords'];

        $cateService = new  CateService();
 
        $data = $cateService->searchGoods($search,60,1);
        

        if(is_int($data)){
      
             return   $data; 
        }

        // 唯一命中：小程序端沿用「返回商品 id」的旧契约（pin 定位只在 PC 前台使用）
        if (isset($data['data']['goods_id'])) {
            return (int) $data['data']['goods_id'];
        }

        $da =[];
        $da['data']  =  $data['data']['goods_list'];
        return   $da;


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