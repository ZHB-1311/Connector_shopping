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
namespace app\service;

use addons\coupon\model\CouponReceiveLog;
use app\index\validate\ApplyValidate;
use app\model\goods\Goods;
use app\model\system\Article;
use app\model\goods\GoodsCate;
use app\model\goods\GoodsCateRelation;
use app\model\goods\GoodsBrands;
use app\model\goods\SellerGoodsCate;
use app\model\goods\SellerGoodsCateRelation;
use app\model\marketing\Coupon;
use app\model\seller\Seller;
use app\model\seller\SellerCate;
use app\model\seller\SellerFollowUser;
use app\model\seller\SellerJoinApply;
use app\model\seller\SellerType;
use app\model\goods\Journal;
use think\exception\ValidateException;
use think\facade\Log;
use app\model\user\UserMessage;



class StoreService
{


    /**
     * 获取首页数据
     * @param int $id
     * @param int $type
     * @return array
     */
    public function getHomeData(int $id, int $type = 1): array
    {
        if ($type == 1) {
            $userInfo = getUserInfo();
        } else {
            $userInfo = getFrontUserInfo();
        }

        // 商户基础信息
        $sellerInfo = (new Seller())->findOne([
            'id' => $id
        ], 'id,name,shop_logo,follow_num,score')['data'];
        if (empty($sellerInfo)) {
            return dataReturn(-10, '店铺错误');
        }

        $sellerInfo['follow_num'] = formatPopulation($sellerInfo['follow_num']);

        // 是否关注

        $isFollow = $this->getFollow($param);

        $goodsModel = new Goods();
        // 热销top3
        $rankList = $goodsModel->field('id,name,slider_image,sales')->where('seller_id', $id)->where('status', 2)
            ->where('is_show', 1)->order('sales desc')->limit(3)->select();
        foreach ($rankList as $key => $vo) {
            $rankList[$key]['slider_image'] = json_decode($vo['slider_image'], true)[0];
        }

        // 拥有推荐的商品 top5
        $recommendList = $goodsModel->field('id,name,slider_image,sales')->where('seller_id', $id)->where('status', 2)
            ->where('is_show', 1)->where('is_recommend', 1)->order('sales desc')->limit(6)->select();
        foreach ($recommendList as $key => $vo) {
            $slider = json_decode($vo['slider_image'], true);
            $recommendList[$key]['logo'] = $slider[0];
            unset($slider[0]);
            $recommendList[$key]['slider_image'] = array_values($slider);
        }

        return dataReturn(0, 'success', compact('sellerInfo', 'rankList', 'recommendList', 'isFollow'));
    }

    function getFollow($param)
    {
        // 是否关注
        $isFollow = (new SellerFollowUser())->findOne([
            'seller_id' => $param['id'],
            'user_id' => $userInfo['id'] ?? 0
        ], 'id')['data'];
        return $isFollow = !empty($isFollow);
    }

    /**
     * 关注店铺
     * @param array $param
     * @param int $type
     * @return array
     */
    public function follow(array $param, int $type = 1): array
    {
        if ($type == 1) {
            $userInfo = getUserInfo();
        } else {
            $userInfo = getFrontUserInfo();
        }

        if (empty($userInfo)) {
            return dataReturn(403, '请先登录');
        }

        $sellerFollowUser = new SellerFollowUser();
        $sellerModel = new Seller();
        // 关注
        if ($param['type'] == 1) {
            $sellerFollowUser->insertOne([
                'seller_id' => $param['seller_id'],
                'user_id' => $userInfo['id'],
                'create_time' => now()
            ]);

            $sellerModel->where('id', $param['seller_id'])->inc('follow_num', 1)->update();

            return dataReturn(0, '关注成功');
        } else { // 取消
            $sellerFollowUser->delByWhere([
                'seller_id' => $param['seller_id'],
                'user_id' => $userInfo['id'],
            ]);

            $sellerModel->where('id', $param['seller_id'])->dec('follow_num', 1)->update();

            return dataReturn(0, '取消成功');
        }
    }

    /**
     * 获取商品列表
     * @param array $param
     * @return array
     */
    public function getGoodsList(array $param): array
    {

        $where[] = ['seller_id', '=', $param['seller_id']];
        $where[] = ['is_show', '=', 1];

        $orderBy = 'id desc';
        if (!empty($param['order_by_sales'])) {
            $orderBy = 'sales desc';
        }

        if (!empty($param['order_by_price'])) {
            if ($param['order_by_price'] == 1) {
                $orderBy = 'price asc';
            } else {
                $orderBy = 'price desc';
            }
        }

        $goodsModel = new Goods();
        if (!empty($param['cate_id'])) {
            $list = $goodsModel->field('g.id,g.name,g.slider_image,g.sales,g.price,g.original_price,collects')->alias('g')
                ->leftJoin([SellerGoodsCateRelation::getTable() => 'c'], 'g.id = c.goods_id')
                ->where('c.cate_id', $param['cate_id'])
                ->where($where)->order($orderBy)->paginate(intval($param['limit'] ?? 10));
            return dataReturn(0, 'success', $list);
        } else {
            return $goodsModel->getPageList($param['limit'], $where, 'id,name,slider_image,sales,price,original_price,collects', $orderBy);
        }
    }

