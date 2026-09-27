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

use addons\coupon\service\CouponService;
use app\model\goods\Goods;
use app\model\goods\GoodsBrands;
use app\model\goods\GoodsCate;
use app\model\goods\GoodsCateRelation;
use app\model\goods\GoodsRuleItem;
use app\model\goods\GoodsRuleTpl;
use app\model\goods\GoodsRuleValue;
use app\model\seller\Seller;
use app\model\system\Purchase;
use app\model\system\Supply;
use app\service\UserService;
use think\db\exception\DataNotFoundException;
use think\db\exception\DbException;
use think\db\exception\ModelNotFoundException;
use think\db\Query;
use think\facade\Db;
use think\Model;
use think\model\Collection;
use app\model\system\WebsiteHot;

class CateService
{

    public $shudi = [['id' => 1, 'name' => '国际'], ['id' => 2, 'name' => '中国大陆'], ['id' => 3, 'name' => '中国台湾']];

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

        $firstLevelCateList = $cateModel->getAllList([
            'status' => 1,
            'pid' => 0
        ], 'id,name,level')['data'];


        $cateInfo = $cateModel->findOne(['id' => $cateId], 'id,name,pid,level,seo_title,seo_desc,seo_keywords,amount')['data'];
        $pid = $cateInfo['pid'] == 0 ? $cateInfo['id'] : $cateInfo['pid'];

        $oneNum = $goodsCateRelation->where(['cate_id' => $pid])->count('id');

        //过滤属性
        $plist = $this->proFilter($cateId, '');

        //+供应商

        $gslist = $this->sellerGet($cateId, $goodsModel, $goodsCateRelation);

        //+品牌
        $gblist = $this->brandGet($cateId, $goodsModel, $goodsCateRelation);


        // 属地

        $shudi = $this->shudiGet($cateId, $goodsModel, $goodsCateRelation);


        //全部供应商无产品
        $allseller =   $this->allSeller($cateId);

        $arrlist = [];
        if ($plist) {
            $arrlist = $plist['items'];
        }


        if ($level == 2) {
            $goodsCateId = $cateId;
            $cateInfo = $cateModel->findOne(['id' => $cateInfo['pid']], 'id,name,pid,seo_title,seo_desc,seo_keywords')['data'];
            $seo = $cateModel->findOne(['id' => $cateId], 'id,name,pid,seo_title,seo_desc,seo_keywords')['data'];


        } else {


            if ($cateInfo['pid'] === 0 && $cateInfo['level'] == 1) {     //产品位于顶级分类下
                $goodsCateId = $cateInfo['id'];

            } else {
                $goodsCateId = $cateModel->field('id')->where([
                    'pid' => $cateId,
                    'status' => 1
                ])->order('sort asc')->findOrEmpty()->id;
            }

        }


        $secondLevelCateList = $cateModel->getAllList([
            'status' => 1,
            'pid' => $cateInfo['id'],

        ], 'id,name', 'sort asc')['data'];

        if (!empty($secondLevelCateList)) {
            foreach ($secondLevelCateList as $ks => $vo) {
                $nmu = $goodsCateRelation->where(['cate_id' => $vo['id']])->count('id');
                $secondLevelCateList[$ks]['num'] = $nmu;
            }

        }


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
        $where[] = ['is_open', '=', 0];

        $order = 'id desc';


        $goodsList = $goodsModel->field('id,name,slider_image,logoimg,sales,collects,price,sku,sub_name,moq,bzs,bzdw')->where($where)->order($order)
            ->paginate([
                'list_rows' => $limit,
                'query' => [
                    'p_s' => $sortPrice
                ],
            ])->each(function ($item) {
                $item->slider_image = goods_display_img($item->logoimg ?? '', $item->slider_image);
            });

        $count = $goodsList->total();
        $goodsList = $this->forDate($goodsList);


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
            'gblist' => $gblist->toArray(),
            'gslist' => $gslist,
            'shudi' => $shudi,
            'seo' => $seo ?? [],
            'allseller'=>$allseller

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
        // 获取规格模板信息
        $ruleTpl = GoodsRuleTpl::where('cid', $cateId)->find();

        if (!$ruleTpl) {
            $pid = GoodsCate::where('id', $cateId)->value('pid');
            $ruleTpl = $pid != 0 ? GoodsRuleTpl::where('cid', $pid)->find() : null;
            if (!$ruleTpl) {
                return [];
            }
        }

        // 获取规格项和规格值
        $items = GoodsRuleItem::with(['values' => function ($query) {
            $query->order('sort_order asc, id asc');
        }])
            ->where('rule_tpl_id', $ruleTpl['id'])
            ->order('sort_order asc, id asc')
            ->select();



        // 格式化数据
        $ruleData = $ruleTpl->toArray();



        $ruleData['items'] = $items->toArray();

        return $ruleData;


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

        $uid = session('home_user_id');

        if($uid > 0 ) {
            $gslist = $sellerModel->alias('brand')
                ->field('brand.id,brand.name ')
                ->join([$goodsModel->getTable() => 'goods'], 'brand.id=goods.seller_id')
                ->join([$goodsCateRelation->getTable() => 'cate'], 'cate.cate_id=' . $cateId . ' and cate.goods_id = goods.id ')
                ->where(['brand.status' => 1])
                ->group('brand.id')
                ->select()->each(function ($item) {
                    //  $item->name = mb_substr($item->name, 0, 1, 'UTF-8') . '**' . mb_substr($item->name, -1, 1, 'UTF-8');
                })->toArray();
        }else{
            $gslist =[];
        }


