<?php
// +----------------------------------------------------------------------
// | SparkShop 坚持做优秀的商城系统
// +----------------------------------------------------------------------
// | Copyright (c) 2022~2099 http://sparkshop.cn All rights reserved.
// +----------------------------------------------------------------------
// | Licensed ( http://www.apache.org/licenses/LICENSE-2.0 )
// +----------------------------------------------------------------------
// | Author: NickBai
// +----------------------------------------------------------------------
namespace app\index\controller\goods;


use app\index\controller\Base;
use app\index\service\CateService;
use app\model\goods\GoodsBrands;
use app\model\seller\Seller;
use app\model\goods\GoodsCate;
use app\service\UserService;
use think\facade\View;

class Cate extends Base
{
    public $shudi = [['id' => 1, 'name' => '国际'], ['id' => 2, 'name' => '中国大陆'], ['id' => 3, 'name' => '中国台湾']];

    public function index(CateService $cateService)
    {
        $cateId = input('param.id', 0);
        $level = input('param.level', 1);
        $limit = input('param.limit', 20);
        $sortPrice = input('param.p_s', 'asc');
        $search = input('param.search');


        if (!empty($search)) {

            $cateInfo = $cateService->searchGoods($search, $limit);
            View::assign($cateInfo['data']);

        } else {

            $cateInfo = $cateService->getCateList($cateId, $level, $limit, $sortPrice);
            $res = $cateService->getSInfo($cateId);


            View::assign($cateInfo['data']);
            View::assign('rec', $res['rec']);
            View::assign('hotSale', $res['hotSale']);
            View::assign('purchaselist', $res['purchaselist']);
            View::assign('supplylist', $res['supplylist']);

        }


        return View::fetch();


    }

    public function cates(CateService $cateService)
    {

        $cateId = input('param.id', 0);
        $level = input('param.level', 1);
        $limit = input('param.limit', 20);
        $sortPrice = input('param.p_s', 'asc');
        $search = input('param.search');

        $cateInfo = $cateService->getOneCateList($cateId);
        View::assign($cateInfo['data']);
        View::assign('isMenu',1);
        return View::fetch('goods/cate/cate');
    }

    public function catesall(CateService $cateService)
    {

        $cateId = input('param.id', 0);
        $level = input('param.level', 1);
        $limit = input('param.limit', 20);
        $sortPrice = input('param.p_s', 'asc');
        $search = input('param.search');

        $cateInfo = $cateService->getOneCateList($cateId);
        View::assign($cateInfo['data']);
        return View::fetch('goods/cate/cateall');

    }


