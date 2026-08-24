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
use app\model\goods\GoodsBrands;
use app\model\goods\GoodsCate;
use app\model\goods\GoodsCateRelation;
use app\model\goods\GoodsRule;
use app\model\goods\GoodsRuleTpl;
use app\model\seller\Seller;
use think\db\exception\DataNotFoundException;
use think\db\exception\DbException;
use think\db\exception\ModelNotFoundException;
use think\db\Query;
use think\model\Collection;

class BrandsService
{

    /**
     * 分类列表
     * @param int $cateId
     * @param int $level
     * @param int $limit
     * @param string $sortPrice
     * @return array|string
     */

    public function getCateList(int $cateId, int $level, int $limit, string $sortPrice)
    {

        // 该分类信息
        $cateModel = new GoodsCate();
        $goodsCateRelation = new GoodsCateRelation();
        $goodsModel = new Goods();
        $brand = new GoodsBrands();
        $firstLevelCateList = $goodsCateRelation->field('r.cate_id,c.id,c.name,c.bmount')->alias('r')
            ->join([$goodsModel->getTable() => 'g'], 'g.id = r.goods_id')
            ->join([$brand->getTable() => 'b'], 'b.id =g.brand_id')
            ->join([$cateModel->getTable() => 'c'], 'r.cate_id=c.id')
            ->where(['b.id' => $cateId,'c.pid'=>0,'g.isbrand'=>1])
            ->group('c.id')
            ->select();


        $cateInfo = $brand->findOne(['id' => $cateId], 'id,name , seo_title,seo_desc,seo_keywords,amount')['data'];


        //过滤属性
        $plist = $this->proFilterb($cateId, '');
        //+供应商

        $gslist = $this->sellerGet($cateId, $goodsModel, $goodsCateRelation);

        //+品牌
        $gblist = $this->brandGet($cateId, $goodsModel, $goodsCateRelation);


        if ($plist) {
            $arrlist = @json_decode($plist['data']['value'], true);
            if (!$arrlist) {
                $arrlist = [];
            }
        }


        $goodsCateId = $cateId;


        $oneNum = $brand->where(['id' => $goodsCateId])->value('amount');


        $secondLevelCateList = $brand->getAllList([
            'status' => 1,
        ], 'id,name,amount')['data'];


        // 关联的商品信息
        $goodsModel = new Goods();

        $goodsIdsList = (new GoodsCateRelation())->getAllList(['cate_id' => $goodsCateId])['data'];
        if (!empty($goodsIdsList)) {
            $goodsIds = [];
            foreach ($goodsIdsList as $vo) {
                $goodsIds[] = $vo['goods_id'];
            }

            $where[] = ['id', 'in', array_unique($goodsIds)];
        }
        $where[] = ['is_del', '=', 2];
        $where[] = ['is_show', '=', 1];
        $where[] = ['isbrand', '=', 1];

        $order = 'id desc';
        if (!empty($sortPrice)) {
            $order = 'price ' . $sortPrice;
        }

        $goodsList = $goodsModel->field('id,name,slider_image,sales,collects,price,sku,sub_name,moq')->where($where)->order($order)
            ->paginate([
                'list_rows' => $limit,
                'query' => [
                    'p_s' => $sortPrice
                ],
            ])->each(function ($item) {
                $item->slider_image = json_decode($item->slider_image, true)['0'];
            });

        $count = count($goodsList);


        return dataReturn(0, 'success', [
            'cate_id' => $goodsCateId,
            'cid' => $cateId,
            'first_cate_list' => $firstLevelCateList,
            'second_level_cate_list' => $secondLevelCateList,
            'goods_list' => $goodsList->toArray(),
            'pages' => $goodsList->render(),
            'level' => $level,
            'price_type' => $sortPrice,
            'search' => '',
            'cateInfo' => $cateInfo,
            'arrlist' => $arrlist,
            'count' => $count,
            'oneNum' => $oneNum,


        ]);
    }

    /**
     * 分类页过滤
     * @param int $cateId
     * @param string $string
     * @return array
     */
    public function proFilter(int $cateId, string $string): array

