<?php

namespace app\service;

use app\model\goods\Goods;
use app\model\goods\GoodsBrands;

class BrandService
{
    public function getBrandList($where)
    {
        $goodsBrands = new GoodsBrands();
        $list = $goodsBrands->getAllList($where, "*", "sort asc,id asc", '1000')['data']->toArray();
        return dataReturn(0, 'success', $list);
    }

    public function getBrandInfoList($id, $limit, $order)
    {
        $goodsBrands = new GoodsBrands();
        $goodsModel = new Goods();
        $info = $goodsBrands->findOne(['id' => $id])['data']->toArray();

        $goodslist = $goodsModel->field('id,name,slider_image,sales,collects,price,sku,sub_name,moq,stock,original_price')
            ->where(['brand_id' => $id])->order($order)
            ->paginate([
                'list_rows' => $limit,
                'query' => ['id' => $id],
            ]);

        $list = forDate($goodslist);

        return dataReturn(0, 'success', [
            'info' => $info,
            'list' => $list->toArray(),
            'pages' => $list->render(),
        ]);
    }
}