    public function ajaxPro(CateService $cateService)
    {






        $cateId = input('param.id', 0);
        $limit = input('param.limit', 60);
        $str = input('param.str');
        $name = input('param.name');
        $tname = input('param.tname');
        $nid = input('param.nid');
        $ut = input('param.ut');
        $brand_id = input('param.brand_id');
        $seller_id = input('param.seller_id');
        $shudi_id = input('param.shudi_id');
        $sortname = input('sortname')??'views';
        $sorttype = input('sorttype')??'desc';
        $stock = input('stock');
        $minprice = input('minprice') ? input('minprice') : 0;
        $maxprice = input('maxprice') ? input('maxprice') : 0;
        $bnum = input('bnum') ? input('bnum') : 0;
        $se = input('param.search','');
        $zhedie = input('zhedie')??1;
        
        $qid = input('param.qid', 0); // 促销


        if ($sortname) {
            $order = 'goods.' . $sortname . ' ' . $sorttype;
        } else {
            $order = input('param.order', 'goods.id asc');
        }

        $wg = $search = $nut = $ids =  [];
        if ( (is_array($ut) || isset($brand_id[0]) > 0 || isset($shudi_id[0]) > 0 || isset($seller_id[0]) > 0 || $se) ) {
            if (is_array($ut)) {

                foreach ($ut as $k => $v) {

                    foreach ($v['id'] as $id) {

                        // $wg[] = ['value.val_id', '=', $ids];
                        $ids[]=$id;

                    }
                }
                // $ut['attrs'] = $ut;
            }

            if($se){
                $wg[] = ['goods.name|goods.sku', 'like', '%' . $se . '%'];
            }


            if ($brand_id > 0) {
                $wg['goods.brand_id'] = $brand_id;
                $ut['brand_id']['title'] = '品牌';
                $ut['brand_id']['id'] = $brand_id;
                $sname = GoodsBrands::fieLd('name,enname')->find($brand_id);
                $ut['brand_id']['item'] = $sname->name . '/' . $sname->enname;
            }
            if ($shudi_id > 0) {
                $wg['goods.shudi'] = $shudi_id;
                $ut['shudi_id']['title'] = '品牌属地';
                $ut['shudi_id']['id'] = $shudi_id;
                $j = $shudi_id[0] - 1;
                $sname = $this->shudi[$j];
                $ut['shudi_id']['item'] = $sname['name'];
            }
            if ($seller_id > 0) {
                $wg['goods.seller_id'] = $seller_id;
                $ut['seller_id']['title'] = '供应商';
                $ut['seller_id']['id'] = $seller_id;
                $sname = Seller::fieLd('name')->find($seller_id);
                $ut['seller_id']['item'] = mb_substr($sname->name, 0, 1, 'UTF-8') . '**' . mb_substr($sname->name, -1, 1, 'UTF-8');

            }
            if ($sortname == 'is_hot' || $sortname == 'is_recommend' || $sortname == 'is_new') {
                $wg[$sortname] = 1;
            }


            $search = $cateService->matchAttr($cateId, $wg, $order, $limit,  $ids ,$zhedie);
        }





        if (is_array($ut)) {
            foreach ($ut as $k => $v) {

                if($k == 'shudi_id' || $k == 'seller_id' || $k == 'brand_id' ){

                    $nut[$k]['title'] =  $v['title'] ;
                    $nut[$k]['item'] =  $v['item'] ;
                    $nut[$k]['name'] =  $k ;
                    $nut[$k]['id'] = $v['id'][0];

                } else{

                    $nut[$k]['title'] =  $v['title'][0] ;
                    $nut[$k]['item'] =  $v['name'][0] ;
                    $nut[$k]['id'] = $v['id'][0];
                    $nut[$k]['name'] =  $k ;
                }


            }
        }




        //搜索
        if (isset($search['data'])) {
            $count = $search['data']['count'];
            if ($count < 1) {
                $info['code'] = -1;
                $info['count'] = $count;
                $info['data']['nut'] = $nut;
            } else {

                $info = $search;
                $info['data']['kname'] = ['name' => $name, 'tname' => $tname, 'nid' => $nid];
                $info['data']['nut'] = $nut;
                $info['data']['count'] = $count;

            }

            return json($info);
            exit;


        } else {



            if ($sortname == 'is_hot' || $sortname == 'is_recommend' || $sortname == 'is_new'  || $sortname == 'is_free'  || $sortname == 'is_discount') {

                $whe[] = ['goods.' . $sortname, '=', 1];
            } else {
                $whe = [];
            }

            if ($qid == 1 ){
                $whe[] = ['goods.is_discount' , '=', 1];
            }

            if (isset($minprice) || isset($maxprice) || isset($bnum)) {

                if ($minprice == 0) {
                    $whe[] = ['goods.price', '>=', 0];
                } else {
                    $whe[] = ['goods.price', '>=', $minprice / 3];
                }

                if ($maxprice == 0) {
                    $whe[] = ['goods.price', '>=', 0];
                } else {
                    $whe[] = ['goods.price', '<=', $maxprice / 3];
                }

                if ($bnum == 0) {
                    $whe[] = ['goods.stock', '>=', 0];
                } else {
                    $whe[] = ['goods.stock', '>', $bnum];
                }
            }
            if (isset($stock) && $stock == 1) {
                $whe[] = ['goods.stock', '>', 0];
            }
            if (isset($stock) && $stock == 2) {
                $whe[] = ['goods.stock', '>=', 0];
            }
            if ($sortname == 'comprehensive'){
                $zh=1;
            }else{
                $zh=0;
            }
            $info = $cateService->getCateGoods($cateId, $limit, $order, '', $whe,$zhedie,$zh);

            /***虚拟产品***/


            $base = getConfByType('base');
            $xn = $base['xvni']??1;

            $user = new UserService();
            $uid = session('home_user_id');
            $userinfo=[];
            if($uid > 0) {
                $userinfo = $user->getUserInfo($uid)['data']['userInfo'];
            }else{
                $userinfo['group_id']=0;
            }

            if($xn >1  && $userinfo['group_id']  != 1 && $info['code'] == 0 ) {
                $listArray = $info['data']['list']->toArray();
                $yuan = $info['data']['list']->total();
                if ( $listArray['data'] && $yuan >=60) {

                    $total = $info['data']['list']->total() * $xn;
                    $data = $listArray['data'];
                    $perPage = $listArray['per_page'] ?? 60;

                    // 先展示真实产品
                    $hasRealProducts = count($data);

                    // 如果真实产品已经够一页，直接显示
                    if ($hasRealProducts >= $perPage) {
                        // 不做任何处理，完全展示真实产品
                    }

                    $currentPage = input('page') ?? 1;


                    $lastPage = ceil($total / $perPage);
                    $listArray['total'] = $total;
                    $listArray['last_page'] = $lastPage;
                    $listArray['current_page'] = $currentPage;
                    $info['data']['list'] = $listArray;
                } else {
                    $listArray = $info['data']['list']->toArray();
                    // 获取原始数据
                    $data = $listArray['data'];


                    // 创建新的数据数组
                    $newData = $data;
                    // 从配置获取复制数量，默认7个
                    //   $xn = config('app.xvni', 1);
                    $total = $info['data']['list']->total() * $xn;
                    $ndata = $cateService->getAllRealProductsByCate($cateId, $whe, $order);
                    foreach ($ndata as $product) {
                        // 每个产品复制$xn个变体
                        for ($i = 1; $i <= $xn; $i++) {
                            $copy = (array)$product;
                            // 使用不同的后缀
                            $suffixes = [
                                ' (促销特价)',
                                ' (经济实惠)',
                                ' (批量优惠)',
                                ' (厂家直供)',
                                ' (现货速发)',
                                ' (品质优选)',
                                ' (热销推荐)',
                                ' (批发零售)',
                                ' (热卖供应)',
                                ' (工厂直销)',
                                ' (优质推荐)',
                                ' (爆款热销)',
                                ' (新品上市)',
                                ' (限时特价)',
                                ' (节日促销)'
                            ];
                            $suffixIndex = ($i - 1) % count($suffixes);
                            $copy['name'] = $product['name'] . $suffixes[$suffixIndex];

                            // 修改SKU
                            $copy['sku'] = $product['sku'] . '-V' . $i;

                            // 修改价格（让每个变体价格都不同）
                            $priceMultiplier = 0.85 + ($i * 0.04);
                            // $copy['price'] = round($product['price'] * $priceMultiplier, 2);

                            // 修改销量（每个变体销量都不同）
                            if (isset($product['sales'])) {
                                $salesMultiplier = 0.3 + ($i * 0.1);
                                $copy['sales'] = intval($product['sales'] * $salesMultiplier);
                            }

                            // 标记为变体
                            $copy['is_variant'] = true;
                            $copy['variant_index'] = $i;

                            $newData[] = $copy;
                        }
                    }
                    // 打乱顺序，让变体和原产品混合
                    shuffle($newData);
                    // 重新计算分页信息
                    $perPage = $listArray['per_page'] ?? 60;
                    //  $currentPage = $listArray['current_page'] ?? 1;

                    $currentPage = input('page') ?? 1;


                    $lastPage = ceil($total / $perPage);


                    // 获取当前页的数据
                    $offset = ($currentPage - 1) * $perPage;
                    $currentPageData = array_slice($newData, $offset, $perPage);

                    // 更新数据
                    $listArray['data'] = $currentPageData;
                    $listArray['total'] = $total;
                    $listArray['last_page'] = $lastPage;
                    $listArray['per_page'] = $perPage;
                    $listArray['current_page'] = $currentPage;

                    $info['data']['list'] = $listArray;

                }
            }



            /*****/
            return json($info);


        }
    }