    {

        $goodsRuleTplModel = new goodsRuleTpl();
        $where[] = ['csid', 'like', '%*' . $cateId . ',%'];

        $un = $goodsRuleTplModel->findOne($where, '*');


        return $un;


    }

    /**
     * 分类列表
     * @param int $cateId
     * @param int $level
     * @param int $limit
     * @param string $sortPrice
     * @return array|string
     */
    public function getOneCateList(int $cateId)
    {

        // 该分类信息
        $cateModel = new GoodsCate();
        $brand = new GoodsBrands();
        $goodsCateRelation = new GoodsCateRelation();


        if ($cateId == 0) {

            $blist = $brand->getAllList([
                'status' => 1,
            ], 'code,id,name,enname,amount', 'amount desc');

            $slist = $this->groupByCodePrefix($blist['data']);

            $alllist = $cateModel->getAllList([
                'status' => 1,

            ], 'id,name,pid,bmount', 'bmount desc')['data'];

            $cclist = $alllist->toArray();


            $blist = $this->buildCategoryTree($cclist, 0);
            $bmount = $brand->where([
                'status' => 1,
            ])->sum('amount');


            return dataReturn(0, 'success', [
                'list' => $blist,
                'slist' => $slist,
                'amount' => $bmount,
                'cid' => 0,
                'level' => 1,
            ]);

        } else {

            $cateInfo = $cateModel->findOne(['id' => $cateId], 'id,name,pid,level')['data']->toArray();

            $alllist = $cateModel->getAllList([
                'status' => 1,
                'pid' => $cateId
            ], 'id,name,pid,bmount', 'bmount desc')['data'];

            $cclist = $alllist->toArray();


            $array = [];
            $array[0] = $cateInfo;

            $array[0]['children'] = $cclist;


            //   $blist =   $this->buildCategoryTree($cclist, 0);


            return dataReturn(0, 'success', [
                'list' => $array,
                'cid' => $cateId,
                'level' => 1,
            ]);


        }


    }


    /**
     * 分类列表
     * @param int $cateId
     * @param int $level
     * @param int $limit
     * @param string $sortPrice
     * @return array|string
     */
    public function getBrandList(int $cateId)
    {

        // 该分类信息
        $cateModel = new GoodsCate();
        $brand = new GoodsBrands();
        $goodsCateRelation = new GoodsCateRelation();


        if ($cateId == 0) {

            $blist = $brand->getAllList([
                'status' => 1,
            ], 'code,id,name,enname,amount', 'amount desc');

            $slist = $this->groupByCodePrefix($blist['data']);

            $alllist = $cateModel->getAllList([
                'status' => 1,
            ], 'id,name,pid,bmount', 'bmount desc')['data'];

            $cclist = $alllist->toArray();
            $blist = $this->buildCategoryTree($cclist, 0);
            $bmount = $brand->where([
                'status' => 1,
            ])->sum('amount');


            return dataReturn(0, 'success', [
                'list' => $blist,
                'slist' => $slist,
                'amount' => $bmount,
                'cid' => 0,
                'level' => 1,
            ]);

        } else {

            $cateInfo = $cateModel->findOne(['id' => $cateId], 'id,name,pid,level')['data']->toArray();

            $alllist = $cateModel->getAllList([
                'status' => 1,
                'pid' => $cateId
            ], 'id,name,pid,bmount', 'bmount desc')['data'];

            $cclist = $alllist->toArray();


            $array = [];
            $array[0] = $cateInfo;

            $array[0]['children'] = $cclist;


            //   $blist =   $this->buildCategoryTree($cclist, 0);


            return dataReturn(0, 'success', [
                'list' => $array,
                'cid' => $cateId,
                'level' => 1,
            ]);


        }


    }

    /**
     * @param $categories //分类数组
     * @param $parentId //父id
     * @return array
     *
     */

    private function buildCategoryTree($categories, $parentId)
    {
        $branch = [];

        foreach ($categories as $category) {
            if ($category['pid'] == $parentId) {
                $children = $this->buildCategoryTree($categories, $category['id']);
                if ($children) {
                    $category['children'] = $children;
                }
                $branch[] = $category;
            }
        }

        return $branch;
    }

