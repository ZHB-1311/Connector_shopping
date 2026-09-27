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

namespace app\index\service;

use app\model\goods\Goods;
use app\model\goods\GoodsCate;
use app\model\goods\GoodsCateRelation;
use think\facade\Route;
use app\model\goods\GoodsRuleTpl;
use app\model\goods\GoodsRule;
use app\model\goods\GoodsBrands  as goodsBrandsModel;


class BrandService
{


    /**
     * @param $where
     * @return array
     */
    public function getBrandList($where)
    {
        $goodsBrands = new goodsBrandsModel();

        $list = $goodsBrands->getAllList($where, "*", "sort asc , id asc",'1000')['data']->toArray();

        return dataReturn(0, 'success',  $list );
     }

    /**
     * @param $where
     * @param $limit
     * @return array
     */

     public function getBrandInfoList($id,$limit,$order){
         $goodsBrands = new goodsBrandsModel();
         $goodsModel = new Goods();
         $brandInfo = $goodsBrands->findOne(['id'=>$id])['data'];
         if (empty($brandInfo)) {
             return dataReturn(-1, '品牌不存在或已删除');
         }
         $info = $brandInfo->toArray();



         $goodslist = $goodsModel->field('id,name,slider_image,logoimg,sales,collects,price,sku,sub_name,moq,stock,original_price,listprice')->where(['brand_id'=>$id])->order($order)
             ->paginate([
                 'list_rows' => $limit,
                 'query' => [
                     'id' => $id
                 ],

             ]) ;

         $list =  forDate($goodslist);

         // 阶梯价 key 重排，避免被过滤后变成 JSON 对象
         foreach ($list as $k => $v) {
             if (isset($v['listprice']) && is_array($v['listprice'])) {
                 $list[$k]['listprice'] = array_values($v['listprice']);
             }
         }

         return dataReturn(0, 'success',  [
             'info'=>$info,
             'list'=>$list->toArray(),
             'pages' => $list->render(),

         ]);

     }






}