    public function product(CateService $cateService){

        $info = $cateService->getPromotion();



        View::assign([
            'info' => $info['data']['info']
        ]);

        return View::fetch( );
    }



    /**
     * 获取前台广告列表
     */
    public function hotlist(CateService $advService)
    {
        try {
            $param = input('param.');

            // 只获取审核通过的广告
            $param['status'] = 1;

            // 调用服务类获取前台广告
            $result = $advService->getFrontAdvList($param);

            return json($result);

        } catch (\Exception $e) {
            return json([
                'code' => -1,
                'msg' => '获取失败: ' . $e->getMessage(),
                'data' => []
            ]);
        }
    }

    /**
     * 获取分类列表
     */
    public function categories(GoodsCate $goodsCateModel)
    {
        try {
            $cate = $goodsCateModel->getAllList([
                'status' => 1,
                'pid' => 0
            ], 'id,pid,name', 'sort asc')['data']->toArray();

            return json([
                'code' => 0,
                'msg' => 'success',
                'data' => $cate
            ]);

        } catch (\Exception $e) {
            return json([
                'code' => -1,
                'msg' => '获取失败: ' . $e->getMessage(),
                'data' => []
            ]);
        }
    }

    /**
     * 获取单个广告详情
     */
    public function detail(CateService $advService)
    {
        try {
            $id = input('param.id', 0);

            if (empty($id)) {
                return json(['code' => -1, 'msg' => '广告ID不能为空']);
            }

            // 获取广告信息
            $advInfo = Db::name('website_hot')
                ->where('id', $id)
                ->where('status', 1) // 只获取审核通过的
                ->field('id,name,desction,pic_url,size,cate_id,tag,target_url,create_time')
                ->find();

            if (empty($advInfo)) {
                return json(['code' => -1, 'msg' => '广告不存在或未通过审核']);
            }

            return json([
                'code' => 0,
                'msg' => 'success',
                'data' => $advInfo
            ]);

        } catch (\Exception $e) {
            return json([
                'code' => -1,
                'msg' => '获取失败: ' . $e->getMessage(),
                'data' => []
            ]);
        }
    }