    /**
     * 搜索
     * @param string $search
     * @param int $limit
     * @return array
     */
    public function searchGoods(string $search, int $limit): array
    {
        // 关联的商品信息
        $goodsModel = new Goods();
        $where[] = ['name', 'like', '%' . $search . '%'];
        $where1[] = ['sku', 'like', '%' . $search . '%'];
        $where[] = ['is_del', '=', 2];
        $where[] = ['is_show', '=', 1];


        $goodsList = $goodsModel->field('id,name,slider_image,sales,collects,price,sku,sub_name,moq')
            ->where($where)
            ->whereOr($where1)
            ->paginate([
                'list_rows' => $limit,
                'var_page' => 'page',
                'query' => request()->param()
            ])->each(function ($item) {

                if (isset($item->slider_image)) {
                    $item->slider_image = @json_decode($item->slider_image, true)['0'];
                }

            });


        $count = count($goodsList);

        return dataReturn(0, 'success', [
            'cate_id' => 0,
            'first_cate_list' => [],
            'second_level_cate_list' => [],
            'goods_list' => $goodsList->toArray(),
            'pages' => $goodsList->render(),
            'level' => 0,
            'price_type' => '',
            'count' => $count,
            'search' => $search,
            'cateInfo' => [
                'id' => 0,
                'name' => $search
            ],
        ]);
    }

    /**
     * 过滤属性
     * @param $cid
     * @param $string
     * @return array
     * @throws DbException
     */
    public function matchAttr($cateId, $string, $orderBy, $limit)
    {

        $ay = array();
        $goodsRuleModel = new GoodsRule();
        $goodsModel = new Goods();
        $goodsCateRelationModel = new GoodsCateRelation();


        $gids = $goodsCateRelationModel->field('cateRelation.goods_id,rule.item0,rule.item1,rule.item2,rule.item3,rule.item4,rule.item5,rule.item6,rule.item7,rule.item8,rule.seller_id,rule.brand_id')
            ->alias('cateRelation')
            ->join([$goodsModel->getTable() => 'goods'], 'cateRelation.goods_id=goods.id')
            ->join([$goodsRuleModel->getTable() => 'rule'], 'goods.id=rule.goods_id  ')
            ->where("cateRelation.cate_id = $cateId and goods.isbrand = 1 ")
            ->where($string)
            ->select();


        $goodslist = $goodsCateRelationModel->alias('cateRelation')
            ->join([$goodsModel->getTable() => 'goods'], 'cateRelation.goods_id=goods.id')
            ->join([$goodsRuleModel->getTable() => 'rule'], 'goods.id=rule.goods_id  ')
            ->where("cateRelation.cate_id = $cateId  and goods.isbrand = 1  ")
            ->where($string)
            ->order($orderBy)
            ->paginate([
                'list_rows' => $limit,
                'query' => [
                    'id' => $cateId
                ],

            ]);


        $goodslist = $this->forDate($goodslist);


        $count = $goodslist->total();


        $gslist = $this->sellerGet($cateId, $goodsModel, $goodsCateRelationModel);


        //+品牌
        $gblist = $this->brandGet($cateId, $goodsModel, $goodsCateRelationModel);


        $plist = $this->proFilter($cateId, '');
        if (isset($plist)) {
            $arrlist = @$plist['data']['value'];
        } else {
            $arrlist = [];
        }
        $alist = json_decode($arrlist, true);


        $ay = $gids->toArray();


        $sellerModel = new Seller();
        $gs = $this->selleBrandGet($gslist, $sellerModel, 'seller_id', $ay, 0);


        $goodsBrandsModel = new GoodsBrands();
        $gb = $this->selleBrandGet($gblist, $goodsBrandsModel, 'brand_id', $ay, 1);
        if ($alist) {
            foreach ($alist as $k => $v) {
                $it = 'item' . $k;
                foreach ($ay as $ks => $vs) {
                    $clist[$ks] = $vs[$it];

                }

                if (isset($clist)) {
                    $key = array_values(array_unique(array_filter($clist)));
                    foreach ($v as $ks1 => $vs1) {
                        if ($ks1 == 'item') {
                            $alist[$k][$ks1] = $key;
                        }
                    }

                }


            }
        }


        return dataReturn(0, 'success', [
            'list' => $goodslist,
            'count' => $count,
            'arrlist' => $alist,
            'gslist' => $gs,
            'gblist' => $gb
        ]);

    }

