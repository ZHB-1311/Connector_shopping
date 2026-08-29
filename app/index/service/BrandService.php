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
         $info = $goodsBrands->findOne(['id'=>$id])['data']->toArray();



         $goodslist = $goodsModel->field('id,name,slider_image,sales,collects,price,sku,sub_name,moq,stock,original_price')->where(['brand_id'=>$id])->order($order)
             ->paginate([
                 'list_rows' => $limit,
                 'query' => [
                     'id' => $id
                 ],

             ]) ;

         $list =  forDate($goodslist);

         return dataReturn(0, 'success',  [
             'info'=>$info,
             'list'=>$list->toArray(),
             'pages' => $list->render(),

         ]);

     }






}