    /**
     * 获取待领取列表
     * @param array $param
     * @param int $type
     * @return array
     */
    public function getCouponList(array $param, int $type = 1): array
    {
        $couponModel = new Coupon();
        if ($type == 1) {
            $userInfo = getUserInfo();
        } else {
            $userInfo = getFrontUserInfo();
        }

        $userCouponNum = [];
        if (!empty($userInfo)) {
            $couponReceiveLogModel = new CouponReceiveLog();
            $hasReceived = $couponReceiveLogModel->field('coupon_id,count(*) as c_total')->where([
                ['user_id', '=', $userInfo['id']]
            ])->group('coupon_id')->select()->toArray();

            foreach ($hasReceived as $vo) {
                $userCouponNum[$vo['coupon_id']] = $vo['c_total'];
            }
        }

        $field = 'id,name,type,start_time,end_time,amount,validity_type,receive_useful_day,is_threshold,
        threshold_amount,max_receive_num,discount';
        $couponList = $couponModel->getAllList([
            'seller_id' => $param['seller_id']
        ], $field)['data'];

        // 过滤给前端
        foreach ($couponList as $key => $vo) {
            if (!empty($vo['start_time'])) {
                $couponList[$key]['start_time'] = date('Y-m-d', strtotime($vo['start_time']));
            }

            if (!empty($vo['end_time'])) {
                $couponList[$key]['end_time'] = date('Y-m-d', strtotime($vo['end_time']));
            }

            $couponList[$key]['received'] = 0;
            if (!isset($userCouponNum[$vo['id']])) {
                continue;
            }

            $receivedNum = $userCouponNum[$vo['id']];
            if ($receivedNum >= $vo['max_receive_num']) {
                $couponList[$key]['received'] = 1;
            }
        }

        return dataReturn(0, 'success', $couponList);
    }

    /**
     * 获取分类列表
     * @param array $param
     * @return array
     */
    public function getCateList(array $param): array
    {
        $sellerCateModel = new SellerGoodsCate();
        $list = $sellerCateModel->getAllList(['seller_id' => $param['seller_id']], 'id,name,pid', 'sort desc')['data'];
        if (!empty($list)) {
            $list = $list->toArray();
        }

        return dataReturn(0, 'success', makeTree($list));
    }

    /**
     * 搜索
     * @param array $param
     * @return array
     */
    public function search(array $param): array
    {
        $goodsModel = new Goods();

        $where[] = ['seller_id', '=', $param['seller_id']];
        $where[] = ['is_del', '=', 2];
        $where[] = ['is_show', '=', 1];
        $where[] = ['name', 'like', '%' . $param['keywords'] . '%'];
        $field = 'id,name,slider_image,sales,price,original_price';

        $list = $goodsModel->getPageList($param['limit'], $where, $field);
        $list['data']->each(function ($item) {
            $item->pic = json_decode($item['slider_image'], true)['0'];
            return $item;
        });

        return $list;
    }

    /**
     * @param $param
     * @param int $type
     * @return array
     */
    public function getInfoGoodsList($param, $type = 1)
    {
        if ($type == 1) {
            $userInfo = getUserInfo();
        } else {
            $userInfo = getFrontUserInfo();
        }

        $info = $this->getStoreInfo($param);

        $goodsModel = new Goods();
        $goodsCateModel = new GoodsCate();
        $goodsCateRelation = new GoodsCateRelation();

        $qlist = $goodsCateRelation->field('cate_id, ANY_VALUE(cate_pid) as cate_pid')->where(['seller_id' => $param['id']])->group('cate_id')->select()->toArray();

        foreach ($qlist as $k => $v) {
            $qlist[$k]['name'] = $goodsCateModel->where(['id' => $v['cate_id']])->column('name')[0];
            $qlist[$k]['num'] = $goodsCateRelation->field('goods_id')->alias('c')
                ->leftJoin([$goodsModel::getTable() => 'g'], 'g.id = c.goods_id and g.is_copy = 0')
                ->where(['c.cate_id' => $v['cate_id'], 'c.seller_id' => $param['id'],'g.is_show'=>1])->count();

        }


        $clist = buildCategoryTree($qlist, 0, 'cate_id', 'cate_pid');


        if (!empty($param['cate_id'])) {

            $where[] = ['c.seller_id', '=', $param['id']];
            $where[] = ['g.is_show', '=', 1];
            $where[] = ['is_del', '=', 2];
            $where[] = ['is_show', '=', 1];

            $where[] = ['is_copy', '=', 0];



            $orderBy = 'id desc';
            if (!empty($param['order_by_price'])) {
                if ($param['order_by_price'] == 1) {
                    $orderBy = 'price asc';
                } else {
                    $orderBy = 'price desc';
                }
            }

            $list = $goodsModel->field('g.id,g.name,g.slider_image,g.sales,g.price,g.original_price,collects,g.sku')->alias('g')
                ->leftJoin([GoodsCateRelation::getTable() => 'c'], 'g.id = c.goods_id')
                ->where('c.cate_id', $param['cate_id'])
                ->where($where)->order($orderBy)->paginate(
                    [
                        'list_rows' => 30,
                        'query' => [
                            'id' => $param['id']
                        ],
                    ]
                );


        } else {

            $where[] = ['seller_id', '=', $param['id']];
            $where[] = ['is_show', '=', 1];
            $where[] = ['is_copy', '=', 0];
            if(@$param['wd'] != ''){
                $where[] = ['name|sku', 'like', "%$param[wd]%"];
            }
            $orderBy = 'id desc';
            if (!empty($param['order_by_price'])) {
                if ($param['order_by_price'] == 1) {
                    $orderBy = 'price asc';
                } else {
                    $orderBy = 'price desc';
                }
            }


            $list = $goodsModel->field('id,name,slider_image,sales,price,original_price,collects,sku')->where($where)->order($orderBy)->paginate([
                'list_rows' => $param['limit'],
                'query' => [
                    'id' => $param['id']
                ],
            ]);

        }


        foreach ($list as $ks => $vos) {

            //  $list[$ks]['slider_image'] = json_decode($vos['slider_image'], true)['0'];
            $ban = (new GoodsBrands())->findOne(['id' => $vos['brand_id']], 'name,enname');
            if (!isset($ban['data'])) {
                $list[$ks]['brand_name'] = '---';
            } else {
                $list[$ks]['brand_name'] = $ban['data']['name'] . '/' . $ban['data']['enname'];
            }
            $catelist = (new GoodsCateRelation)->getAllList(['goods_id' => $vos['id']], 'cate_id')['data']->toArray();
            $tasy = [];
            foreach ($catelist as $k => $v) {

                $tasy[] = $v['cate_id'];

            }
            $asy = array_unique($tasy);

            $wherec = [];
            $tam = [];
            if (count($asy) > 0) {
                $wherec[] = ['id', 'in', $asy];
                $arrCate = $goodsCateModel->getAllList($wherec, 'name', 'id desc', 5)['data']->toArray();

                foreach ($arrCate as $v) {
                    $tam[] = $v['name'];
                }
                $list[$ks]['cate_name'] = is_array($tam) ? implode(',', $tam) : $tam;

            } else {

                $list[$ks]['cate_name'] = '---';
            }


        }
        $list = forDate($list);
        $count = count($list);


        // 是否关注
        $isFollow = $this->getFollow($param);


        return dataReturn(0, 'success', [
            'info' => $info,
            'list' => $list,
            'isFollow' => $isFollow,
            'pages' => $list->render(),
            'count' => $count,
            'clist' => $clist,
            'cid'=>$param['cate_id']??0
        ]);

    }