    public function getCateGoods($cateId, $limit, $orderBy, $search, $whe)
    {

        $cateModel = new GoodsCate();
        $goodsCateRelation = new GoodsCateRelation();
        $goodsModel = new Goods();
        $gooosRuleModel = new GoodsRule();
        $goodsRule = new GoodsRule();
        $brand = new GoodsBrands();
        $where[] = ['goods.is_del', '=', 2];
        $where[] = ['goods.is_show', '=', 1];
        $where[] = ['goods.isbrand', '=', 1];
        if ($whe) {
            $where[] = $whe;
        }


        if ($search) {
            $where[] = ['goods.id', 'in', $search];
        }

        if ($cateId == 0) {   //全部产品

            $goodslist = $goodsCateRelation->alias('cateRelation')
                ->join([$goodsModel->getTable() => 'goods'], 'cateRelation.goods_id=goods.id')
                ->join([$gooosRuleModel->getTable() => 'rule'], 'goods.id=rule.goods_id')
                ->where("cateRelation.cate_id  > 0 ")
                ->where($where)
                ->order($orderBy)
                ->group('cateRelation.goods_id')
                ->paginate([
                    'list_rows' => $limit,
                ]);

        } else {
            $goodslist = $goodsCateRelation->field('b.name as uuname,goods.*,cateRelation.*')->alias('cateRelation')
                ->join([$goodsModel->getTable() => 'goods'], 'cateRelation.goods_id=goods.id')
                ->join([$gooosRuleModel->getTable() => 'rule'], 'goods.id=rule.goods_id')
                ->join([$brand->getTable()=>'b'],'b.id = goods.brand_id')
                ->where("b.id = $cateId and goods.isbrand = 1 ")
                ->where($where)
                ->group('goods.id')
                ->order($orderBy)
                ->paginate([
                    'list_rows' => $limit,
                    'query' => [
                        'id' => $cateId
                    ],

                ]);

        }



        $goodslist = $this->forDate($goodslist);




        $gslist = $this->sellerGet($cateId, $goodsModel, $goodsCateRelation);

        //+品牌
        $gblist = $this->brandGet($cateId, $goodsModel, $goodsCateRelation);


        $plist = $this->proFilter($cateId, '');
        if ($plist) {
            $arrlist = @$plist['data']['value'];
        }
        $alist = json_decode($arrlist, true);


        if ($goodslist) {
            return dataReturn(0, 'success', [
                'list' => $goodslist,
                'arrlist' => $alist,
                'gblist' => $gblist->toArray(),
                'gslist' => $gslist->toArray(),
            ]);
        }


    }


    function forDate($goodslist)
    {
        foreach ($goodslist as $k => $v) {
            if (isset(json_decode($v['slider_image'], true)[0])) {
                $goodslist[$k]['slider_image'] = json_decode($v['slider_image'], true)['0'];
            }


            $listprice = json_decode($v['listprice'], true);

            $listp = [];

            if (isset($listprice)) {
                foreach ($listprice as $ks => $vs) {

                    if ($vs['price'] > 0) {
                        $listp[$ks] = $vs;
                    }

                }

            }

            $goodslist[$k]['listprice'] = $listp;


        }
        return $goodslist;
    }

    /** 获取商家列表
     * @param $cateId
     * @param $goodsModel
     * @param $goodsCateRelation
     * @return Seller[]|array|\think\Collection|Query[]|Collection
     * @throws DbException
     * @throws DataNotFoundException
     * @throws ModelNotFoundException
     */
    function sellerGet($cateId, $goodsModel, $goodsCateRelation)
    {
        $sellerModel = new Seller();


        $gslist = $sellerModel->alias('brand')
            ->field('brand.id,brand.name ')
            ->join([$goodsModel->getTable() => 'goods'], 'brand.id=goods.seller_id')
            ->join([$goodsCateRelation->getTable() => 'cate'], 'cate.cate_id=' . $cateId . ' and cate.goods_id = goods.id ')
            ->where(['brand.status' => 1])
            ->group('brand.id')
            ->select()->each(function ($item) {
                $item->name = mb_substr($item->name, 0, 1, 'UTF-8') . '**' . mb_substr($item->name, -1, 1, 'UTF-8');
            });
        return $gslist;
    }