        return $gslist;
    }


    public function allSeller($cate_id)
    {
        $seller = new Seller();
        $list = [];

        // 先尝试解析是否为JSON格式
        $decoded = json_decode($cate_id, true);

        if (is_array($decoded)) {
            // 处理 [[1],[7]] 这样的格式，提取所有数字
            $cateIds = [];
            array_walk_recursive($decoded, function($value) use (&$cateIds) {
                if (is_numeric($value)) {
                    $cateIds[] = $value;
                }
            });

            if (!empty($cateIds)) {
                // 使用IN查询
                $list = $seller->where('cate_id', 'in', $cateIds)->select();
            }
        } elseif (is_numeric($cate_id)) {
            // 处理单个数字
            $list = $seller->where('cate_id', $cate_id)->select();
        }

        // 如果没有匹配到任何商户，返回空数组
        if (empty($list)) {
            return [];
        }

        // 筛选出没有产品的商家
        $result = [];
        foreach ($list as $k => $v) {
            $hasProduct = Db::name('goodsCateRelation')
                ->where('seller_id', $v['id'])
                ->field('seller_id')
                ->find();

            // 如果没有找到记录，说明该商家没有产品
            if (!$hasProduct) {
                $result[] = $v;
            }
        }

        return $result;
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

    function shudiGet($cateId, $goodsModel, $goodsCateRelation)
    {
        $shudiData = $this->shudi;

        // 直接按分类关联聚合 shudi，避免先把整分类 goods_id 全捞出来再 IN 查询
        $shudiIds = $goodsModel->alias('g')
            ->join([$goodsCateRelation->getTable() => 'cate'], 'cate.goods_id = g.id')
            ->where('cate.cate_id', $cateId)
            ->where('g.shudi', '>', 0)
            ->group('g.shudi')
            ->column('g.shudi');

        if (empty($shudiIds)) {
            return [];
        }

        // Filter shudi data to only include IDs found in goods
        $result = [];
        foreach ($shudiData as $item) {
            if (in_array($item['id'], $shudiIds)) {
                $result[] = [
                    'id' => $item['id'],
                    'name' => $item['name'],

                ];
            }
        }


        return $result;
    }

    function forDate($goodslist)
    {
        $base =  getConfByType('base');
        $goods = new Goods();
        $seller = new Seller();

        // 批量预取，避免逐条查询导致的 N+1（商品属性 / 商家名 / 同 glm 数量）
        $ids = [];
        $glms = [];
        $sellerIds = [];
        foreach ($goodslist as $v) {
            $gid = !empty($v['goods_id']) ? $v['goods_id'] : ($v['id'] ?? 0);
            if ($gid) {
                $ids[] = $gid;
            }
            if (!empty($v['glm'])) {
                $glms[] = $v['glm'];
            }
            if (!empty($v['seller_id'])) {
                $sellerIds[] = $v['seller_id'];
            }
        }
        $ids = array_values(array_unique($ids));
        $glms = array_values(array_unique($glms));
        $sellerIds = array_values(array_unique($sellerIds));

        $attrsMap = [];
        if ($ids) {
            foreach (Db::name('goods')->whereIn('id', $ids)->column('attrs', 'id') as $gid => $at) {
                $attrsMap[$gid] = json_decode($at ?? '[]', true) ?: [];
            }
        }
        $sellerMap = $sellerIds ? $seller->whereIn('id', $sellerIds)->column('name', 'id') : [];
        $glmMap = $glms
            ? Db::name('goods')->whereIn('glm', $glms)->where('glm', '<>', '')->group('glm')->column('COUNT(*) as c', 'glm')
            : [];

        foreach ($goodslist as $k => $v) {
            $gid = !empty($v['goods_id']) ? $v['goods_id'] : ($v['id'] ?? 0);

            // 商品属性（attrs 已并入 sp_goods）
            $goodslist[$k]['arrs'] = $attrsMap[$gid] ?? [];

            $goodslist[$k]['sellername'] = $sellerMap[$v['seller_id']] ?? '--';


            $goodslist[$k]['shudiv'] = shudi($v['shudi']);

            if (!empty($v['logoimg'])) {
                $goodslist[$k]['slider_image'] = $v['logoimg'];
            } elseif (isset(json_decode($v['slider_image'], true)[0])) {
                $goodslist[$k]['slider_image'] = json_decode($v['slider_image'], true)['0'];
            }
            if (!empty($v['glm'])) {
                $goodslist[$k]['low'] = isset($glmMap[$v['glm']]) ? (int) $glmMap[$v['glm']] : 0;
            } else {
                $goodslist[$k]['low'] = 1;
            }
            $goodslist[$k]['pcode'] = procode($gid);

            //   $listprice =  json_decode($v['listprice'], true) ;

            if (is_string($v['listprice'])) {
                $listprice = json_decode($v['listprice'], true);
            } else {
                $listprice = $v['listprice']; // It's already an array
            }


            $listp = [];
            $xprice = 0;
            if (isset($listprice)) {
                foreach ($listprice as $ks => $vs) {

                    if ($vs['price'] > 0) {
                        $listp[$ks] = $vs;
                        $xprice =    $vs['price'];
                    }

                }


            }

            $nplist =   $goodslist[$k]['listprice'] =$listp?$listp: dataPrice($v);






            if( $xprice>0 ){
                $goodslist[$k]['pricex'] =  $xprice ?? '面议';
            }else{
                $goodslist[$k]['pricex'] = rtrim(sprintf("%.3f", $v['price'] * $base['price10000']),'0.') ?? '面议';
            }



        }


        return $goodslist;
    }

    /**
     * ONLY_FULL_GROUP_BY 兼容：按 glm 归并时，非分组列统一 ANY_VALUE() 取任意一行，
     * 等价 MySQL 5.7 宽松模式下的 GROUP BY glm 行为。
     */
    private function anyGoodsFields()
    {
        static $field = null;
        if ($field !== null) {
            return $field;
        }
        $table = (new Goods())->getTable();
        $cols = Db::query("SHOW COLUMNS FROM `{$table}`");
        $parts = [];
        foreach ($cols as $c) {
            $n = $c['Field'];
            $parts[] = "ANY_VALUE(goods.`{$n}`) AS `{$n}`";
        }
        $parts[] = "ANY_VALUE(goods.`id`) AS `goods_id`";
        $parts[] = "ANY_VALUE(cateRelation.`cate_id`) AS `cate_id`";
        $parts[] = "ANY_VALUE(cateRelation.`cate_pid`) AS `cate_pid`";
        $field = implode(',', $parts);
        return $field;
    }

    /**
     * ONLY_FULL_GROUP_BY 兼容：按 glm 分组时，排序改用 select 中的 ANY_VALUE 别名
     * （去掉 goods. 前缀，直接引用 anyGoodsFields() 生成的同名列）。
     */
    private function anyValueOrder($orderBy)
    {
        return preg_replace('/\bgoods\.([A-Za-z0-9_]+)/', '$1', (string) $orderBy);
    }

    public function getSinfo($cateId)
    {
        //推荐
        $goodsModel = new Goods();
        $GoodsCateRelation = new GoodsCateRelation();

        $rec = $goodsModel->alias('goods')
            ->join([$GoodsCateRelation->getTable() => 'cate'], 'cate.goods_id = goods.id')
            ->where(['cate.cate_id' => $cateId, 'goods.is_recommend' => 1])
            ->limit(10)
            ->select();
        foreach ($rec as $key => $vo) {
            $rec[$key]['img'] = goods_display_img($vo['logoimg'] ?? '', $vo['slider_image']);
        }


        $hotSale = $goodsModel->getLimitList(['is_del' => 2], 10, 'id,name,slider_image,logoimg,price,sales,sku,stock', 'sales desc')['data'];
        foreach ($hotSale as $key => $vo) {
            $hotSale[$key]['img'] = goods_display_img($vo['logoimg'] ?? '', $vo['slider_image']);
        }
        //采购
        $purchase = new Purchase();
        $pwhere[] = ['cate_id', 'like', "%|" . $cateId . "|%"];
        $purchaselist = $purchase->field('id,title')->where($pwhere)->limit(10)->select();

        //供应
        $supply = new Supply();
        $swhere[] = ['cate_id', '=', $cateId];
        $supplylist = $supply->field('id,title')->where($swhere)->limit(10)->select();


        return [
            'rec' => $rec,
            'hotSale' => $hotSale,
            'purchaselist' => $purchaselist,
            'supplylist' => $supplylist
        ];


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
        $goodsCateRelation = new GoodsCateRelation();

        // 实时分类商品数（按关联表统计可见商品，避免依赖静态 amount 字段导致不更新）
        $liveCounts = $this->cateLiveCounts();

        if ($cateId == 0) {

            $alllist = $cateModel->getAllList([
                'status' => 1,
            ], 'id,name,pid,amount', 'sort asc')['data'];

            $cclist = $alllist->toArray();
            foreach ($cclist as &$row) {
                $row['amount'] = $liveCounts[$row['id']] ?? 0;
            }
            unset($row);

            $blist = $this->buildCategoryTree($cclist, 0);

            $amount = 0;
            foreach ($cclist as $row) {
                if ($row['pid'] == 0) {
                    $amount += $row['amount'];
                }
            }


            return dataReturn(0, 'success', [
                'list' => $blist,
                'amount' => $amount,
                'cid' => 0,
                'level' => 1,
            ]);

        } else {

            $cateInfo = $cateModel->findOne(['id' => $cateId], 'id,name,pid,level,seo_title,seo_desc,seo_keywords')['data']->toArray();

            $alllist = $cateModel->getAllList([
                'status' => 1,
                'pid' => $cateId
            ], 'id,name,pid,amount', 'sort asc')['data'];

            $cclist = $alllist->toArray();
            foreach ($cclist as &$row) {
                $row['amount'] = $liveCounts[$row['id']] ?? 0;
            }
            unset($row);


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
     * 实时统计各分类下可见商品数：[cate_id => count]
     */
    private function cateLiveCounts(): array
    {
        try {
            $rows = \think\facade\Db::query(
                "SELECT r.cate_id, COUNT(DISTINCT r.goods_id) AS cnt
                 FROM sp_goods_cate_relation r
                 JOIN sp_goods g ON g.id = r.goods_id AND g.is_show = 1 AND g.is_del = 2
                 GROUP BY r.cate_id"
            );
        } catch (\Throwable $e) {
            return [];
        }

        $map = [];
        foreach ($rows as $r) {
            $map[(int) $r['cate_id']] = (int) $r['cnt'];
        }

        return $map;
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
     * @param array $search
     * @param int $limit
     * @return array
     */
    public function searchGoods($search1, int $limit,$ty=0)
    {
        $search = strtoupper(trim($search1['search']));

        $cid = $search1['cid'] ?? 0;



        // 关联的商品信息
        $goodsModel = new Goods();
        $seller = new Seller();
        $cate = new GoodsCateRelation();
        $goodsCateModel = new GoodsCate();
        
        
     if (preg_match('/^HYC\d{6}$/', $search)) {
         
         
        // 提取数字部分转整数
        $idd = (int) substr($search, 3);
      
        $url = '/index/goods/detail?id=' . $idd;
        echo '<script>window.location.href = "' . $url . '";</script>';
        exit;
    }
         
             
     

        // 先尝试不拆词搜索
        $firstSearchResult = $this->searchWithoutSplit($search, $limit, $goodsModel, $seller,$ty,$cid);

        if ($firstSearchResult && isset($firstSearchResult['data']['seller_id'])) {
            return $firstSearchResult['data']['seller_id'];
        }

        if(is_int($firstSearchResult)){
            return $firstSearchResult;
        }

        // 如果不拆词搜索有结果，直接返回
        if ($firstSearchResult && isset($firstSearchResult['data']['goods_list']) && $firstSearchResult['data']['goods_list']['total'] > 0) {
            return $firstSearchResult;
        }

        // 如果不拆词搜索没有结果，进行拆词搜索
        return $this->searchWithSplit($search, $limit, $goodsModel, $seller, $goodsCateModel, $cid);
    }

    /**
     * 不拆词搜索
     */
    private function searchWithoutSplit($search, $limit, $goodsModel, $seller,$ty,$cid)
    {
        $where = [];
        $where[] = ['goods.name|goods.sku|goods.rsku|goods.osku', 'like', '%' . $search . '%'];
        $where[] = ['goods.is_del', '=', 2];
        $where[] = ['goods.is_show', '=', 1];
        $where[] = ['goods.is_open', '=', 0];
        $where1 =[];


        $uid = session('home_user_id');
        if ($uid > 0) {
            $where1[] = ['seller.name', 'like', '%' . $search . '%'];
  $where1[] = ['seller.name1', 'like', '%' . $search . '%'];
                $c =  $seller->where([['name', 'like', '%' . $search . '%']])->count();
  $c1 =  $seller->where([['name1', 'like', '%' . $search . '%']])->count();
                if($c==1  ){
                    $fname =   $seller->where([['name', 'like', '%' . $search . '%']])->find();
                }elseif($c1==1  ){
                    $fname =   $seller->where([['name1', 'like', '%' . $search . '%']])->find();
                    
                }else{
                    $fname=[];
                }


                if (!$fname) {
                    $fname = [];
                } else {
                    // 如果找到商家，直接返回商家ID（这里需要根据你的业务逻辑调整）
                    return dataReturn(0, 'success', ['seller_id' => $fname['id']]);
                }

        } else {
            $fname = '';
        }



        if($cid > 0){

            $rel = new GoodsCateRelation();
            $goodsQuery = $goodsModel->field('goods.id,goods.name,goods.name as title,goods.slider_image,goods.logoimg,goods.sales,goods.collects,goods.price,goods.sku,goods.sub_name,goods.moq,goods.seller_id,bzs,bzdw')
                ->alias('goods')
                ->leftJoin([$seller->getTable() => 'seller'], 'goods.seller_id=seller.id')
                ->join([$rel->getTable() => 'r'], 'r.goods_id = goods.id')
                ->where($where)
                ->where('r.cate_id', $cid);  // 将分类条件移到WHERE中
            if (!empty($where1)) {
                $goodsQuery->whereOr(function($query) use ($where1, $cid) {
                    foreach ($where1 as $c) {
                        $query->whereOr($c[0], $c[1], $c[2]);
                    }
                    $query->where('r.cate_id', $cid);
                });
            }
            $goodsList = $goodsQuery->group('goods.id')
                ->paginate([
                    'list_rows' => $limit,
                    'var_page' => 'page',
                    'query' => request()->param()
                ])->each(function ($item) {
                    if (isset($item->slider_image)) {
                        $item->slider_image = goods_display_img($item->logoimg ?? '', $item->slider_image);
                    }
                });


        }else{
            $goodsQuery = $goodsModel->field('goods.id,goods.name,goods.name as title,goods.slider_image,goods.logoimg,goods.sales,goods.collects,goods.price,goods.sku,goods.sub_name,goods.moq,goods.seller_id,bzs,bzdw')
                ->alias('goods')
                ->leftJoin([$seller->getTable() => 'seller'], 'goods.seller_id=seller.id')
                ->where($where);
            if (!empty($where1)) {
                $goodsQuery->whereOr(function($query) use ($where1) {
                    foreach ($where1 as $c) {
                        $query->whereOr($c[0], $c[1], $c[2]);
                    }
                });
            }
            $goodsList = $goodsQuery->group('goods.id')
                ->paginate([
                    'list_rows' => $limit,
                    'var_page' => 'page',
                    'query' => request()->param()
                ])->each(function ($item) {
                    if (isset($item->slider_image)) {
                        $item->slider_image = goods_display_img($item->logoimg ?? '', $item->slider_image);
                    }
                });

        }


        foreach ($goodsList as $k => $v) {
            // 对名称中的关键字进行标红处理
            if (!empty($search) && !empty($v['name'])) {
                $goodsList[$k]['name'] = preg_replace(
                    "/(" . preg_quote($search, '/') . ")/i",
                    '<span class="fbg-s" >$1</span>',
                    $v['name']
                );
            } else {
                $goodsList[$k]['name'] = $v['name'];
            }

            // 对SKU中的关键字进行标红处理
            if (!empty($search) && !empty($v['sku'])) {
                $goodsList[$k]['sku'] = preg_replace(
                    "/(" . preg_quote($search, '/') . ")/i",
                    '<span  class="fbg-s">$1</span>',
                    $v['sku']
                );
            } else {
                $goodsList[$k]['sku'] = $v['sku'];
            }
        }

        $goodsList = $this->forDate($goodsList);

        $count = count($goodsList);


        if ($count == 1) {   //直接跳到产品页
            if($ty == 1){
                return  $goodsList[0]['id'];
                exit;
            }else{
                $url = '/index/goods/detail/?id=' . $goodsList[0]['id'];
                echo '<script>window.location.href = "' . $url . '";</script>';
                exit;
            }

        }

        $goodsCateModel = new GoodsCate();

        // 其他分类树逻辑保持不变...
        $allGoodsCateIds = (new GoodsCateRelation())
            ->alias('gcr')
            ->join([$goodsModel->getTable() => 'goods'], 'gcr.goods_id=goods.id')
            ->leftJoin([$seller->getTable() => 'seller'], 'goods.seller_id=seller.id')
            ->join('goods g', 'g.id = gcr.goods_id')
            ->where($where);

        if (!empty($where1)) {
            $allGoodsCateIds->whereOr(function($query) use ($where1) {
                foreach ($where1 as $c) {
                    $query->whereOr($c[0], $c[1], $c[2]);
                }
            });
        }

        $allGoodsCateIds = $allGoodsCateIds->group('gcr.cate_id')
            ->column('gcr.cate_id');

        // 获取完整分类树所需的所有分类（包含父级）
        $fullCateIds = [];
        if (!empty($allGoodsCateIds)) {
            foreach ($allGoodsCateIds as $cateId) {
                // 获取当前分类的所有父级ID
                $parentIds = $this->getParentIds($cateId, $goodsCateModel);
                $fullCateIds = array_merge($fullCateIds, $parentIds, [$cateId]);
            }
            $fullCateIds = array_unique($fullCateIds);
        }

        // 查询完整分类数据
        $fullCates = [];
        if (!empty($fullCateIds)) {
            $fullCates = $goodsCateModel
                ->where('id', 'in', $fullCateIds)
                ->field('id,name,pid')
                ->order('id desc')
                ->select()
                ->toArray();
        }

        // ================ 构建分类树 ================
        $param = request()->param();
        $currentCateId = $param['cid'] ?? 0;
        $cates = $this->buildTree($fullCates, 0, $currentCateId, $goodsCateModel);

 
        return dataReturn(0, 'success', [
            'cate_id' => 0,
            'first_cate_list' => [],
            'second_level_cate_list' => [],
            'goods_list' => $goodsList->toArray(),
            'pages' => $goodsList->render(),
            'level' => 0,
            'price_type' => '',
            'count' => $goodsList->total(),
            'search' => $search,
            'fname' => $fname??'',
            'cateInfo' => [
                'id' => 0,
                'name' => $search
            ],
            'cate_list' => $cates ,
            'search_type' => 'exact' // 标记为精确搜索
        ]);
    }

    /**
     * 拆词搜索
     */
    private function searchWithSplit($search, $limit, $goodsModel, $seller, $goodsCateModel, $cid)
    {

        // 拆词处理：支持空格、逗号、短横线作为分隔符
        $keywords = $this->splitKeywords($search);
        $ture = false;

        $uid = session('home_user_id');
        $ture = $uid > 0;

        // 构建搜索条件
        $where = [];
        $where[] = ['goods.is_del', '=', 2];
        $where[] = ['goods.is_show', '=', 1];
        $where[] = ['goods.is_open', '=', 0];

        $where1 = [];

        // 构建相关性评分字段
        $relevanceField = $this->buildRelevanceField($keywords);

        // 如果有拆词，构建多条件搜索
        if (count($keywords) > 1) {
            $nameConditions = [];
            $skuConditions = [];
            $sellerConditions = [];

            foreach ($keywords as $keyword) {
                if (!empty(trim($keyword))) {
                    $nameConditions[] = ['goods.name', 'like', '%' . trim($keyword) . '%'];
                    // 替代料号 / 原厂料号：搜替代料号等同于搜主料号
                    $nameConditions[] = ['goods.rsku', 'like', '%' . trim($keyword) . '%'];
                    $nameConditions[] = ['goods.osku', 'like', '%' . trim($keyword) . '%'];
                    $skuConditions[] = ['goods.sku', 'like', '%' . trim($keyword) . '%'];
                    if ($ture) {
                        $sellerConditions[] = ['seller.name', 'like', '%' . trim($keyword) . '%'];
                    }
                }
            }

            // 使用 OR 条件连接每个关键词的搜索
            if (!empty($nameConditions)) {
                $where[] = $nameConditions;
            }
            if (!empty($skuConditions)) {
                $where1 = array_merge($where1, $skuConditions);
            }
            if (!empty($sellerConditions)) {
                $where1 = array_merge($where1, $sellerConditions);
            }
        } else {
            // 如果拆词后只有一个关键词，回退到普通搜索
            $where[] = ['goods.name', 'like', '%' . $search . '%'];
            $where1[] = ['goods.sku', 'like', '%' . $search . '%'];
            $where1[] = ['goods.rsku', 'like', '%' . $search . '%'];
            $where1[] = ['goods.osku', 'like', '%' . $search . '%'];
            if ($ture) {
                $where1[] = ['seller.name', 'like', '%' . $search . '%'];
            }
        }


        if ($ture) {

            $fname = $seller->findOne(['name' => $search], '*')['data'];

            if (!$fname) {
                $fname = [];
            } else {
                return dataReturn(0, 'success', ['seller_id' => $fname['id']]);
            }


        } else {
            $fname = '';
        }

        if($cid > 0){
            $rel = new GoodsCateRelation();

            // 构建查询 - 添加相关性评分和排序
            $query = $goodsModel->field('goods.id,goods.name,goods.slider_image,goods.logoimg,goods.sales,goods.collects,goods.price,goods.sku,goods.sub_name,goods.moq,goods.seller_id,bzs,bzdw,' . $relevanceField)
                ->alias('goods')
                ->leftJoin([$seller->getTable() => 'seller'], 'goods.seller_id=seller.id')
                ->join([$rel->getTable() => 'r'], 'r.goods_id = goods.id')
                ->where($where)
                ->where('r.cate_id', $cid);  // 将分类条件移到WHERE中

        }else{

            // 构建查询 - 添加相关性评分和排序
            $query = $goodsModel->field('goods.id,goods.name,goods.slider_image,goods.logoimg,goods.sales,goods.collects,goods.price,goods.sku,goods.sub_name,goods.moq,goods.seller_id,bzs,bzdw,' . $relevanceField)
                ->alias('goods')
                ->leftJoin([$seller->getTable() => 'seller'], 'goods.seller_id=seller.id')
                ->where($where);

        }



        // 添加 OR 条件
        if (!empty($where1)) {
            $query->whereOr(function($q) use ($where1) {
                foreach ($where1 as $c) {
                    $q->whereOr($c[0], $c[1], $c[2]);
                }
            });
        }

        // 按相关性评分降序排序
        $query->order('relevance_score', 'desc')
            ->order('goods.sales', 'desc') // 相关性相同按销量排序
            ->order('goods.id', 'desc');   // 最后按ID排序

        $goodsList = $query->paginate([
            'list_rows' => $limit,
            'var_page' => 'page',
            'query' => request()->param()
        ])->each(function ($item) {
            if (isset($item->slider_image)) {
                $item->slider_image = goods_display_img($item->logoimg ?? '', $item->slider_image);
            }
            // 移除临时字段，避免影响前端显示
            if (isset($item->relevance_score)) {
                unset($item->relevance_score);
            }
        });

        // 关键词高亮处理
        foreach ($goodsList as $k => $v) {
            // 对名称中的关键字进行标红处理
            $goodsList[$k]['name'] = $this->highlightKeywords($v['name'], $keywords);

            // 对SKU中的关键字进行标红处理
            $goodsList[$k]['sku'] = $this->highlightKeywords($v['sku'], $keywords);
        }

        $goodsList = $this->forDate($goodsList);

        $count = count($goodsList);

        if ($count == 1) {   //直接跳到产品页
            $url = '/index/goods/detail/?id=' . $goodsList[0]['id'];
            echo '<script>window.location.href = "' . $url . '";</script>';
            exit;
        }

        // 其他分类树逻辑保持不变...
        $allGoodsCateIds = (new GoodsCateRelation())
            ->alias('gcr')
            ->join([$goodsModel->getTable() => 'goods'], 'gcr.goods_id=goods.id')
            ->leftJoin([$seller->getTable() => 'seller'], 'goods.seller_id=seller.id')
            ->join('goods g', 'g.id = gcr.goods_id')
            ->where($where);

        if (!empty($where1)) {
            $allGoodsCateIds->whereOr(function($query) use ($where1) {
                foreach ($where1 as $c) {
                    $query->whereOr($c[0], $c[1], $c[2]);
                }
            });
        }

        $allGoodsCateIds = $allGoodsCateIds->group('gcr.cate_id')
            ->column('gcr.cate_id');

        // 获取完整分类树所需的所有分类（包含父级）
        $fullCateIds = [];
        if (!empty($allGoodsCateIds)) {
            foreach ($allGoodsCateIds as $cateId) {
                // 获取当前分类的所有父级ID
                $parentIds = $this->getParentIds($cateId, $goodsCateModel);
                $fullCateIds = array_merge($fullCateIds, $parentIds, [$cateId]);
            }
            $fullCateIds = array_unique($fullCateIds);
        }

        // 查询完整分类数据
        $fullCates = [];
        if (!empty($fullCateIds)) {
            $fullCates = $goodsCateModel
                ->where('id', 'in', $fullCateIds)
                ->field('id,name,pid')
                ->order('id desc')
                ->select()
                ->toArray();
        }

        // ================ 构建分类树 ================
        $param = request()->param();
        $currentCateId = $param['cid'] ?? 0;
        $cates = $this->buildTree($fullCates, 0, $currentCateId, $goodsCateModel);

        return dataReturn(0, 'success', [
            'cate_id' => 0,
            'first_cate_list' => [],
            'second_level_cate_list' => [],
            'goods_list' => $goodsList->toArray(),
            'pages' => $goodsList->render(),
            'level' => 0,
            'price_type' => '',
            'count' => $goodsList->total(),
            'search' => $search,
            'keywords' => $keywords, // 返回拆分的关键词数组，便于前端显示
            'fname' => $fname,
            'cateInfo' => [
                'id' => 0,
                'name' => $search
            ],
            'cate_list' => $cates,
            'search_type' => 'split' // 标记为拆词搜索
        ]);
    }

    /**
     * 拆词函数
     * @param string $search
     * @return array
     */
    // private function splitKeywords($search)
    // {
    //     // 支持空格、逗号、短横线作为分隔符
    //     $keywords = preg_split('/[\s,\-]+/', $search);

    //     // 过滤空值和去除两边空格
    //     $keywords = array_map('trim', $keywords);
    //     $keywords = array_filter($keywords);

    //     return array_values($keywords);
    // }
    
    
    
    private function splitKeywords($search)
{
    $search = trim($search);
    if (empty($search)) {
        return [];
    }

    // 第一步：先用空格和逗号拆分
    $parts = preg_split('/[\s,，]+/u', $search);
    
    $keywords = [];
    
    foreach ($parts as $part) {
        $part = trim($part);
        if (empty($part)) continue;
        
        // 第二步：处理短横线，保留第一个横杠，只拆后面的横杠
        // 找到第一个 - 的位置
        $firstDashPos = mb_strpos($part, '-');
        
        if ($firstDashPos === false) {
            // 没有横杠，直接保留
            $keywords[] = $part;
        } else {
            // 截取第一个横杠之前的部分 + 第一个横杠 + 第一个横杠之后到下一个横杠之前的部分
            $beforeFirstDash = mb_substr($part, 0, $firstDashPos);  // 第一个-之前
            $afterFirstDash = mb_substr($part, $firstDashPos + 1);   // 第一个-之后
            
            // 第一个片段：保留第一个横杠
            // 将第一个-之后的部分，用-继续拆分
            $remainingParts = preg_split('/\-+/', $afterFirstDash);
            
            // 第一个完整词 = 第一个-之前 + "-" + 第一个-之后的第一个片段
            if (!empty($remainingParts[0])) {
                $keywords[] = $beforeFirstDash . '-' . $remainingParts[0];
            } else {
                $keywords[] = $beforeFirstDash . '-';
            }
            
            // 剩余的片段（如果有的话）作为独立关键词
            for ($i = 1; $i < count($remainingParts); $i++) {
                $kw = trim($remainingParts[$i]);
                if (!empty($kw)) {
                    $keywords[] = $kw;
                }
            }
        }
    }
    
    // 过滤空值
    $keywords = array_filter($keywords, function($item) {
        return !empty($item) && $item !== '-';
    });
    
    return array_values($keywords);
}

   /**
 * 构建相关性评分字段（优化版）
 * 评分规则：
 * 1. 完全匹配 > 开头匹配 > 包含匹配
 * 2. 关键词越短，在长文本中匹配权重越低
 * 3. 多关键词同时匹配有额外加分
 * 4. 名称权重 > SKU权重 > 副标题权重 > 商家名称权重
 */
private function buildRelevanceField($keywords)
{
    if (empty($keywords)) {
        return '0 as relevance_score';
    }

    $relevanceParts = [];
    $totalKeywords = count(array_filter($keywords, function($k) {
        return !empty(trim($k));
    }));

    foreach ($keywords as $keyword) {
        $kw = trim($keyword);
        if (empty($kw)) continue;
        
        $safeKw = addslashes($kw);
        $kwLen = mb_strlen($kw); // 关键词长度
        
        // ====== 名称字段匹配（权重最高） ======
        // 完全匹配：关键词和名称完全相同
        $relevanceParts[] = "IF(goods.name = '{$safeKw}', " . (100 * $totalKeywords) . ", 0)";
        
        // 名称开头匹配：名称以关键词开头
        $relevanceParts[] = "IF(goods.name LIKE '{$safeKw}%', " . (50 * $totalKeywords) . ", 0)";
        
        // 名称包含匹配：根据关键词长度调整权重
        $nameWeight = $this->calculateKeywordWeight($kwLen);
        $relevanceParts[] = "IF(goods.name LIKE '%{$safeKw}%', {$nameWeight}, 0)";
        
        // 名称中多个关键词同时存在的额外加分
        $relevanceParts[] = "IF(goods.name LIKE '%{$safeKw}%', LENGTH(goods.name) - LENGTH(REPLACE(goods.name, '{$safeKw}', '')) / {$kwLen}, 0)";
        
        // ====== SKU字段匹配（权重中等） ======
        // SKU完全匹配
        $relevanceParts[] = "IF(goods.sku = '{$safeKw}', " . (80 * $totalKeywords) . ", 0)";
        
        // SKU开头匹配
        $relevanceParts[] = "IF(goods.sku LIKE '{$safeKw}%', " . (40 * $totalKeywords) . ", 0)";
        
        // SKU包含匹配
        $skuWeight = $this->calculateKeywordWeight($kwLen) * 0.8;
        $relevanceParts[] = "IF(goods.sku LIKE '%{$safeKw}%', {$skuWeight}, 0)";
        
        // ====== 副标题匹配（权重中等偏低） ======
        $subNameWeight = $this->calculateKeywordWeight($kwLen) * 0.6;
        $relevanceParts[] = "IF(goods.sub_name LIKE '%{$safeKw}%', {$subNameWeight}, 0)";
        
        // ====== 商家名称匹配（权重较低） ======
        $sellerWeight = $this->calculateKeywordWeight($kwLen) * 0.4;
        $relevanceParts[] = "IF(seller.name LIKE '%{$safeKw}%', {$sellerWeight}, 0)";
        
        // ====== 商品简介匹配（如果有这个字段） ======
        if (array_key_exists('brief', (new Goods())->getFields())) {
            $briefWeight = $this->calculateKeywordWeight($kwLen) * 0.3;
            $relevanceParts[] = "IF(goods.brief LIKE '%{$safeKw}%', {$briefWeight}, 0)";
        }
        
        // ====== 品牌匹配（如果有品牌字段） ======
        if (array_key_exists('brand_name', (new Goods())->getFields())) {
            $relevanceParts[] = "IF(goods.brand_name LIKE '%{$safeKw}%', " . (15 * $totalKeywords) . ", 0)";
        }
    }
    
    // ====== 多关键词匹配加成 ======
    // 如果所有关键词都匹配到，额外加分
    $allMatchCheck = [];
    foreach ($keywords as $keyword) {
        $kw = trim($keyword);
        if (empty($kw)) continue;
        $safeKw = addslashes($kw);
        $allMatchCheck[] = "goods.name LIKE '%{$safeKw}%'";
    }
    
    if (count($allMatchCheck) > 1) {
        $allMatchCondition = implode(' AND ', $allMatchCheck);
        $relevanceParts[] = "IF({$allMatchCondition}, " . (30 * count($allMatchCheck)) . ", 0)";
    }
    
    if (empty($relevanceParts)) {
        return '0 as relevance_score';
    }

    return '(' . implode(' + ', $relevanceParts) . ') as relevance_score';
}

/**
 * 根据关键词长度计算权重
 * 关键词越长，匹配到时的相关性越高
 * 例如：搜索"苹果手机"比搜索"手机"匹配度更高
 */
private function calculateKeywordWeight($keywordLength)
{
    // 基础权重20分
    $baseWeight = 20;
    
    // 根据长度调整
    if ($keywordLength <= 1) {
        return $baseWeight * 0.5; // 单字搜索权重降低
    } elseif ($keywordLength <= 2) {
        return $baseWeight * 0.7; // 两字搜索
    } elseif ($keywordLength <= 4) {
        return $baseWeight * 1.0; // 正常权重
    } else {
        return $baseWeight * (1 + ($keywordLength - 4) * 0.2); // 长关键词权重递增
    }
}

    /**
     * 关键词高亮处理
     * @param string $text
     * @param array $keywords
     * @return string
     */
 private function highlightKeywords($text, $keywords)
{
    if (empty($text) || empty($keywords)) {
        return $text;
    }

    // 过滤空关键词并去重
    $keywords = array_unique(array_filter($keywords, function ($keyword) {
        return !empty(trim($keyword));
    }));

    if (empty($keywords)) {
        return $text;
    }

    // 按长度降序排列，避免短关键词先匹配影响长关键词
    usort($keywords, function ($a, $b) {
        return mb_strlen($b) - mb_strlen($a);
    });

    // 构建正则表达式模式
    $patterns = array_map(function ($keyword) {
        return preg_quote($keyword, '/');
    }, $keywords);

    $pattern = '/(' . implode('|', $patterns) . ')/iu';

    return preg_replace($pattern, '<span class="fbg-s">$1</span>', $text);
}

    private function getParentIds($cateId, $cateModel)
    {
        $parentIds = [];
        while ($cateId > 0) {
            $cate = $cateModel->find($cateId);
            if (!$cate || $cate['pid'] == 0) break;

            $parentIds[] = $cate['pid'];
            $cateId = $cate['pid'];
        }
        return $parentIds;
    }

    private function buildTree(array $categories, $parentId = 0, $currentId = 0, $cateModel = null)
    {
        $tree = [];
        foreach ($categories as $category) {
            if ($category['pid'] == $parentId) {
                // 标记当前选中状态
                $category['is_current'] = ($category['id'] == $currentId);

                // 递归构建子树
                $children = $this->buildTree($categories, $category['id'], $currentId, $cateModel);
                $category['children'] = $children;

                // 标记父级包含当前选中
                $category['is_parent'] = $this->isParentContainsCurrent($children, $currentId);

                $tree[] = $category;
            }
        }
        return $tree;
    }

    private function isParentContainsCurrent($children, $currentId)
    {
        foreach ($children as $child) {
            if ($child['id'] == $currentId || $child['is_parent']) {
                return true;
            }
        }
        return false;
    }

    /**
     * 过滤属性
     * @param $cid
     * @param $string
     * @return array
     * @throws DbException
     */
    public function matchAttr($cateId, $string, $orderBy, $limit, $ids,$zhedie)
    {
 
 
        $ay = array();
        $goodsRuleModel = new GoodsRuleValue();
        $goodsModel = new Goods();
        $goodsCateRelationModel = new GoodsCateRelation();
        if ($ids) {
            
            if($zhedie == 1){
                
               $gids = $goodsCateRelationModel->alias('cateRelation')
                ->join([$goodsModel->getTable() => 'goods'], 'cateRelation.goods_id = goods.id  and goods.is_open = 0')
                ->field($this->anyGoodsFields())
                ->where("cateRelation.cate_id = $cateId")
                ->where('goods.id', 'IN', function ($query) use ($goodsRuleModel, $ids) {
                    $query->table($goodsRuleModel->getTable())
                        ->field('goods_id')
                        ->where('val_id', 'IN', $ids)
                        ->group('goods_id')
                        ->having('COUNT(DISTINCT val_id) = ' . count($ids));
                })
                ->where($string)
                ->group('goods.glm')
                ->select();
            $goodslist = $goodsCateRelationModel->alias('cateRelation')
                ->join([$goodsModel->getTable() => 'goods'], 'cateRelation.goods_id = goods.id and goods.is_open = 0')
                ->field($this->anyGoodsFields())
                ->where("cateRelation.cate_id = $cateId")
                ->where('goods.id', 'IN', function ($query) use ($goodsRuleModel, $ids) {
                    $query->table($goodsRuleModel->getTable())
                        ->field('goods_id')
                        ->where('val_id', 'IN', $ids)
                        ->group('goods_id')
                        ->having('COUNT(DISTINCT val_id) = ' . count($ids));
                })
                ->where($string)
                ->order($this->anyValueOrder($orderBy))
                //->group('goods.id')
                  ->group('goods.glm')
                ->paginate([
                    'list_rows' => $limit,
                    'query' => [
                        'id' => $cateId
                    ],
                ]);    
                
            }else{
                
                
            $gids = $goodsCateRelationModel->alias('cateRelation')
                ->join([$goodsModel->getTable() => 'goods'], 'cateRelation.goods_id = goods.id  and goods.is_open = 0')
                ->where("cateRelation.cate_id = $cateId")
                ->where('goods.id', 'IN', function ($query) use ($goodsRuleModel, $ids) {
                    $query->table($goodsRuleModel->getTable())
                        ->field('goods_id')
                        ->where('val_id', 'IN', $ids)
                        ->group('goods_id')
                        ->having('COUNT(DISTINCT val_id) = ' . count($ids));
                })
                ->where($string)
                ->select();
            $goodslist = $goodsCateRelationModel->alias('cateRelation')
                ->join([$goodsModel->getTable() => 'goods'], 'cateRelation.goods_id = goods.id and goods.is_open = 0')
                ->field('goods.*, goods.id as goods_id')
                ->where("cateRelation.cate_id = $cateId")
                ->where('goods.id', 'IN', function ($query) use ($goodsRuleModel, $ids) {
                    $query->table($goodsRuleModel->getTable())
                        ->field('goods_id')
                        ->where('val_id', 'IN', $ids)
                        ->group('goods_id')
                        ->having('COUNT(DISTINCT val_id) = ' . count($ids));
                })
                ->where($string)
                ->order($orderBy)
                ->group('goods.id')
                ->paginate([
                    'list_rows' => $limit,
                    'query' => [
                        'id' => $cateId
                    ],
                ]);
                
            }      
                
                

        } else {

   if($zhedie == 1){
       
       
       
            $gids = $goodsCateRelationModel->alias('cateRelation')
                ->join([$goodsModel->getTable() => 'goods'], 'cateRelation.goods_id=goods.id and goods.is_open = 0 ')
                //  ->join([$goodsRuleModel->getTable() => 'value'], 'goods.id=value.goods_id  ')
                ->field('goods.seller_id,goods.brand_id,goods.shudi')
                ->where("cateRelation.cate_id = $cateId ")
                ->where($string)
                ->group('goods.id')
                ->select();


            $goodslist = $goodsCateRelationModel->alias('cateRelation')
                ->join([$goodsModel->getTable() => 'goods'], 'cateRelation.goods_id=goods.id and goods.is_open = 0')
                //    ->join([$goodsRuleModel->getTable() => 'rule'], 'goods.id=rule.goods_id  ')
                ->field('goods.*, goods.id as goods_id')
                ->where("cateRelation.cate_id = $cateId ")
                ->where($string)
                ->order($orderBy)
                ->group('goods.id')
                ->paginate([
                    'list_rows' => $limit,
                    'query' => [
                        'id' => $cateId
                    ],

                ]);
 
       
   }else{

            $gids = $goodsCateRelationModel->alias('cateRelation')
                ->join([$goodsModel->getTable() => 'goods'], 'cateRelation.goods_id=goods.id and goods.is_open = 0 ')
                //  ->join([$goodsRuleModel->getTable() => 'value'], 'goods.id=value.goods_id  ')
                ->field('goods.seller_id,goods.brand_id,goods.shudi')
                ->where("cateRelation.cate_id = $cateId ")
                ->where($string)
                ->group('goods.id')
                ->select();


            $goodslist = $goodsCateRelationModel->alias('cateRelation')
                ->join([$goodsModel->getTable() => 'goods'], 'cateRelation.goods_id=goods.id and goods.is_open = 0')
                //    ->join([$goodsRuleModel->getTable() => 'rule'], 'goods.id=rule.goods_id  ')
                ->field('goods.*, goods.id as goods_id')
                ->where("cateRelation.cate_id = $cateId ")
                ->where($string)
                ->order($orderBy)
                ->group('goods.id')
                ->paginate([
                    'list_rows' => $limit,
                    'query' => [
                        'id' => $cateId
                    ],

                ]);
}

        }

        $goodslist = $this->forDate($goodslist);
        $count = $goodslist->total();
        $gslist = $this->sellerGet($cateId, $goodsModel, $goodsCateRelationModel);
        //+品牌
        $gblist = $this->brandGet($cateId, $goodsModel, $goodsCateRelationModel);
        $shudi = $this->shudiGet($cateId, $goodsModel, $goodsCateRelationModel);
        $plist = $this->proFilter($cateId, '');


        if (isset($plist)) {

            $arrlist = $plist['items'] ?? [];
        } else {
            $arrlist = [];
        }





        //获取筛选后的产品
        $ay = $gids->toArray();

        $sellerModel = new Seller();
        $gs = $this->selleBrandGet($gslist, $sellerModel, 'seller_id', $ay, 0);
        $goodsBrandsModel = new GoodsBrands();
        $gb = $this->selleBrandGet($gblist, $goodsBrandsModel, 'brand_id', $ay, 1);
        $shudi = $this->selleBrandGet($shudi, $goodsBrandsModel, 'shudi', $ay, 2);
        $tpl = new GoodsRuleItem();

        $clist = $this->clist($arrlist, $tpl, $goodsRuleModel, $ay,$cateId);


        return dataReturn(0, 'success', [
            'list' => $goodslist,
            'count' => $count,
            'arrlist' => $clist,
            'gslist' => $gs,
            'gblist' => $gb,
            'shudi' => $shudi,
            'group_id' => $this->getAgroup()
        ]);

    }

    function selleBrandGet($gslist, $goodsBrandsModel, $s, $ay, $name)
    {

        if ($name == 2) {
            $array2 = $gslist;
        } else {
            $array2 = $gslist;
        }


        foreach ($array2 as $k => $v) {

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
                } elseif ($name == 2) {
                    $sh = $this->findById($v);
                    $array[$k]['id'] = $v;
                    $array[$k]['name'] = $sh['name'];
                } else {
                    $gb = $goodsBrandsModel->fieLd('name')->find($v);
                    $array[$k]['id'] = $v;
                    //$array[$k]['name'] = mb_substr($gb->name, 0, 1, 'UTF-8') . '**' . mb_substr($gb->name, -1, 1, 'UTF-8');
                    $array[$k]['name'] =  $gb->name ;
                }


            }
        }

        return $array;
    }

    public function findById($id)
    {
        $result = array_filter($this->shudi, function ($item) use ($id) {
            return $item['id'] == $id;
        });

        return !empty($result) ? reset($result) : null;
    }

    public function clist($arrlist, $tpl, $rule, $goods,$cid)
    {

        $clist = [];
        $processedValues = []; // 用于记录已经处理过的属性值

        foreach ($goods as $k => $v) {
            $canshu = $rule->where('goods_id', $v['goods_id'])->select()->toArray();
            foreach ($canshu as $ks => $vs) {
                if($vs['category_id'] == $cid){

                    $title = $tpl->where('id', $vs['item_id'])->value('title');

                    $key = array_search($vs['item_id'], array_column($arrlist, 'id'));
                    $clist[$key]['id'] = $vs['item_id'];
                    $clist[$key]['title'] = $title;

                    // 检查是否已经添加过这个属性值
                    $valueKey = $vs['item_id'] . '_' . $vs['val_id'];
                    if (!isset($processedValues[$valueKey])) {



                        $clist[$key]['values'][] = [
                            'id' => $vs['val_id'],
                            'value' => $vs['val_name']
                        ];

                        $processedValues[$valueKey] = true;
                    }
                }
            }
        }

        asort($clist);


        return $clist;
    }

    function getAgroup()
    {

        $uid = session('home_user_id');
        $user = new UserService();
        if ($uid > 0) {
            $userinfo = $user->getUserInfo($uid)['data']['userInfo'];
            $gid = $userinfo['group_id'];
        } else {
            $gid = 0;
        }
        return $gid;

    }

    public function getCateGoods($cateId, $limit, $orderBy, $search, $whe, $zhedie,$is_v=0)
    {


        $cateModel = new GoodsCate();
        $goodsCateRelation = new GoodsCateRelation();
        $goodsModel = new Goods();
        $where[] = ['goods.is_del', '=', 2];
        $where[] = ['goods.is_show', '=', 1];
        $where[] = ['goods.is_open', '=', 0];
        if ($whe) {
            // 直接合并：$whe 可能是 ['goods.brand_id'=>331] 这种「字段=>值」结构，
            // 若用 $where[] = $whe 会多包一层，TP6 解析成 (field, op) 报「查询表达式错误」。
            $where = array_merge($where, $whe);
        }


        if ($search) {
            $where[] = ['goods.id', 'in', $search];
        }


        if ($cateId == 0) {   //全部产品

            $goodslist = $goodsCateRelation->alias('cateRelation')
                ->join([$goodsModel->getTable() => 'goods'], 'cateRelation.goods_id=goods.id')
                // ->join([$gooosRuleModel->getTable() => 'rule'], 'goods.id=rule.goods_id')
                ->field('goods.*, goods.id as goods_id')
                ->where("cateRelation.cate_id  > 0 ")
                ->where($where)
                ->order($orderBy)
                ->group('goods.id')
                ->paginate([
                    'list_rows' => $limit,
                ]);

        } else {

            if ($zhedie == 1) {
                
              
               if($is_v == 1){ //综合排序
                    $orderBy ='composite_score desc';

                    $goodslist = $goodsCateRelation->field($this->anyGoodsFields() . ',(ANY_VALUE(goods.sales) * 0.3 + ANY_VALUE(goods.views) * 0.2 + ANY_VALUE(goods.is_wholesale) * 100 + ANY_VALUE(goods.stock) * 0.1) as composite_score')->alias('cateRelation')
                        ->join([$goodsModel->getTable() => 'goods'], 'cateRelation.goods_id=goods.id')
                        //  ->join([$gooosRuleModel->getTable() => 'rule'], 'goods.id=rule.goods_id')
                        ->where("cateRelation.cate_id = $cateId ")
                        ->where($where)
                        ->order($orderBy)
                            ->group('goods.glm')
                        ->paginate([
                            'list_rows' => $limit,
                            'query' => [
                                'id' => $cateId
                            ],

                        ]);

 

                }else{
                     $goodslist = $goodsCateRelation->alias('cateRelation')
                    ->join([$goodsModel->getTable() => 'goods'], 'cateRelation.goods_id=goods.id')
                    ->field($this->anyGoodsFields())
                    ->where("cateRelation.cate_id = $cateId ")
                    ->where($where)
                    ->order($this->anyValueOrder($orderBy))
                    ->group('goods.glm')
                    ->paginate([
                        'list_rows' => $limit,
                        'query' => [
                            'id' => $cateId
                        ],

                    ]);
                


                }   
 
                
                
            } else {

                if($is_v == 1){ //综合排序
                    $orderBy ='composite_score desc';

                    $goodslist = $goodsCateRelation->field('cateRelation.*,goods.*,(goods.sales * 0.3 + goods.views * 0.2   +
 goods.is_wholesale*100 +  goods.stock*0.1)   as  composite_score')->alias('cateRelation')
                        ->join([$goodsModel->getTable() => 'goods'], 'cateRelation.goods_id=goods.id')
                        //  ->join([$gooosRuleModel->getTable() => 'rule'], 'goods.id=rule.goods_id')
                        ->where("cateRelation.cate_id = $cateId ")
                        ->where($where)
                        ->order($orderBy)
                        ->paginate([
                            'list_rows' => $limit,
                            'query' => [
                                'id' => $cateId
                            ],

                        ]);




                }else{
                    $goodslist = $goodsCateRelation->alias('cateRelation')
                        ->join([$goodsModel->getTable() => 'goods'], 'cateRelation.goods_id=goods.id')
                        //  ->join([$gooosRuleModel->getTable() => 'rule'], 'goods.id=rule.goods_id')
                        ->where("cateRelation.cate_id = $cateId ")
                        ->where($where)
                        ->order($orderBy)
                        ->paginate([
                            'list_rows' => $limit,
                            'query' => [
                                'id' => $cateId
                            ],

                        ]);


                }



            }

        }

        // ============ 在这里添加产品复制逻辑 ============
        // 从配置获取复制数量

        // ============ 添加结束 ============


        $cou = ['data' => []];
        try {
            $coupon = new CouponService();
            $couay['coupon_type'] = 1;
            $cou = $coupon->getCanReceiveList($couay);
        } catch (\Throwable $e) {
            $cou = ['data' => []];
        }


        $goodslist = $this->forDate($goodslist);

        $gslist = $this->sellerGet($cateId, $goodsModel, $goodsCateRelation);



        //+品牌
        $gblist = $this->brandGet($cateId, $goodsModel, $goodsCateRelation);

        $shudi = $this->shudiGet($cateId, $goodsModel, $goodsCateRelation);
        $plist = $this->proFilter($cateId, '');


        if ($plist) {
            $alist = $plist['items'];
        } else {
            $alist = [];
        }
        if ($goodslist) {
            return dataReturn(0, 'success', [
                'list' => $goodslist,
                'arrlist' => $alist,
                'gblist' => $gblist->toArray(),
                'gslist' => $gslist,
                'cou' => $cou['data'],
                'shudi' => $shudi,
                'group_id' => $this->getAgroup()

            ]);
        }


    }



    /**
     * 获取分类下所有真实产品（不分页）
     */
    public function getAllRealProductsByCate($cateId, $whe = [], $orderBy = 'goods.id asc')
    {
        // 生成缓存键
        $cacheKey = 'cate_real_products_' . $cateId . '_' . md5(json_encode($whe) . $orderBy);

        // 尝试从缓存获取
        $cacheData = cache($cacheKey);
        if ($cacheData) {
            return $cacheData;
        }

        $goodsModel = new Goods();
        $goodsCateRelation = new GoodsCateRelation();

        $where = [
            ['goods.is_del', '=', 2],
            ['goods.is_show', '=', 1],
            ['goods.is_open', '=', 0]
        ];

        if ($whe) {
            $where = array_merge($where, $whe);
        }

        // 查询所有真实产品
        $goodslist = $goodsCateRelation->alias('cateRelation')
            ->join([$goodsModel->getTable() => 'goods'], 'cateRelation.goods_id=goods.id')
            ->where("cateRelation.cate_id = $cateId ")
            ->where($where)
            ->order($orderBy)
            ->select()->toArray();

        $result = $this->forDate($goodslist);

        // 缓存1小时
        cache($cacheKey, $result, 3600);

        return $result;
    }



    function getPosteCate()
    {
        $cateModel = new GoodsCate();
        $alllist = $cateModel->getAllList([
            'status' => 1,
        ], 'id,name,pid,amount', 'sort asc')['data'];

        $cclist = $alllist->toArray();
        $blist = $this->buildCategoryTree($cclist, 0);


        return $blist;
    }

    function getPosteSeller()
    {
        $cateModel = new Seller();
        $alllist = $cateModel->getAllList([
            'status' => 1,
            'is_xn'=>0
        ], 'id,name', 'id asc',10000)['data'];

        $blist = $alllist->toArray();


        return $blist;
    }

    function getProductsBySeller($sellerId, $page = 1, $limit = 10)
    {
        $goodsModel = new Goods();
        $result = $goodsModel->getAllList([
            'seller_id' => $sellerId,
            'status' => 2
        ], 'id,name,slider_image,logoimg,sku', 'id desc', $limit);


        foreach ($result['data'] as $key => $vo) {

            $result['data'][$key]['image'] = goods_display_img($vo['logoimg'] ?? '', $vo['slider_image']);
        }
        return $result;
    }


// 服务层
    function getProduct($cateId, $limit,$type)
    {

        $goodsModel = new Goods();
        $GoodsCateRelation = new GoodsCateRelation();
        $cateModel = new GoodsCate();


        // 获取当前分类信息
        $currentCate = $cateModel->where('id', $cateId)->find();
        $result = [];

        // 判断是否是父分类
        if ($currentCate['pid'] == 0) {
            // 1. 先获取该大类直接关联的产品（如果存在）
            if($type == 1) {  // 叠层
                $mainCategoryProducts = $goodsModel->field('ANY_VALUE(goods.id) as id,ANY_VALUE(goods.name) as name,ANY_VALUE(goods.sku) as sku,ANY_VALUE(goods.slider_image) as slider_image,ANY_VALUE(goods.logoimg) as logoimg,ANY_VALUE(goods.bzs) as bzs,ANY_VALUE(goods.bzdw) as bzdw,ANY_VALUE(goods.price) as price,ANY_VALUE(goods.glm) as glm')
                    ->alias('goods')
                    ->join([$GoodsCateRelation->getTable() => 'cate'], 'cate.goods_id = goods.id')
                    ->where(['cate.cate_id' => $cateId, 'goods.status' => 2, 'goods.is_del' => 2, 'goods.is_show' => 1,'goods.is_open'=>0])
                    ->order('goods.glm asc')
                    ->group('goods.glm')
                    ->select()
                    ->toArray();
            }else{
                $mainCategoryProducts = $goodsModel->field('goods.id,goods.name,goods.sku,goods.slider_image,goods.logoimg,goods.bzs,goods.bzdw,goods.price,goods.glm')
                    ->alias('goods')
                    ->join([$GoodsCateRelation->getTable() => 'cate'], 'cate.goods_id = goods.id')
                    ->where(['cate.cate_id' => $cateId, 'goods.status' => 2, 'goods.is_del' => 2, 'goods.is_show' => 1,'goods.is_open'=>0])
                    ->order('goods.glm asc')
                    ->select()
                    ->toArray();

            }


            foreach ($mainCategoryProducts as $key => $vo) {
                $mainCategoryProducts[$key]['image'] = goods_display_img($vo['logoimg'] ?? '', $vo['slider_image']);
                $mainCategoryProducts[$key]['cate_name'] = $currentCate['name'];
                $mainCategoryProducts[$key]['cate_id'] = $currentCate['id'];
                $mainCategoryProducts[$key]['is_main_category'] = true;
            }

            // 2. 获取所有子分类并按产品数量排序
            $subCates = $cateModel->where('pid', $cateId)->select();
            $subCategoryProducts = [];

            if (!$subCates->isEmpty()) {
                // 获取每个子分类的产品数量并排序
                $subCatesWithCount = [];
                foreach ($subCates as $subCate) {
                    $count = $goodsModel->alias('goods')
                        ->join([$GoodsCateRelation->getTable() => 'cate'], 'cate.goods_id = goods.id')
                        ->where(['cate.cate_id' => $subCate['id'], 'goods.status' => 2, 'goods.is_del' => 2, 'goods.is_show' => 1,'goods.is_open'=>0])
                        ->count();

                    $subCatesWithCount[] = [
                        'cate' => $subCate,
                        'count' => $count
                    ];
                }

                // 按产品数量降序排序
                usort($subCatesWithCount, function ($a, $b) {
                    return $b['count'] - $a['count'];
                });


                // 获取所有子分类产品（不限制数量）
                $allSubCategoryProducts = [];
                foreach ($subCatesWithCount as $item) {
                    $subCate = $item['cate'];

                    if($type == 1){  // 叠层

                        $products = $goodsModel->field('ANY_VALUE(goods.id) as id,ANY_VALUE(goods.name) as name,ANY_VALUE(goods.sku) as sku,ANY_VALUE(goods.slider_image) as slider_image,ANY_VALUE(goods.logoimg) as logoimg,ANY_VALUE(goods.bzs) as bzs,ANY_VALUE(goods.bzdw) as bzdw,ANY_VALUE(goods.price) as price,ANY_VALUE(goods.glm) as glm')
                            ->alias('goods')
                            ->join([$GoodsCateRelation->getTable() => 'cate'], 'cate.goods_id = goods.id')
                            ->where(['cate.cate_id' => $subCate['id'], 'goods.status' => 2, 'goods.is_del' => 2, 'goods.is_show' => 1,'goods.is_open'=>0])
                            ->order('goods.glm asc')
                            ->group('goods.glm')
                            ->select()
                            ->toArray();
                    }else{
                        $products = $goodsModel->field('goods.id,goods.name,goods.sku,goods.slider_image,goods.logoimg,goods.bzs,goods.bzdw,goods.price,goods.glm')
                            ->alias('goods')
                            ->join([$GoodsCateRelation->getTable() => 'cate'], 'cate.goods_id = goods.id')
                            ->where(['cate.cate_id' => $subCate['id'], 'goods.status' => 2, 'goods.is_del' => 2, 'goods.is_show' => 1,'goods.is_open'=>0])
                            ->order('goods.glm asc')
                            ->select()
                            ->toArray();
                    }


                    foreach ($products as $key => $vo) {
                        $products[$key]['image'] = goods_display_img($vo['logoimg'] ?? '', $vo['slider_image']);
                        $products[$key]['cate_name'] = $subCate['name'];
                        $products[$key]['cate_id'] = $subCate['id'];
                        $products[$key]['is_sub_category'] = true;
                    }

                    $allSubCategoryProducts = array_merge($allSubCategoryProducts, $products);
                }

                // 合并所有产品：子类产品在前，大类产品在后
                $allProducts = array_merge($allSubCategoryProducts, $mainCategoryProducts);

                // 去重 - 保留子类中的产品
                $uniqueProducts = [];
                $seenIds = [];
                foreach ($allProducts as $product) {
                    if (!in_array($product['id'], $seenIds)) {
                        $seenIds[] = $product['id'];
                        $uniqueProducts[] = $product;
                    }
                }

                // 应用分页限制
                if ($limit > 0) {
                    $result = array_slice($uniqueProducts, 0, $limit);
                } else {
                    $result = $uniqueProducts;
                }

                return $result;
            } else {
                // 没有子分类，直接返回大类产品
                if ($limit > 0) {
                    $mainCategoryProducts = array_slice($mainCategoryProducts, 0, $limit);
                }
                return $mainCategoryProducts;
            }
        } else {
            // 子分类直接获取产品
            if($type == 1) {  // 叠层
                $products = $goodsModel->field('ANY_VALUE(goods.id) as id,ANY_VALUE(goods.name) as name,ANY_VALUE(goods.sku) as sku,ANY_VALUE(goods.slider_image) as slider_image,ANY_VALUE(goods.logoimg) as logoimg,ANY_VALUE(goods.bzs) as bzs,ANY_VALUE(goods.bzdw) as bzdw,ANY_VALUE(goods.price) as price,ANY_VALUE(goods.glm) as glm')
                    ->alias('goods')
                    ->join([$GoodsCateRelation->getTable() => 'cate'], 'cate.goods_id = goods.id')
                    ->where(['cate.cate_id' => $cateId, 'goods.status' => 2, 'goods.is_del' => 2, 'goods.is_show' => 1,'goods.is_open'=>0])
                    ->order('goods.glm asc')
                    ->limit($limit)
                    ->group('goods.glm')
                    ->select()
                    ->toArray();
            }else{
                $products = $goodsModel->field('goods.id,goods.name,goods.sku,goods.slider_image,goods.logoimg,goods.bzs,goods.bzdw,goods.price,goods.glm')
                    ->alias('goods')
                    ->join([$GoodsCateRelation->getTable() => 'cate'], 'cate.goods_id = goods.id')
                    ->where(['cate.cate_id' => $cateId, 'goods.status' => 2, 'goods.is_del' => 2, 'goods.is_show' => 1,'goods.is_open'=>0])
                    ->order('goods.glm asc')
                    ->limit($limit)
                    ->select()
                    ->toArray();

            }


            foreach ($products as $key => $vo) {
                $products[$key]['image'] = goods_display_img($vo['logoimg'] ?? '', $vo['slider_image']);
                $products[$key]['cate_name'] = $currentCate['name'];
                $products[$key]['cate_id'] = $currentCate['id'];
            }

            return $products;
        }
    }

    /**
     * 获取用户保存的海报产品列表
     */
    public function getPosterList()
    {
        $uid = session('home_user_id');
        if (!$uid) {
            return [];
        }

        $list = Db::name('saved_products')
            ->where('uid', $uid)
            ->order('create_time', 'desc')
            ->select()
            ->toArray();


        // 解析产品JSON数据
        foreach ($list as &$item) {

            if ($item['product_data']) {
                $item['product_data'] = json_decode($item['product_data'], true);
                $item['id'] = $item['product_data']['id'];
                $item['name'] = $item['product_data']['name'];
                $item['sku'] = $item['product_data']['sku'];
                $item['image'] = $item['product_data']['image'];
                $item['price'] = $item['product_data']['price']??0;


            }
        }

        return $list;
    }

    /**
     * 清空用户保存的所有海报产品
     */
    public function clearAll()
    {
        $uid = session('home_user_id');
        if (!$uid) {
            return false;
        }

        return Db::name('saved_products')
            ->where('uid', $uid)
            ->delete();
    }

    /**
     * 添加产品到海报
     * @param int $productId 产品ID
     * @param int $uid 用户ID
     */
    public function addProduct($productId, $uid)
    {
        // 1. 先获取产品完整信息
        $product = Db::name('goods')
            ->where('id', $productId)
            ->field('id,name,sku,slider_image,logoimg,price,listprice')
            ->find();

        if (!$product) {
            return false;
        }

        if (is_string($product['listprice'])) {
            $listprice = json_decode($product['listprice'], true);
        } else {
            $listprice = $product['listprice']; // It's already an array
        }


        $listp = [];
        $xprice = 0;
        if (isset($listprice)) {
            foreach ($listprice as $ks => $vs) {

                if ($vs['price'] > 0) {
                    $listp[$ks] = $vs;
                    $xprice =    $vs['price'];
                }

            }


        }

        $nplist =   $listp?$listp: dataPrice($product);



        $base =  getConfByType('base');


        if( $xprice>0 ){
            $product['price'] =  $xprice ?? 0;
        }else{
            $product['price'] = rtrim(sprintf("%.3f", $product['price'] * $base['price10000']),'0.') ?? 0;
        }




        // 处理产品图片
        $product['image'] = goods_display_img($product['logoimg'] ?? '', $product['slider_image']);
        unset($product['slider_image']);

        // 2. 检查是否已存在
        $exists = Db::name('saved_products')
            ->where([
                'uid' => $uid,
                'product_id' => $productId
            ])
            ->count();

        if ($exists) {
            return false; // 已存在也算成功
        }

        // 3. 保存到数据库
        $data = [
            'uid' => $uid,
            'product_id' => $productId,
            'product_data' => json_encode($product),
            'create_time' => date('Y-m-d H:i:s')
        ];

        return Db::name('saved_products')->insert($data);
    }


    public function addProducts($productId, $uid)
    {
        foreach ($productId as $v) {


            // 1. 先获取产品完整信息
            $product = Db::name('goods')
                ->where('id', $v)
                ->field('id,name,sku,slider_image,logoimg')
                ->find();

            if ($product) {


                // 处理产品图片
                $product['image'] = goods_display_img($product['logoimg'] ?? '', $product['slider_image']);
                unset($product['slider_image']);

                // 2. 检查是否已存在
                $exists = Db::name('saved_products')
                    ->where([
                        'uid' => $uid,
                        'product_id' => $v
                    ])
                    ->count();

                if (!$exists) {


                    // 3. 保存到数据库
                    $data = [
                        'uid' => $uid,
                        'product_id' => $v,
                        'product_data' => json_encode($product),
                        'create_time' => date('Y-m-d H:i:s')
                    ];

                    Db::name('saved_products')->insert($data);
                }
            }
        }
        return true;
    }


    public function getPromotion()
    {
        $param['limit'] =60;
        $goodsCateModel = new GoodsCate();




        // 2. 批量查询分类信息


        $allGoodsCateIds = (new GoodsCateRelation())
            ->alias('gcr')
            ->join('goods g', 'g.id = gcr.goods_id and g.is_discount = 1')
            ->group('gcr.cate_id')
            ->column('gcr.cate_id');


        // 获取完整分类树所需的所有分类（包含父级）
        $fullCateIds = [];
        if (!empty($allGoodsCateIds)) {
            foreach ($allGoodsCateIds as $cateId) {
                // 获取当前分类的所有父级ID
                $parentIds = $this->getParentIds($cateId, $goodsCateModel);
                $fullCateIds = array_merge($fullCateIds, $parentIds, [$cateId]);
            }
            $fullCateIds = array_unique($fullCateIds);
        }

        // 查询完整分类数据
        $fullCates = [];
        if (!empty($fullCateIds)) {
            $fullCates = $goodsCateModel
                ->where('id', 'in', $fullCateIds)

                ->field('id,name,pid')
                ->order('id desc')
                ->select()
                ->toArray();
        }

        // ================ 修正分类数量统计 ================
        // 统计所有分类的商品数量（不受筛选影响）
        $cateCountMap = (new GoodsCateRelation())
            ->alias('gcr')
            ->join('goods g', 'g.id = gcr.goods_id and  g.is_discount = 1')
            ->group('gcr.cate_id')
            ->column('COUNT(*) as count', 'gcr.cate_id');


        // 构建完整分类树（带数量）
        foreach ($fullCates as &$cate) {
            $cate['count'] = $cateCountMap[$cate['id']] ?? 0;
        }

        // ================ 构建分类树 ================
        $currentCateId = $param['cid'] ?? 0;
        $cates = $this->buildTree($fullCates, 0, $currentCateId, $goodsCateModel);




        $info['goods_list'] =(new Goods())->where('is_discount',1)->limit(20)->select()->each(function ($item) {
            $item->slider_image = goods_display_img($item->logoimg ?? '', $item->slider_image);
        });;
        $info['cate_list'] = $cates;



        return dataReturn(0, 'success', compact('info'));


    }

    // 新增：获取所有子分类ID（包含自身）
    private function getAllChildIds($cateId, $cateModel)
    {
        $allIds = [$cateId];
        $children = $cateModel->where('pid', $cateId)->column('id');
        foreach ($children as $childId) {
            $allIds = array_merge($allIds, $this->getAllChildIds($childId, $cateModel));
        }
        return array_unique($allIds);
    }

    // 新增：获取分类路径
    private function getCatePath($cateId, $cateModel)
    {
        $path = [];
        while ($cateId > 0) {
            $cate = $cateModel->find($cateId);
            if (!$cate) break;

            array_unshift($path, [
                'id' => $cate->id,
                'name' => $cate->name
            ]);
            $cateId = $cate->pid;
        }
        return $path;
    }


    /**
     * 获取前台显示的广告（主站调用）
     */
    public function getFrontAdvList(array $param = []): array
    {
        try {
            $currentTime = date('Y-m-d H:i:s');
            $where = [
                ['status', '=', 1], // 只获取审核通过的广告
            ];




            // 添加时间条件：要么没有设置时间限制，要么在当前有效期内
            $where[] = function ($query) use ($currentTime) {
                $query->whereOr([
                    ['ktime', '=', null],
                    ['ktime', '<=', $currentTime]
                ]);
            };

            $where[] = function ($query) use ($currentTime) {
                $query->whereOr([
                    ['dtime', '=', null],
                    ['dtime', '>=', $currentTime]
                ]);
            };

            // 分类筛选
            if (!empty($param['cate_id'])) {
                $where[] = ['cate_id', '=', $param['cate_id']];
            }

            // 尺寸筛选
            if (!empty($param['size'])) {
                $where[] = ['size', '=', $param['size']];
            }

            // 搜索标题
            if (!empty($param['keyword'])) {
                $where[] = ['name', 'like', '%' . $param['keyword'] . '%'];
            }

            // 分页参数
            $page = $param['page'] ?? 1;
            $limit = $param['limit'] ?? 20;
            $offset = ($page - 1) * $limit;

            // 排序参数
            $order = $param['order'] ?? 'sort desc, id desc';
            $adv = new WebsiteHot();
            // 获取列表数据
            $list = $adv
                ->where($where)
                ->order($order)
                ->limit($offset, $limit)
                ->field('id,name,desction,pic_url,size,cate_id,tag,target_url,create_time,click_count')
                ->select()
                ->toArray();

            // 获取总数
            $total = $adv->where($where)->count();

            return [
                'code' => 0,
                'msg' => 'success',
                'data' => $list,
                'total' => $total,
                'current_page' => (int)$page,
                'total_page' => ceil($total / $limit)
            ];

        } catch (\Exception $e) {
            return [
                'code' => -1,
                'msg' => '获取失败: ' . $e->getMessage(),
                'data' => []
            ];
        }
    }



    /**
     * 获取广告统计信息
     */
    public function getAdvStats(): array
    {
        $adv = new WebsiteHot();
        try {
            // 获取各类广告数量
            $stats = $adv
                ->field("
                COUNT(*) as total,
                SUM(CASE WHEN status = 1 THEN 1 ELSE 0 END) as approved,
                SUM(CASE WHEN status = 0 THEN 1 ELSE 0 END) as pending,
                SUM(CASE WHEN status = 2 THEN 1 ELSE 0 END) as rejected,
                AVG(click_count) as avg_clicks
            ")
                ->find();

            // 获取热门广告（点击量前5）
            $hotAds = $adv
                ->where('status', 1)
                ->order('click_count desc')
                ->limit(5)
                ->field('id,name,click_count,pic_url')
                ->select()
                ->toArray();

            return [
                'code' => 0,
                'msg' => 'success',
                'data' => [
                    'stats' => $stats ?: [],
                    'hot_ads' => $hotAds
                ]
            ];

        } catch (\Exception $e) {
            return [
                'code' => -1,
                'msg' => '获取统计失败: ' . $e->getMessage(),
                'data' => []
            ];
        }
    }
    public function removeProduct($param){
        $id = $param['id'];
        $uid = session('home_user_id');
        if (!$uid) {
            return false;
        }

        return Db::name('saved_products')
            ->where(['uid'=>$uid,'product_id'=>$id])
            ->delete();

    }


}