    function getStoreInfo($param)
    {


        $info = (new Seller())
            ->with(['type'])
            ->field('id,type_id,name,shop_logo,spics,follow_num,desc,contacts,phone,address,score,desc_match,seller_service,express_service,create_time,view,cate_id,tel,qq,shop_pic,brand_id,cate_id,ys,email,honor,apply_id,web')
            ->where(['id' => $param['id']])->find()->toArray();
 
        //分类
        $goodsCateModel = new GoodsCate();

        if ($info['cate_id'] == 0 || $info['cate_id'] == '') {
            $info['cname'] = '---';
        } else {
 
          //  $ins = arrayReturnString(json_decode($info['cate_id'], true));
            
            $cateData = json_decode($info['cate_id'], true);

if (is_array($cateData) && !empty($cateData)) {
    // 如果是最外层数组
    if (is_array($cateData[0])) {
        // 二维数组，取第一个值
        $cateStr = (string)$cateData[0][0];
    } else {
        // 一维数组，用逗号连接
        $cateStr = implode(',', $cateData);
    }
} else {
    $cateStr = (string)$cateData;
}

$ins = arrayReturnString($cateStr);
            
            
            $wherea[] = ['id', 'in', $ins];
          
            $slist = $goodsCateModel->getAllList($wherea, 'name', 'id desc', 5)['data']->toArray();
            $stra = '';
            foreach ($slist as $k => $v) {
                $stra .= $v['name'] . ' | ';
            }
            $info['cname'] = mb_substr($stra, 0, -1);
        }
        //图片
        $info['shop_pic'] = @json_decode($info['shop_pic'], true)[0];


        $info['spics'] = json_decode($info['spics'], true);
        $info['honor'] = json_decode($info['honor'], true);

        return $info;
    }

    /**
     * 店铺相册页面
     * @param $param
     * @param int $type
     * @return array
     */
    public function getPhotos($param, $type = 1)
    {
        if ($type == 1) {
            $userInfo = getUserInfo();
        } else {
            $userInfo = getFrontUserInfo();
        }

        $limit = isset($param['limit']) ? $param['limit'] : 30;

        $info = $this->getStoreInfo($param);


        // 是否关注
        $isFollow = $this->getFollow($param);


        return dataReturn(0, 'success', [
            'info' => $info,

            'isFollow' => $isFollow,


        ]);

    }

    public function getJournal($param, $type = 1)
    {
        $journal = new Journal();
        if ($type == 1) {
            $userInfo = getUserInfo();
        } else {
            $userInfo = getFrontUserInfo();
        }
        $info = $this->getStoreInfo($param);
        $isFollow = $this->getFollow($param);

        $where[] = ['status', '=', 1];
        $where[] = ['sid', '=', $param['id']];
        $list = $journal->where($where)->paginate(intval($param['limit'] ?? 10));

        $pager = $list->render();

        $goodsCateModel = new GoodsCate();
        $goodsCateRelation = new GoodsCateRelation();

        $qlist = $goodsCateRelation->field('cate_id, ANY_VALUE(cate_pid) as cate_pid')->where(['seller_id' => $info['id']])->group('cate_id')->select()->toArray();

        foreach ($qlist as $k => $v) {
            $qlist[$k]['name'] = $goodsCateModel->where(['id' => $v['cate_id']])->column('name')[0];
            $qlist[$k]['num'] = $goodsCateRelation->field('goods_id')->where(['cate_id' => $v['cate_id'], 'seller_id' => $param['id']])->count();

        }


        $clist = buildCategoryTree($qlist, 0, 'cate_id', 'cate_pid');

        return dataReturn(0, 'success', [
            'info' => $info,
            'list' => $list->toArray(),
            'pager' => $pager,
            'isFollow' => $isFollow,
            'clist'=>$clist,


        ]);
    }

    private function extractFileName($url)
    {
        $path = parse_url($url, PHP_URL_PATH);
        $baseName = basename($path);
        return pathinfo($baseName, PATHINFO_FILENAME);
    }


    public function getJournalInfo($param, $type = 1)
    {

        $journal = new Journal();
        if ($type == 1) {
            $userInfo = getUserInfo();
        } else {
            $userInfo = getFrontUserInfo();
        }
        $info = $this->getStoreInfo($param);
        $goodsCateModel = new GoodsCate();
        $goodsCateRelation = new GoodsCateRelation();
        $qlist = $goodsCateRelation->field('cate_id, ANY_VALUE(cate_pid) as cate_pid')->where(['seller_id' => $info['id']])->group('cate_id')->select()->toArray();
        foreach ($qlist as $k => $v) {
            $qlist[$k]['name'] = $goodsCateModel->where(['id' => $v['cate_id']])->column('name')[0];
            $qlist[$k]['num'] = $goodsCateRelation->field('goods_id')->where(['cate_id' => $v['cate_id'], 'seller_id' => $param['id']])->count();

        }
        $clist = buildCategoryTree($qlist, 0, 'cate_id', 'cate_pid');

        $jinfo =  $journal->findOne([
            'id' => $param['jid']
        ])['data'];
        $addressArray = json_decode($jinfo->address, true);
        foreach ($addressArray as $k => &$v) {
            $v['oimg'] = '/img_cache/220/' . $this->extractFileName($v['img']) . '.webp';
        }
        $jinfo->address = $addressArray;


        return dataReturn(0, 'success', [
            'info' => $info,
            'clist'=>$clist,
            'jinfo'=>$jinfo->toArray(),
        ]);
    }