    /** 获取品牌
     * @param $cateId
     * @param $goodsModel
     * @param $goodsCateRelation
     * @return GoodsBrands[]|array|\think\Collection|Query[]|Collection
     * @throws DbException
     * @throws DataNotFoundException
     * @throws ModelNotFoundException
     */
    function brandGet($cateId, $goodsModel, $goodsCateRelation)
    {
        $goodsBrandsModel = new GoodsBrands();

        $gblist = $goodsBrandsModel->alias('brand')
            ->field('brand.id,brand.name,brand.enname')
            ->join([$goodsModel->getTable() => 'goods'], 'brand.id=goods.brand_id')
            ->join([$goodsCateRelation->getTable() => 'cate'], 'cate.cate_id=' . $cateId . ' and cate.goods_id = goods.id ')
            ->where(['brand.status' => 1])
            ->group('brand.id')
            ->select();
        return $gblist;

    }

    function selleBrandGet($gslist, $goodsBrandsModel, $s, $ay, $name)
    {
        foreach ($gslist->toArray() as $k => $v) {

            foreach ($ay as $ks => $vs) {
                $slist[$ks] = $vs[$s];
            }
            if (isset($slist)) {
                $key = array_values(array_unique(array_filter($slist)));

            }
        }

        $array = [];
        if (isset($key)) {


            foreach ($key as $k => $v) {

                if ($name == 1) {
                    $gb = $goodsBrandsModel->fieLd('name,enname')->find($v);
                    $array[$k]['id'] = $v;
                    $array[$k]['name'] = $gb->name . '/' . $gb->enname;
                } else {
                    $gb = $goodsBrandsModel->fieLd('name')->find($v);
                    $array[$k]['id'] = $v;
                    $array[$k]['name'] = mb_substr($gb->name, 0, 1, 'UTF-8') . '**' . mb_substr($gb->name, -1, 1, 'UTF-8');
                }


            }
        }

        return $array;
    }


    private function groupByCodePrefix($list)
    {
        $grouped = [];
        foreach ($list as $k => $item) {
            $code = $item['code'];

            // 提取首字母并转大写
            $prefix = strtoupper(substr($code, 0, 1));

            // 初始化分组结构（确保 num 和 list 存在）
            if (!isset($grouped[$prefix])) {
                $grouped[$prefix] = [
                    'num' => 0,      // 初始数量为 0
                    'list' => [],      // 初始列表为空
                ];
            }

            // 添加数据到分组列表
            $grouped[$prefix]['list'][] = $item->toArray();

            // 递增该分组的计数
            $grouped[$prefix]['num']++;
        }

        // 按字母顺序排序
        ksort($grouped);

        return $grouped;
    }


    public function getTname($parm)
    {
        $brand = new GoodsBrands();
        $goods = new Goods();
        $cater = new GoodsCateRelation();

        $goods_list = $cater->alias('r')
            ->join([$goods->getTable() => 'g'], 'g.id = r.goods_id')
            ->join([$brand->getTable() => 'b'], 'b.id =g.brand_id')
            ->where(['r.cate_id' => $parm])
            ->group('b.name')
            ->select();
        return $this->groupByCodePrefix($goods_list);


//        if ($parm ) {
//            $list = $seller->field('id,name,code')->whereIn('type_id', $parm)->select();
//        } else {
//            $list = $seller->field('id,name,code')->select();
//        }
//
//        return $this->groupByCodePrefix($list);
    }


    /**
     * 分类页过滤
     * @param int $cateId
     * @param string $string
     * @return array
     */
    public function proFilterb(int $cateId, string $string): array

    {

        $goodsRuleTplModel = new goodsRuleTpl();
        $where[] = ['csid', 'like', '%*' . $cateId . ',%'];

        $un = $goodsRuleTplModel->findOne($where, '*');


        return $un;


    }


}