    /**
     * 按分类获取广告
     */
    public function byCategory(CateService $advService)
    {
        try {
            $param = input('param.');

            if (empty($param['cate_id'])) {
                return json(['code' => -1, 'msg' => '分类ID不能为空']);
            }

            // 只获取审核通过的广告
            $param['status'] = 1;
            $param['cate_id'] = $param['cate_id'];

            // 调用服务类获取前台广告
            $result = $advService->getFrontAdvList($param);

            return json($result);

        } catch (\Exception $e) {
            return json([
                'code' => -1,
                'msg' => '获取失败: ' . $e->getMessage(),
                'data' => []
            ]);
        }
    }

    /**
     * 获取热门广告
     */
    public function hot(CateService $advService)
    {
        return View::fetch( );
    }

    /**
     * 统计广告点击量
     */
    public function click()
    {
        try {
            $id = input('param.id', 0);

            if (empty($id)) {
                return json(['code' => -1, 'msg' => '广告ID不能为空']);
            }

            // 更新点击量
            Db::name('website_hot')
                ->where('id', $id)
                ->where('status', 1)
                ->inc('click_count', 1)
                ->update();

            return json(['code' => 0, 'msg' => 'success']);

        } catch (\Exception $e) {
            return json(['code' => -1, 'msg' => '统计失败']);
        }
    }

}