    /**
     * 店铺新闻页面
     * @param $param
     * @param int $type
     * @return array
     */
    public function getNews($param, $type = 1)
    {
        if ($type == 1) {
            $userInfo = getUserInfo();
        } else {
            $userInfo = getFrontUserInfo();
        }

        $limit = isset($param['limit']) ? $param['limit'] : 6;
        $info = $this->getStoreInfo($param);

        //新闻

        $articleModel = new Article();
        $alist = $articleModel->field('*')->where(['seller_id' => $param['id']])->order('id desc')->paginate([
            'list_rows' => $limit,
            'query' => [
                'id' => $param['id']
            ],
        ]);


        if (isset($param['news-id']) > 0) {

            $articleModel->where('id' , $param['news-id'])->inc('views',1)->update();;

            $ainfo = $articleModel->findOne(['id' => $param['news-id']], '*')['data'];

            //上一条
            $where[]= ['seller_id','=',$info['id']];
            $where[] =['id','<',$param['news-id']];

            $prev =  $articleModel->where($where)->max('id');
            if ($prev>0){
                $prev = $articleModel->findOne(['id'=>$prev],'id,title')['data']->toArray(); ;
            }else{
                $prev ='无';
            }


            unset($where[1]);

            $where[] =['id','>',$param['news-id']];



            $next =  $articleModel->where($where)->min('id');


            if ($next>0){
                $next = $articleModel->findOne(['id'=>$next],'id,title')['data']->toArray(); ;
            }else{
                $next ='无';
            }


        }

        $isFollow = $this->getFollow($param);

        $goodsCateModel = new GoodsCate();
        $goodsCateRelation = new GoodsCateRelation();

        $qlist = $goodsCateRelation->field('cate_id, ANY_VALUE(cate_pid) as cate_pid')->where(['seller_id' => $info['id']])->group('cate_id')->select()->toArray();

        foreach ($qlist as $k => $v) {
            $qlist[$k]['name'] = $goodsCateModel->where(['id' => $v['cate_id']])->column('name')[0];
            $qlist[$k]['num'] = $goodsCateRelation->field('goods_id')->where(['cate_id' => $v['cate_id'], 'seller_id' => $param['id']])->count();

        }


        $clist = buildCategoryTree($qlist, 0, 'cate_id', 'cate_pid');


        return dataReturn(0, 'success', [
            'info' => $info,
            'ainfo' => isset($ainfo) ? $ainfo : array(),
            'list' => $alist->all(),
            'isFollow' => $isFollow,
            'pages' => $alist->render(),
            'last_page' => $alist->lastPage(),
            'total' => $alist->total(),
            'current_page' => $alist->currentPage(),
            'prev'=>$prev??'',
            'next'=>$next??'',
            'clist'=>$clist


        ]);

    }

    /**
     * 获取商户信息
     * @param int $sellerId
     * @param int $type
     * @return array
     */
    public function getInfo($param, int $type = 1): array
    {
        $goodsCateModel = new GoodsCate();
        if ($type == 1) {
            $userInfo = getUserInfo();
        } else {
            $userInfo = getFrontUserInfo();
        }

        $info = $this->getStoreInfo($param);
  
        $where[] = ['is_del', '=', 2];
        $where[] = ['is_show', '=', 1];
        $where[] = ['is_copy', '=', 0];

        $where[] = ['seller_id', '=', $info['id']];
        //产品
        $goodsList = (new Goods())->where($where)->order('sales desc')
            ->limit(8)->column('id,seller_id,name,slider_image,price,sku,brand_id,stock,listprice');

        foreach ($goodsList as $ks => $vos) {
            //  $goodsList[$ks]['slider_image'] = json_decode($vos['slider_image'], true)['0'];
 
            $catelist = (new GoodsCateRelation)->getAllList(['goods_id' => $vos['id']], 'cate_id')['data']->toArray();
            $tasy = [];
            foreach ($catelist as $k => $v) {

                $tasy[] = $v['cate_id'];

            }
            $asy = array_unique($tasy);

            $wherec = [];
            $tam = [];

            if (count($asy) > 0) {
                $wherec[] = ['id', 'in', $asy];
 
                $arrCate = $goodsCateModel->getAllList($wherec, 'name', 'id desc', 5)['data']->toArray();

                foreach ($arrCate as $v) {
                    $tam[] = $v['name'];
                }
                $goodsList[$ks]['cate_name'] = is_array($tam) ? implode(',', $tam) : $tam;

            } else {

                $goodsList[$ks]['cate_name'] = '---';
            }


        }


        $goodsCateModel = new GoodsCate();
        $goodsCateRelation = new GoodsCateRelation();
        $goodsModel = new Goods();


        $qlist = $goodsCateRelation->field('cate_id, ANY_VALUE(cate_pid) as cate_pid')->where(['seller_id' => $param['id']])->group('cate_id')->select()->toArray();

        foreach ($qlist as $k => $v) {
            $qlist[$k]['name'] = $goodsCateModel->where(['id' => $v['cate_id']])->column('name')[0];
            $qlist[$k]['num'] = $goodsCateRelation->field('goods_id')->alias('c')
                ->leftJoin([$goodsModel::getTable() => 'g'], 'g.id = c.goods_id and g.is_copy = 0')
                ->where(['c.cate_id' => $v['cate_id'], 'c.seller_id' => $param['id'],'g.is_show'=>1])->count();

        }


        $clist = buildCategoryTree($qlist, 0, 'cate_id', 'cate_pid');

        //分类
        $goodsList = forDate($goodsList);
        $info['goods_list'] = $goodsList;
        $info['create_time'] = date('Y-m-d', strtotime($info['create_time']));
        $info['follow_num'] = formatPopulation($info['follow_num']);



        // 是否关注
        $isFollow = $this->getFollow($param);

        //新闻
        $articleModel = new Article();
        $alist = $articleModel->field('*')->where(['seller_id' => $param['id']])->order('id desc')->limit(6)->select();



        $info['alist'] = $alist;


        return dataReturn(0, 'success', compact('info', 'isFollow','clist'));
    }

    /**
     * 获取商户列表
     * @param array $param
     * @return array
     */
    public function getStoreList(array $param,$type=1): array
    {
        $limit = $param['limit'] ?? 12;
        $cateId = $param['cid'] ?? 0;

        // 多选筛选参数（逗号分隔）
        $cids = array_values(array_filter(array_map('intval', explode(',', (string)($param['cids'] ?? '')))));
        $types = array_values(array_filter(array_map('intval', explode(',', (string)($param['types'] ?? '')))));

        $seller = new Seller();
        $articleModel = new Article();
        $goods = new Goods();

        // 分类统计（同时用于筛选时展开子分类）
        $cate_list = $this->getCategoryStats();

        $cateIds = [];
        if (!empty($cids)) {
            foreach ($cate_list as $node) {
                if (in_array((int)$node['id'], $cids, true)) {
                    $cateIds[] = (int)$node['id'];
                    foreach (($node['children'] ?? []) as $ch) {
                        $cateIds[] = (int)$ch['id'];
                    }
                }
            }
            $cateIds = array_values(array_unique($cateIds));
        }

        if($type == 1){
            $list = $seller->getAllList(['status' => 1,'is_xn'=>0  ], 'id,name,code,cate_id,type_id', 'id desc', 10000)['data']->toArray();
        }elseif($type == 3 ){
            $list = $seller->getAllList(['status' => 1  ], 'id,name,code,cate_id,type_id', 'id desc', 10000)['data']->toArray();
        }elseif($type == 4 ){
            $list = $seller->field('id,name,code,fname,web,cate_id,type_id')
                ->where(['status' => 1 ])
                ->whereOr(['open'=>0])
                ->order('id desc')
                ->select()->toArray();
        }else{
            $list = $seller->field('id,name,code,fname,web,cate_id,type_id')
                ->where(['status' => 1,'is_xn'=>1 ])
                ->whereOr(['open'=>0])
                ->order('id desc')
                ->select()->toArray();
        }

        // type 4 / else 分支：批量补充商品数量
        if ($type != 1 && $type != 3) {
            $sellerIds = array_column($list, 'id');
            if ($sellerIds) {
                $goodsCounts = $goods->where('seller_id', 'in', $sellerIds)
                    ->group('seller_id')
                    ->column('COUNT(*) as count', 'seller_id');

                foreach ($list as $k => $v){
                    $list[$k]['class'] = $v['web'];  // web直接使用
                    $list[$k]['class1'] = $goodsCounts[$v['id']] ?? 0;
                }
            }
        }

        // 目录分类 / 店铺类型 筛选
        if (!empty($cateIds) || !empty($types)) {
            $list = array_values(array_filter($list, function ($v) use ($cateIds, $types) {
                if (!empty($cateIds)) {
                    $own = array_filter(array_map('intval', explode(',', (string)$v['cate_id'])));
                    if (!array_intersect($own, $cateIds)) {
                        return false;
                    }
                }
                if (!empty($types) && !in_array((int)$v['type_id'], $types, true)) {
                    return false;
                }
                return true;
            }));
        }

        $slist = $this->groupByCodePrefix($list);

        // 所有的商品
        //获取推荐
        $tseller = $seller->getAllList(['isT' => 1 ,'is_xn'=>0], 'shop_logo,id,name', 'id asc', 48);

        //最新加入
        $nseller = $seller->getAllList(['status' => 1,'is_xn'=>0 ], 'shop_logo,id,name,desc', 'id desc', 4);
        //推荐
        $tnseller = $seller->getAllList(['status' => 1, 'isT' => 1,'is_xn'=>0 ], 'shop_logo,id,name,desc', 'id asc', 4);
        //新闻

        $wh[] = ['seller_id','>',0] ;
        $alist = $articleModel->getAllList($wh, '*', 'id desc', 6);

        $goodsCateModel = new GoodsCate();

        $alllist = $goodsCateModel->getAllList([
            'status' => 1,
        ], 'id,name,pid,amount', 'amount desc')['data'];

        $cclist = $alllist->toArray();
        $blist = $this->buildCategoryTree($cclist, 0);

        return dataReturn(0, 'success', [

            'slists' => $blist,
            'clist' => $alllist,
            'alist'=>$alist['data'],
            'cate_id' => $cateId,
            'tseller' => $tseller['data'],
            'nseller' => $nseller['data'],
            'tnseller' => $tnseller['data'],
            'slist' => $slist,
            'cate_list' => $cate_list
        ]);


    }

    /**
     * @return array
     */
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
            $grouped[$prefix]['list'][] = $item;

            // 递增该分组的计数
            $grouped[$prefix]['num']++;
        }

        // 按字母顺序排序
        ksort($grouped);

        return $grouped;
    }

    private function getCategoryStats()
    {

        $seller = new  Seller();
        // 查询所有商家的分类ID


        // 获取所有分类并按父级分组
        $allCates = GoodsCate::field('id,pid,name')
            ->select()
            ->toArray();

        // 构建分类树结构
        $categoryTree = [];
        $childMap = []; // 父级ID => [子分类数组]

        foreach ($allCates as $cate) {
            if ($cate['pid'] == 0) {
                // 顶级分类
                $categoryTree[$cate['id']] = [
                    'id' => $cate['id'],
                    'name' => $cate['name'],
                    'children' => [],
                    'shop_count' => 0
                ];
            } else {
                // 子分类暂存
                $childMap[$cate['pid']][] = [
                    'id' => $cate['id'],
                    'name' => $cate['name'],
                    'shop_count' => 0
                ];
            }
        }

        // 将子分类挂载到父级
        foreach ($childMap as $pid => $children) {
            if (isset($categoryTree[$pid])) {
                $categoryTree[$pid]['children'] = $children;
            }
        }

        // 统计店铺数据
        $sellerCounts = $seller->field('cate_id,count(*) as count')
            ->where(['open'=>1])
            ->group('cate_id')
            ->select()
            ->column('count', 'cate_id');

        // 分配统计数量
        $uncategorized = 0;
        foreach ($sellerCounts as $cateId => $count) {
            $found = false;
            foreach ($categoryTree as &$parent) {
                foreach ($parent['children'] as &$child) {
                    if ($child['id'] == $cateId) {
                        $child['shop_count'] += $count;
                        $parent['shop_count'] += $count;
                        $found = true;
                        break;
                    }
                }
                if ($found) break;
            }

            if (!$found) {
                // 检查是否是顶级分类
                if (isset($categoryTree[$cateId])) {
                    $categoryTree[$cateId]['shop_count'] += $count;
                } else {
                    $uncategorized += $count;
                }
            }
        }

        // 添加未分类项
        $result = array_values($categoryTree);
        if ($uncategorized > 0) {
            $result[] = [
                'id' => 0,
                'name' => '未分类',
                'children' => [],
                'shop_count' => $uncategorized
            ];
        }

        return $result;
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
     * 处理入驻申请
     * @param array $param
     * @param int $type
     * @return array
     */
    public function doApply(array $param, int $type = 1): array
    {


        $userInfo = getUserInfo();
        if ($type == 2) {
            $userInfo = getFrontUserInfo();
        }

        if (empty($userInfo)) {
            return dataReturn(-403, '请先登录');
        }

        try {
            validate(ApplyValidate::class)->check($param);
        } catch (ValidateException $e) {
            return dataReturn(-10, $e->getError());
        }





        // 如果是个人，则身份证不能为空
        if ($param['apply_type'] == 1 && (empty($param['id_card_front']) || empty($param['id_card_back']))) {
            return dataReturn(-11, '身份证正反面不能为空');
        }

        $img = isset($param['business_pic'])?$param['business_pic']:$param['imagesurl'];




        // 如果是商户，则营业执照不能为空
        if ($param['apply_type'] == 2 && empty($img) ) {
            return dataReturn(-12, '营业执照不能为空');
        }


        $sellerJoinApplyModel = new SellerJoinApply();
        // 该用户是否申请过（仅未删除且未拒绝的申请才占用名额）
        $has = $sellerJoinApplyModel->findOne([
            ['user_id', '=', $userInfo['id']],
            ['status', '<>', 3],
            ['is_del', '=', 1]
        ])['data'];





        if (!empty($has)) {
            return dataReturn(-15, '您有一条申请正在处理，请勿重复申请');
        }

        // 手机号是否已经有过（仅未删除且未拒绝的申请才占用名额）
        $has = $sellerJoinApplyModel->findOne([
            ['phone', '=', $param['phone']],
            ['status', '<>', 3],
            ['is_del', '=', 1]
        ])['data'];

        if (!empty($has)) {
            return dataReturn(-14, '该手机号已经申请，不可重复申请');
        }

        $seller  = new Seller();
        $has1 =    $seller->findOne([
             'phone'=>$param['phone'] ,
         ])['data'];
     


        if (!empty($has1)) {
            return dataReturn(-14, '该手机号已经申请，不可重复申请');
        }

        $sellerTypeInfo = (new SellerType())->findOne(['id' => $param['supplier_type']])['data'];


        $res = $sellerJoinApplyModel->insertOne([
            'user_id' => $userInfo['id'],
            'seller_name' => $param['seller_name'],
            'contacts' => $param['contacts'],
            'phone' => $param['phone'],
            'cate_id' => $param['cate_id'],
            'type_id' => $sellerTypeInfo['id'],
            'apply_type' => $param['apply_type'],
            'status' => 1, // 待审核
            'id_card_front' => $param['id_card_front'],
            'id_card_back' => $param['id_card_back'],
            'business_pic' => $img,
            'is_del' => 1,
            'is_ensure' => $sellerTypeInfo['is_ensure'],
            'create_time' => now()
        ]);



        if ($res['code'] != 0) {

            Log::error('商户申请错误: ' . var_export($res, true));
            return dataReturn(-15, '系统异常，请联系管理员');
        }

        return dataReturn(0, '申请成功，请耐心等待审核');
    }

    /**
     * 获取基础的数据
     * @return array
     */
    public function getSellerData(): array
    {
        return dataReturn(0, 'success', [
            'cate' => (new SellerCate())->getAllList([], 'id as value,name as text')['data'],
            'type' => (new SellerType())->getAllList([], 'id as value,name as text')['data']
        ]);
    }

    public function getCname($parm)
    {

        $seller = new seller();
        if ($parm) {
            $list = $seller->field('id,name,code')->where(['open'=>1])->whereIn('cate_id', $parm)->select();
        } else {
            $list = $seller->field('id,name,code')->where(['open'=>1])->select();
        }
        return $this->groupByCodePrefix($list);
    }

    public function getTname($parm)
    {

        $seller = new seller();
        if ($parm ) {
            $list = $seller->field('id,name,code')->where(['open'=>1])->whereIn('type_id', $parm)->select();
        } else {
            $list = $seller->field('id,name,code')->where(['open'=>1])->select();
        }

        return $this->groupByCodePrefix($list);
    }

    public function getSname($parm)
    {

        $seller = new seller();
        if ($parm) {
            $where[] = ['name', 'like', '%' . $parm . '%'];
            $where[] = ['open','=',1];
            $list = $seller->field('id,name,code')->where($where)->select();
        } else {
            $list = $seller->field('id,name,code')->select();
        }
        return $this->groupByCodePrefix($list);
    }

    public function getStore($param, int $type = 1)
    {


        $goodsCateModel = new GoodsCate();
        if ($type == 1) {
            $userInfo = getUserInfo();
        } else {
            $userInfo = getFrontUserInfo();
        }

        $info = (new Seller())
            ->with(['type'])
            ->field('id,type_id,name,shop_logo,follow_num,desc,contacts,phone,address,score,desc_match,seller_service,express_service,create_time,view,cate_id,tel,qq,shop_pic,brand_id,cate_id,web')
            ->where(['id' => $param['id'] ])->find()->toArray();
//  ->where(['id' => $param['id'],'open'=>1])->find()->toArray();
        //产品

        $goodsQuery = (new Goods())->alias('g')->where('g.seller_id', $info['id']);

        $cateId = $param['cid'] ?? 0;
        if ($cateId > 0) {
            $allCateIds = $this->getAllChildIds($cateId, $goodsCateModel);

            $goodsQuery->join('goods_cate_relation gcr', 'gcr.goods_id = g.id')
                ->field('g.*, g.id as goods_id')
                ->where('gcr.cate_id', 'in', $allCateIds)
                ->group('g.id');
        }

        $where[] = ['is_del', '=', 2];
        $where[] = ['is_show', '=', 1];
        $where[] = ['is_copy', '<>', 1];

        $goodsList = $goodsQuery->where($where)->order('sales desc')
            ->paginate(
                [
                    'list_rows' => $param['limit'],
                    'query' => [
                        'id' => $param['id'],
                        'cid'=> $cateId,
                    ],
                ]
            );

        $cateMap = [];
        $categoryCount = [];
        $categoryIds = [];

        foreach ($goodsList as $ks => $vos) {
            // 品牌信息处理（保持不变）
            $ban = (new GoodsBrands())->findOne(['id' => $vos['brand_id']], 'name,enname');
            $goodsList[$ks]['brand_name'] = $ban['data'] ? $ban['data']['name'].'/'.$ban['data']['enname'] : '---';

            // 获取商品关联分类ID
            // 获取分类ID并统计
            $catelist = (new GoodsCateRelation)->getAllList(['goods_id' => $vos['id']], 'cate_id')['data']->toArray();
            $asy = array_unique(array_column($catelist, 'cate_id'));

            foreach ($asy as $cateId) {
                $categoryCount[$cateId] = ($categoryCount[$cateId] ?? 0) + 1;
                if (!in_array($cateId, $categoryIds)) {
                    $categoryIds[] = $cateId;
                }
            }

            // 填充分类名称（优化后版本）
            $goodsList[$ks]['cate_name'] = '---';
            if (!empty($asy)) {
                $tam = [];
                foreach ($asy as $cateId) {
                    if (isset($cateMap[$cateId])) { // 后续会定义$cateMap
                        $tam[] = $cateMap[$cateId]['name'];
                    }
                }
                $goodsList[$ks]['cate_name'] = $tam ? implode(',', $tam) : '---';
            }
        }

        // 2. 批量查询分类信息



        $allGoodsCateIds = (new GoodsCateRelation())
            ->alias('gcr')
            ->join('goods g', 'g.id = gcr.goods_id')
            ->where('g.seller_id', $info['id'])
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
            ->join('goods g', 'g.id = gcr.goods_id')
            ->where('g.seller_id', $info['id'])
            ->group('gcr.cate_id')
            ->column('COUNT(*) as count', 'gcr.cate_id');




        // 构建完整分类树（带数量）
        foreach ($fullCates as &$cate) {
            $cate['count'] = $cateCountMap[$cate['id']] ?? 0;
        }

        // ================ 构建分类树 ================
        $currentCateId = $param['cid'] ?? 0;
        $cates = $this->buildTree($fullCates, 0, $currentCateId, $goodsCateModel);








        // 新增：获取当前分类路径
        $currentCatePath = [];
        if (isset($param['cid']) > 0) {
            $currentCatePath = $this->getCatePath($param['cid'], $goodsCateModel);
        }






        $pager = $goodsList->render();
        //分类
        $goodsList = forDate($goodsList);
        $info['goods_list'] = $goodsList;
        $info['cate_list'] = $cates;
        $info['current_cate'] = [ // 新增当前分类信息
            'id' => $param['cid']??0,
            'path' => $currentCatePath
        ];



        $info['count'] = count($goodsList);
        $info['pages'] = $pager;
        $info['cid'] = $param['cid']??0;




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

// 修改后的树构建方法（增加当前分类标记）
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

// 判断子节点是否包含当前选中分类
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
    public function matchAttr($cateId, $string, $orderBy,$limit,$sid)
    {


        $goodsRuleModel = new Seller();
        $goodsModel = new Goods();
        $goodsCateRelationModel = new GoodsCateRelation();

        if($cateId > 0){
            $uk ="cateRelation.cate_id = $cateId and ";
        }else{
            $uk='';
        }



        //   $where[] = ['goods.is_del', '=', 2];
        //     $where[] = ['goods.is_show', '=', 1];
        //  $string[] = ['goods.is_copy', '<>', 1];
        $string[] = ['goods.is_open', '<>', 1];

        $goodslist = $goodsCateRelationModel->alias('cateRelation')
            ->join([$goodsModel->getTable() => 'goods'], 'cateRelation.goods_id=goods.id and goods.is_del =2 and goods.is_show = 1  ')
            ->join([$goodsRuleModel->getTable() => 'seller'], 'goods.seller_id=seller.id  ')
            ->field('goods.*, goods.id as goods_id, ANY_VALUE(seller.name) as sellername')
            ->where(" $uk seller.id = $sid ")
            ->where($string)

            ->order($orderBy)
            ->group(' goods.id ')
            ->paginate([
                'list_rows' =>  $limit,
                'query' => [
                    'id' => $sid
                ],

            ]);


        $goodslist =  $this->forDate($goodslist);





        $count = $goodslist->total();
        return dataReturn(0, 'success', [
            'list' => $goodslist,
            'count' => $count,


        ]);

    }

    function forDate($goodslist){
        $goods = new Goods();

        $seller = new Seller();
        foreach ($goodslist as $k => $v) {

            // 商品属性
            $goodslist[$k]['sellername'] = $v['sellername'] ?? $v['name'];
            $goodslist[$k]['name'] = $goods->where('id',$v['goods_id'])->value('name')??'--';

            $base =  getConfByType('base');

            $goodslist[$k]['pricex'] = sprintf("%.2f", $v['price']*$base['price1'])??'面议';
            $goodslist[$k]['shudiv'] = shudi($v['shudi']);

            if(isset(json_decode($v['slider_image'], true)[0])){
                $goodslist[$k]['slider_image'] = json_decode($v['slider_image'], true)['0'];
            }
            $where =[];
            if($v['glm']){
                $where[] = ['glm','=',$v['glm']];
                $goodslist[$k]['low'] =  $goods->field('id')->where($where)->count();
            }else{
                $goodslist[$k]['low'] = 1;
            }
            $goodslist[$k]['pcode'] = procode($v['id']);
            $listprice = json_decode($v['listprice'], true);
            $listp = [];

            if (isset($listprice)) {
                foreach ($listprice as $ks => $vs) {

                    if ($vs['price'] > 0) {
                        $listp[$ks] = $vs;
                    }

                }

            }

            $goodslist[$k]['listprice'] =    dataPrice($v) ;




        }


        return $goodslist;
    }




    public function Message($arr){
        $sid = $arr['sourceId'];
        $seller = new Seller();
        $sellerJoinApplyModel = new SellerJoinApply();
        $aid = $seller->where('id',$sid)->value('apply_id');
        $uid = $sellerJoinApplyModel->where('id',$aid)->value('user_id');
        $message = new UserMessage();
        $userId=$uid>0?$uid:$arr['sourceId'];
        $title=$arr['subject'];
        $content =$arr['content'];
        $options['sender_name']=$arr['senderCom'];
        $message->sendMessage($userId, $title, $content, $options = []);



        $arr['senderTel'];
        $arr['senderMail'];
        $arr['sourceId'];


        // return json(['code' => 0, 'msg' => '消息已发送成功']);


        return $arr['sourceId'];

    }

    public function searchName($name){
        $seller = new Seller();
        return  $seller->field('id,name')->where('name',$name)->find();

    }


    public function getProduct($param, $type = 1){
        if ($type == 1) {
            $userInfo = getUserInfo();
        } else {
            $userInfo = getFrontUserInfo();
        }

        $info = $this->getStoreInfo($param);
        $goodsModel = new Goods();
        $goodsCateModel = new GoodsCate();
        $goodsCateRelation = new GoodsCateRelation();
        $goodsModel->where(['id'=>$param['pid']])->inc('views',1)->update();
        $vinfo = $goodsModel->where('id',$param['pid'])->find();
        $vinfo['slider_image'] = json_decode($vinfo['slider_image'], true);

        $extf = str_replace('/storage/Product/', '', $vinfo['ppdf']);

        $vinfo['ext']     = pathinfo($extf, PATHINFO_EXTENSION);

        $jsonpin = $vinfo['pin'];
        $vinfo['pin'] = json_decode($vinfo['pin'], true);
        $vinfo['jsonpin'] =$jsonpin ;
        $listprice = json_decode($vinfo['listprice'], true);
        $uk = 0;

        if (isset($listprice)) {
            foreach ($listprice as $k => $v) {
                $uk += $v['price'];
            }
        }


        if($uk > 0){
            $vinfo['listprice'] = $listprice;
        }else{
            if($jsonpin){
                $vinfo['listprice'] = [[ 'num'=>'1+','price'=>$vinfo['price'] ]];
            }

        }



        $GoodsCateRelation = new GoodsCateRelation();
        $gd = $GoodsCateRelation->field('cate_id')->where(['goods_id' => $param['pid']])->select();
        $gd =$gd->toArray();

        $cate = new GoodsCate();
        $cinfo =  $cate->field('id,name')->where(['id'=>$gd[0]])->find();

        $rec = $goodsModel->alias('goods')
            ->join([$GoodsCateRelation->getTable() => 'cate'], 'cate.goods_id = goods.id and goods.is_copy = 0 ')
            ->where(['cate.cate_id' => $gd[0]['cate_id'], 'goods.seller_id' => $param['id']])
            ->limit(10)
            ->select();
        foreach ($rec as $key => $vo) {

            $rec[$key]['img'] =json_decode($vo['slider_image'], true)!=null?json_decode($vo['slider_image'], true)[0]:'';
        }



        $isFollow = $this->getFollow($param);



        $qlist = $goodsCateRelation->field('cate_id, ANY_VALUE(cate_pid) as cate_pid')->where(['seller_id' => $info['id']])->group('cate_id')->select()->toArray();

        foreach ($qlist as $k => $v) {
            $qlist[$k]['name'] = $goodsCateModel->where(['id' => $v['cate_id']])->column('name')[0];
            $qlist[$k]['num'] = $goodsCateRelation->field('goods_id')->where(['cate_id' => $v['cate_id'], 'seller_id' => $param['id']])->count();

        }


        $clist = buildCategoryTree($qlist, 0, 'cate_id', 'cate_pid');


        return dataReturn(0, 'success', [
            'info' => $info,
            'isFollow' => $isFollow,
            'clist'=>$clist,
            'vinfo'=>$vinfo,
            'cinfo'=>$cinfo,
            'gd'=>$rec,


        ]);

    }



}