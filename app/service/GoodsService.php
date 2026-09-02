<?php
// +----------------------------------------------------------------------
// | SparkShop 坚持做优秀的商城系统
// +----------------------------------------------------------------------
// | Copyright (c) 2022~2099 http://sparkshop.cn All rights reserved.
// +-----------------------------------------------------use app\model\goods\Goods;
//use app\model\goods\GoodsAttr;
//use app\model\goods\GoodsCate;
//use app\model\goods\GoodsCateRelation;
//use app\model\goods\GoodsContent;
//use app\model\goods\GoodsEnsureRelation;
//use app\model\goods\GoodsRule;
//use app\model\goods\GoodsRuleExtend;-----------------
// | Licensed ( http://www.apache.org/licenses/LICENSE-2.0 )
// +----------------------------------------------------------------------
// | Author: NickBai  <1902822973@qq.com>
// +----------------------------------------------------------------------
namespace app\service;


use app\model\goods\GoodsBrands;
use app\model\order\OrderComment;
use app\model\seller\Seller;
use app\model\user\UserCollection;
use app\model\system\Purchase;
use app\model\system\Supply;
use app\model\system\Down;
use app\model\goods\Goods;
use app\model\goods\GoodsAttr;
use app\model\goods\GoodsContent;
use app\model\goods\GoodsCate;
use app\model\goods\GoodsCateRelation;
use app\model\goods\GoodsRule;
use app\service\UserService;
use addons\coupon\service\CouponService;
use Exception;
use think\db\exception\DataNotFoundException;
use think\db\exception\DbException;
use think\db\exception\ModelNotFoundException;
use think\facade\Log;
use think\Model;
use app\model\goods\GoodsRuleTpl;
use app\model\goods\GoodsRuleItem;
use app\model\goods\GoodsRuleValue;
use app\model\goods\GoodsRuleValues;
use app\model\goods\GoodsEnsureRelation;
use think\facade\Db;

class GoodsService
{
    /**
     * 获取商品页详情信息
     * @param int $goodsId
     * @return array
     */
    public function getGoodsDetail(int $goodsId): array
    {
        try {
            $goodsModel = new Goods();
            $goodsDetail = $goodsModel->findOne([
                'id' => $goodsId,
                'is_show' => 1,
                'is_del' => 2
            ],'id,name,glm')['data'];
            if (empty($goodsDetail)) {
                return dataReturn(-10, '商品不存在');
            }



            // 增加流量量


            $goodsModel->where(['id'=>$goodsId])->inc('views',1)->update();

            $ids=[];
            if($goodsDetail['glm']){
                $ids =  $this->hasGoodsId($goodsDetail['glm'],$goodsId);
            }


 



            // $goodinfo = [];
            // $goodinfo[0] = $this->getDetail($goodsId);



 

            if(count($ids) > 0 ){
                foreach ($ids as $k=>$id){
                    $goodinfo[$k] =   $this->getDetail($id['id']);
                }
               $countl = @count($goodinfo);
           }else{
                $goodinfo[0] = $this->getDetail($goodsId);
           }
            
        
            //推荐
            $GoodsCateRelation = new GoodsCateRelation();
            $gd = $GoodsCateRelation->field('cate_id,cate_pid')->where(['goods_id' => $goodsDetail['id']])->select();
            $gd =$gd->toArray();
            
            
 
 


            $cate = new GoodsCate();

            if(isset($gd[1])){  //二级分类
                $cinfo[0] =  $cate->field('id,name')->where(['id'=>$gd[1]['cate_pid']])->find();
                $cinfo[1] =  $cate->field('id,name')->where(['id'=>$gd[1]['cate_id']])->find();
                
                
                if(!$cinfo[0]){
                   $cinfo[0] =  $cate->field('id,name')->where(['id'=>$gd[0]['cate_pid']])->find();
                $cinfo[1] =  $cate->field('id,name')->where(['id'=>$gd[0]['cate_id']])->find();    
                }
                
                
                
            }else{
                $cinfo[0]=  $cate->field('id,name')->where(['id'=>$gd[0]['cate_id']])->find();
            }

 




            $rec = $goodsModel->alias('goods')
                ->join([$GoodsCateRelation->getTable() => 'cate'], 'cate.goods_id = goods.id')
                ->where(['cate.cate_id' => $gd[0]['cate_id'], 'goods.is_recommend' => 1])
                ->limit(10)
                ->select();
            foreach ($rec as $key => $vo) {
                $rec[$key]['img'] = json_decode($vo['slider_image'], true)[0];
            }


            $hotSale = $goodsModel->getLimitList(['is_del' => 2], 10, 'id,name,slider_image,price,sales,sku,stock', 'sales desc')['data'];
            foreach ($hotSale as $key => $vo) {
                $hotSale[$key]['img'] = json_decode($vo['slider_image'], true)[0];
            }
            //采购
            $purchase = new Purchase();
            $pwhere[] = ['cate_id','like',"%|".$gd['cate_id']."|%"];
            $purchaselist = $purchase->field('id,title' )->where($pwhere)->limit(10)->select();

            //供应
            $supply = new Supply();
            $swhere[] = ['cate_id','=', $gd[1]['cate_id'] ];
            $supplylist = $supply->field('id,title')->where($swhere)->limit(10)->select();

            $coupon =  new CouponService();
            $couay['coupon_type']=1;
            $cou =  $coupon->getCanReceiveList($couay,2);



            // 是否安装了客服
            $hasChat = hasInstalled('chat');

            return  [
                'goodsDetail'=>$goodinfo,
                'goodsId'=>$goodsId,
                'hasChat'=>$hasChat,
                'countl'=>$countl,
                'rec'=>$rec,
                'hotSale'=>$hotSale,
                'purchaselist'=>$purchaselist,
                'supplylist'=>$supplylist,
                'cinfo'=>$cinfo,
                'coulist'=>$cou['data']
            ];


        } catch (Exception $e) {

            Log::error('PC试算失败:' . formatError($e));
            return dataReturn(-10, '系统错误');
        }
    }

    /**
     * 生成所有子集是否可选、库存状态 map
     * @param $goodsRuleExtend
     * @return array
     */
    protected function formatRule($goodsRuleExtend): array
    {
        $res = [];
        if (empty($goodsRuleExtend)) {
            return $res;
        }
        $goodsRuleExtend = $goodsRuleExtend->toArray();

        $allKeys = [];
        foreach ($goodsRuleExtend as $vo) {
            $allKeys[] = $vo['sku'];
        }

        foreach ($allKeys as $key => $vo) {
            $sku = $goodsRuleExtend[$key]['id'];
            // 获取keys的所有排列组合
            $allSets = $this->powerSet(explode('※', $vo));
            foreach ($allSets as $v) {
                $key = implode('※', $v);
                if (isset($res[$key])) {
                    $res[$key][] = $sku;
                } else {
                    $res[$key] = [$sku];
                }
            }
        }

        return $res;
    }

    /**
     * 取得集合的所有子集「幂集」(所有可能性)
     * @param $item
     * @return array[]
     */
    protected function powerSet($item): array
    {
        $ps = [[]];
        for ($i = 0; $i < count($item); $i++) {
            for ($j = 0, $len = count($ps); $j < $len; $j++) {
                $ps[] = array_merge($ps[$j], [$item[$i]]);
            }
        }

        return $ps;
    }

    /**
     * 移动端商品详情
     * @param int $goodsId
     * @return array
     */
    public function getMobileGoodsDetail(int $goodsId): array
    {
        try {
            $base =  getConfByType('base');
            $goodsModel = new Goods();
            $goodsDetail = $goodsModel->findOne([
                'id' => $goodsId,
                'is_show' => 1,
                'is_del' => 2
            ], 'name,spec,price,sales,slider_image,stock,unit,views,original_price,type,seller_id')['data'];
            if (empty($goodsDetail)) {
                return dataReturn(-10, '商品不存在');
            }

            $goodsDetail =  $this->getDetail($goodsId);

            $goodsDetail['price'] =  sprintf("%.2f",$goodsDetail['price']*$base['price1']);



            //  $goodsDetail['slider_image'] = json_decode($goodsDetail['slider_image'], true);

            // 商品属性
            $goodsAttrModel = new GoodsAttr();
            $goodsAttr = $goodsAttrModel->getAllList([
                'goods_id' => $goodsId
            ], 'name,value', 'id asc')['data'];

            // 商品详情
            $goodsContentModel = new GoodsContent();
            $goodsContent = $goodsContentModel->findOne([
                'goods_id' => $goodsId
            ])['data'];

            // 商品规格
            $goodsRuleModel = new GoodsRule();
            $goodsRule = $goodsRuleModel->findOne([
                'goods_id' => $goodsId
            ])['data'];

//            if (!empty($goodsRule)) {
//                $goodsRule = $goodsRule->toArray();
//                $goodsRule['rule'] = array_values(json_decode($goodsRule['rule'], true));
//            }

            // 规格的具体数据

            // 增加流量量
            $goodsModel->updateById([
                'views' => $goodsDetail['views'] + 1
            ], $goodsId);

            // 触发census插件统计
            if (hasInstalled('census')) {
                if (!empty(getUserInfo())) {
                    event('GoodsVisit', [
                        'goods_id' => $goodsId,
                        'goods_name' => $goodsDetail['name'],
                        'ip' => request()->ip(),
                        'userInfo' => getUserInfo(),
                        'user_agent' => request()->header()['user-agent']
                    ]);
                }
            }

            // 查询评价
            $OrderCommentsModel = new OrderComment();
            $comments = $OrderCommentsModel->field('count(*) as `t_total`,type')
                ->where('goods_id', $goodsId)->group('type')->select()->toArray();

            $commentTotal = count($comments);
            $goodsAppraise = 0;
            foreach ($comments as $vo) {
                if ($vo['type'] <= 2) {
                    $goodsAppraise += 1;
                }
            }

            if ($commentTotal == 0) {
                $goodPercent = 100;
            } else {
                $goodPercent = ceil($goodsAppraise / $commentTotal) * 100;
            }

            // 我的收藏
            $favorite = false;
            $userInfo = getUserInfo();
            if (!empty($userInfo)) {
                $has = (new UserCollection())->findOne([
                    'goods_id' => $goodsId,
                    'user_id' => $userInfo['id']
                ], 'id')['data'];
                if (!empty($has)) {
                    $favorite = true;
                }
            }

            // 超级会员
            $vipPlugin = hasInstalled('vip');
            $svip = [
                'vip' => $vipPlugin, // 超级会员插件
                'hasVip' => 2, // 是否开通vip
                'hasVipPrice' => 2, // 设置了vip价格
                'vipPrice' => 0 // 超级会员价格
            ];

            if ($vipPlugin) {
                $ruleId = 0;
                if ($goodsDetail['spec'] == 2) {
                    $ruleId = $goodsRuleMap[0]['id'];
                }
                $res = event('VipGoodsDetail', [
                    'goods_id' => $goodsId,
                    'user_id' => $userInfo['id'] ?? 0,
                    'rule_id' => $ruleId
                ])[0]['data'];
                $svip['hasVip'] = $res['hasVip'];
                $svip['hasVipPrice'] = $res['hasVipPrice'];
                $svip['vipPrice'] = $res['vipPrice'];
                $svip['sku2Price'] = $res['sku2Price'];
            }

            // 所属商户信息
            $sellerInfo = (new Seller())->field('id,name,shop_logo,desc_match,seller_service,express_service')
                ->where('id', $goodsDetail['seller_id'])->find();

            // 商品服务
            $ensure = (new GoodsEnsureRelation())->field('ensure_id')->with(['ensure'])->where('goods_id', $goodsId)
                ->where('seller_id', $goodsDetail['seller_id'])->select()->toArray();

            return dataReturn(0, 'success', compact('goodsDetail', 'goodsAttr', 'goodsContent',
                'goodsRule',  'commentTotal', 'goodPercent', 'favorite', 'svip', 'sellerInfo', 'ensure'));
        } catch (Exception $e) {
            Log::error('mobile试算失败:' . formatError($e));
            return dataReturn(-10, '系统错误');
        }
    }
    /**
     * 获取商品的规格详情
     * @param string $sku
     * @param int $goodsId
     * @return array
     */
    public function getGoodsRuleDetail(string $sku, int $goodsId): array
    {
        $goodsRuleExtendModel = new GoodsRuleExtend();
        $skuInfo = $goodsRuleExtendModel->findOne([
            'sku' => $sku,
            'goods_id' => $goodsId
        ], 'id,goods_id,sku,stock,original_price,price,image,spu')['data'];

        if (!empty($skuInfo)) {
            $skuInfo['original_price'] = number_format($skuInfo['original_price'], 2);
            $skuInfo['price'] = number_format($skuInfo['price'], 2);
        }

        return dataReturn(0, 'success', $skuInfo);
    }

    /**
     * 获取商品评论
     * @param array $param
     * @return array
     */
    public function getComments(array $param): array
    {
        $limit = intval($param['limit'] ?? 10) ?: 10;
        $type = $param['type'] ?? '';
        $goodsId = intval($param['goods_id'] ?? 0);

        $where = [];
        if (!empty($type)) {
            $where[] = ['type', '=', $type];
        }

        $commentsModel = new OrderComment();
        $list = $commentsModel->where('goods_id', $goodsId)->where($where)->order('id desc')->paginate($limit)
            ->each(function ($item) {
                $item->user_name = encryptName($item->user_name);
                $item->sku = str_replace('※', ' ', $item->sku);
                $item->pictures = !empty($item->pictures) ? explode(',', $item->pictures) : [];
                $item->create_time = date('Y-m-d', strtotime($item->create_time));
            });

        $appraiseNum = $commentsModel->field('type,count(*) t_total')->where('goods_id', $goodsId)->group('type')->select()->toArray();
        $finalNum = [];
        foreach ($appraiseNum as $vo) {
            $finalNum[$vo['type']] = $vo['t_total'];
        }

        return dataReturn(0, 'success', ['list' => $list, 'num' => $finalNum]);
    }

    /**
     * 根据查询分类下的商品列表
     * @param array $param
     * @return array
     */
    public function getGoodsByCateId(array $param): array
    {
        $limit = intval($param['limit'] ?? 10) ?: 10;
        $cateId = intval($param['cate_id'] ?? 0);

        $goodsCateModel = new GoodsCate();
        $cateInfo = $goodsCateModel->findOne(['id' => $cateId])['data'];
        if (empty($cateInfo)) {
            return dataReturn(-10, '分类信息错误');
        }

        // if ($cateInfo['pid'] == 0) {
        //     $cateWhere[] = ['cate_pid', '=', $cateId];
        // } else {
        $cateWhere[] = ['cate_id', '=', $cateId];
        // }

        $goodsIds = (new GoodsCateRelation())->where($cateWhere)->column('goods_id');
        if (!empty($goodsIds)) {
            $where[] = ['id', 'in', array_unique($goodsIds)];
        } else {
            return dataReturn(0, 'success', ['data' => [], 'total' => 0]);
        }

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
        return $goodsModel->getPageList($limit, $where, 'id,name,slider_image,sales,price,original_price', $orderBy);
    }

    /**
     * 获取推荐商品
     * @return array
     */
    public function getRecommendGoods(): array
    {
        $goodsModel = new Goods();
        $list = $goodsModel->getLimitList([
            'is_recommend' => 1,
            'is_del' => 2,
            'is_show' => 1,
            'status' => 2
        ], 3, 'id,name,slider_image,price,original_price');
        foreach ($list['data'] as $key => $vo) {
            $list['data'][$key]['slider_image'] = json_decode($vo['slider_image'], true)[0];
        }


        return $list;
    }

    /**
     * 商品分页列表（SPA 产品中心）
     * @param array $param 支持 keyword/cate_id/page/limit/order_by_price/order_by_sales
     * @return array
     */
    public function getGoodsList(array $param): array
    {
        $limit = isset($param['limit']) ? intval($param['limit']) : 12;
        $where[] = ['is_del', '=', 2];
        $where[] = ['is_show', '=', 1];
        $where[] = ['status', '=', 2];

        if (!empty($param['keyword'])) {
            $where[] = ['name|sku', 'like', '%' . trim($param['keyword']) . '%'];
        }

        $goodsModel = new Goods();
        if (!empty($param['cate_id'])) {
            $cateIds = (new GoodsCateRelation())->where('cate_id', intval($param['cate_id']))->column('goods_id');
            if (!empty($cateIds)) {
                $where[] = ['id', 'in', array_unique($cateIds)];
            } else {
                return dataReturn(0, 'success', ['data' => [], 'total' => 0]);
            }
        }

        $orderBy = 'id desc';
        if (!empty($param['order_by_sales'])) {
            $orderBy = 'sales desc';
        }
        if (!empty($param['order_by_price'])) {
            $orderBy = $param['order_by_price'] == 1 ? 'price asc' : 'price desc';
        }

        $list = $goodsModel->getPageList($limit, $where, 'id,name,sku,unit,moq,stock,slider_image,price,original_price,sales', $orderBy);
        // 注意：getPageList 的 data 是分页对象（数据在 items 中，没有 data 键），
        // 需先 toArray 才能遍历处理，否则判断恒为假、图片地址不会归一化
        if (($list['code'] ?? -1) == 0 && !empty($list['data'])) {
            $pageData = $list['data']->toArray();
            foreach ($pageData['data'] as $key => $vo) {
                $img = json_decode($vo['slider_image'], true);
                // JSON 数组取首图；非 JSON 的普通路径原样保留（前端会补全域名）
                $pageData['data'][$key]['slider_image'] = is_array($img) ? ($img[0] ?? '') : (string)$vo['slider_image'];
            }
            $list['data'] = $pageData;
        }

        return $list;
    }

    public function findReplace($param)
    {

        $goodsModel = new Goods();
        $word = trim($param['word'] ?? '');
        $where[] = ['rsku', 'like', "%|$word|%"];
        $list = $goodsModel->getAllList($where, 'id,name,sku', 'id desc', 20)['data']->toArray();

        if (count($list) > 0) {
            $code = 0;
            $msg = '';
        } else {
            $msg = '暂未找到改型号替代料';
            $code = -3;
        }

        return dataReturn($code, $msg, ['list' => $list]);

    }


    public function ajaxSubmitCont($param){
        $goodscont = new GoodsContent();
        $id = $param['id'];
        $cont = $param['cont'];
        $has = $goodscont->checkUnique([
            'goods_id' => $id
        ])['data'];

        if($has){
            $goodscont->where('goods_id',$id)->update(['content'=>$cont]);

        }else{
            $goodscont->insert(['goods_id'=>$id,'content'=>$cont]);
        }

        return dataReturn(0, '修改成功', []);
    }

    /**
     * @param $param
     * @return array
     * @throws DataNotFoundException
     * @throws DbException
     * @throws ModelNotFoundException
     */
    public function ajaxSubmit($param)
    {
        $seller = new Seller();
        $goods = new Goods();
        $value = new GoodsRuleValue();
        $values = new GoodsRuleValues();
        $tpl = new GoodsRuleTpl();

        $seller_id = $param['seller_id'];
        $id = $param['id'];
        $rule = $param['rule'] ?? [];
        $gid = $param['gid'];

        // 开始事务
        Db::startTrans();

        try {
            if ($rule) {
                $valIds = array_keys($rule);

                $valInfos = $values->field('id, rule_tpl_id, rule_item_id')
                    ->whereIn('id', $valIds)
                    ->select()
                    ->toArray();
                $valInfoMap = array_column($valInfos, null, 'id');

                $addData = [];
                foreach ($rule as $k => $v) {
                    if (isset($k) && isset($valInfoMap[$k])) {
                        $val = $valInfoMap[$k];
                        $cid = $tpl->where('id', $val['rule_tpl_id'])->value('cid');
                        $addData[] = [
                            'seller_id' => $seller_id ?? 0,
                            'brand_id' => $param['brand_id'],
                            'category_id' => $cid,
                            'goods_id' => $id,
                            'tpl_id' => $val['rule_tpl_id'],
                            'item_id' => $val['rule_item_id'],
                            'val_id' => $k,
                            'val_name' => $v
                        ];
                    }
                }

                $tplid = $value->where(['goods_id' => $id])->value('tpl_id');
                if ($tplid !== $gid) {
                    $value->where(['goods_id' => $id, 'tpl_id' => $tplid])->delete();
                }

                $existingValIds = $value->where(['goods_id' => $id])->column('val_id');
                $newValIds = array_keys($rule);

                // 删除不再需要的数据
                $valIdsToDelete = array_diff($existingValIds, $newValIds);
                if (!empty($valIdsToDelete)) {
                    $value->where(['goods_id' => $id])
                        ->whereIn('val_id', $valIdsToDelete)
                        ->delete();
                }

                // 插入新数据（只插入不存在的）
                if (!empty($addData)) {
                    $existingValIds = $value->where(['goods_id' => $id])->column('val_id');
                    $filteredAddData = array_filter($addData, function ($item) use ($existingValIds) {
                        return !in_array($item['val_id'], $existingValIds);
                    });

                    if (!empty($filteredAddData)) {
                        $value->insertAll($filteredAddData);
                    }
                }
            }

            // 更新商家信息
            $sell = [
                'name' => $param['company'],
                'name1' => $param['company1'],
                'address' => $param['address'],
                'web' => $param['web'],
                'code' => $param['code'],
                'contacts' => $param['contacts'],
                'phone' => $param['phone'],
                'contacts1' => $param['contacts1'],
                'phone1' => $param['phone1'],
                'tel' => $param['tel'],
                'fax' => $param['fax'],
                'qq' => $param['qq'],
                'email' => $param['email'],
                'update_time' => now(),
            ];

            $sellerResult = $seller->updateById($sell, $seller_id);
            if ($sellerResult === false) {
                throw new \Exception('更新商家信息失败');
            }

            // 处理rsku
            if (isset($param['rsku'])) {
                $rsku = '|' . str_replace("\n", '|', $param['rsku']) . '|';
            } else {
                $rsku = '';
            }

            // 更新商品信息
            $goo = [
                'beizhu' => $param['beizhu'],
                'name' => $param['name'],
                'sku' => $param['sku'],
                'osku' => $param['osku'],
                'rsku' => $rsku,
                'price' => $param['price'],
                'sales' => $param['sales'],
                'moq' => $param['moq'],
                'scmoq' => $param['scmoq'],
                'original_price' => $param['original_price'],
                'cost_price' => $param['cost_price'],
                'stock' => $param['stock'],
                'bzdw' => $param['bzdw'],
                'bzs' => $param['bzs'],
                'weight' => $param['weight'],
                'caizhi' => $param['caizhi'],
                'is_hot' => $param['is_hot'] ?? 2,
                'is_recommend' => $param['is_recommend'] ?? 2,
                'is_new' => $param['is_new'] ?? 2,
                'is_free' => $param['is_free'] ?? 0,
                'is_discount' => $param['is_discount'] ?? 0,
                'imglist' => isset($param['imglist']) ? json_encode($param['imglist']) : '',
                'gid' => $gid,
                'update_time' => now(),
            ];


            if(isset($param['is_rsku']) && $param['is_rsku'] == 1 ){
                $glm =  $goods->where('id',$id)->value('glm');
                $goods->updateByWhere(['rsku'=>$rsku],['glm'=>$glm]) ;
            }

            $goodsResult = $goods->updateById($goo, $id);
            if ($goodsResult === false) {
                throw new \Exception('更新商品信息失败');
            }

            // 提交事务
            Db::commit();

            return dataReturn(0, '修改成功', []);

        } catch (\Exception $e) {
            // 回滚事务
            Db::rollback();

            // 记录错误日志（可选）
            // Log::error('商品更新失败：' . $e->getMessage());

            return dataReturn(-1, '修改失败：' . $e->getMessage(), []);
        }
    }


    public function down($param)
    {
        $nav = 'pro';
        $id = $param['id'];
        $ty = htmlspecialchars($param['type']);
        $goods = new Goods();


        $info = $goods->findOne(['id' => $id], '*')['data']->toArray();


        if ($ty == "ppdf") {
            $file_name = $info['ppdf'];
        } elseif ($ty == "2d") {
            $file_name = $info['img2d'];
        } elseif ($ty == "3d") {
            $file_name = $info['img3d'];
        } elseif ($ty == "sgs") {
            $file_name = $info['sgsimg'];
        } elseif ($ty == "comimg") {
            $file_name = $info['comimg'];
        }
   

        $userId = session('home_user_id');
        if (!$userId) {

            echo "<html><head></head><body><script>gotoUrl('/index/login/index');function gotoUrl(url){var gotoLink = document.createElement('a');gotoLink .href = url;document.body.appendChild(gotoLink);gotoLink .click();}</script></body></html>";
            exit;
        }
        //判断当天下载次数是否超过6次
        $st = strtotime(date('Y-m-d', time())); //今天时间
        $et = $st + 86400;
        $where = "create_time > $st and create_time < $et and uid =" . $userId;

        $down = new Down();
        $num = $down->where($where)->count();





        if ($num > 12) {
            echo "<meta charset='utf-8'><script>alert('对不起，您今天下载次数超过12次！');window.location.href = document.referrer;</script>";
            exit;
        }

//            //连续3天下载，冻结账号
//            //昨天时间
//            $zt = $st - 86400;
//            //前天时间
//            $qt = $zt - 86400;
//            //查询前天有没有下载
//            $qtnum = M('download')->where("timeline > $qt and timeline < $zt and user_id =" . $_SESSION['id'])->count();
//            //查询昨天有没有下载
//            $ztnum = M('download')->where("timeline > $zt and timeline < $st and user_id =" . $_SESSION['id'])->count();
//
//            $isdisabled = true;
//
//            $admin_open_time = M('userinfo')->where("id = " . $_SESSION['id'])->getField("admin_open_time");
//
//            if (!empty($admin_open_time) && $admin_open_time > $qt) {
//                $isdisabled = false;
//            }
//
//
//            if ($num > 0 && $qtnum > 0 && $ztnum > 0) {
//                if ($isdisabled) {
//                    $data['is_colse'] = 1;
//                    $data['id'] = $_SESSION['id'];
//                    M('userinfo')->save($data);
//                    echo "<meta charset='utf-8'><script>alert('对不起，您已连续三天下载资料，您的账号已被冻结！');location.href='loginout.html'</script>";
//                    exit;
//                }
//            }


        $filename = app()->getRootPath() . 'public' . $file_name;
 

        $user = new UserService();
        $userinfo = $user->getUserInfo($userId)['data']['userInfo'];



        if (file_exists($filename)) {
            if ($userinfo['group_id'] != 1) {
                $data['uid'] = $userId;
                $data['pid'] = $id;
                $data['proid'] = $ty;
                $data['create_time'] = time();
                $down->save($data);

            }
 

            download1($filename);

        } else {
            echo "<meta charset='utf-8'><script>alert('文件不存在');window.location.href = document.referrer;</script>";
            exit;
        }

    }

    /**
     * @param $name
     * @param $id
     * @return array
     * @throws DataNotFoundException
     * @throws DbException
     * @throws ModelNotFoundException
     */
    public function hasGoodsId($name,$id){
        $goods = new Goods();
        $where[] = ['glm','=',"$name"];
        $goodsid =  $goods->field('id')->where($where)->order('sord asc , views desc')->select()->toArray();
       
        // $ay = [];
        // foreach ($goodsid as $k=>$v){
        //     if($v['id'] == $id){
        //         unset($goodsid[$k]);
        //     }
        // }

        return $goodsid;


    }

    public function getDetail($goodsId){

        $goodsModel = new Goods();
        $brand = new GoodsBrands();
        $goodsDetail = $goodsModel->findOne([
            'id' => $goodsId,
            'is_show' => 1,
            'is_del' => 2
        ])['data']->toArray();
        $seller = new Seller();

        if($goodsDetail['seller_id'] > 0){

            $goodsDetail['sellerInfo'] = $seller->where([
                'id' => $goodsDetail['seller_id']
            ])->find()->toArray();

            $goodsDetail['open']  = $goodsDetail['sellerInfo']['open'] =1?$goodsDetail['sellerInfo']['open']:0;
            $goodsDetail['sellername']  = $goodsDetail['sellerInfo']['name'];

        }




        $goodsDetail['slider_image'] = json_decode($goodsDetail['slider_image'] ?? '', true);
        $goodsDetail['img3dlist'] = json_decode($goodsDetail['img3dlist'] ?? '', true);
        //阶梯价格
        $listprice = json_decode($goodsDetail['listprice'] ?? '', true);
        if (isset($listprice)) {
            foreach ($listprice as $k => $v) {
                $listprice[$k]['number'] = str_replace('+', "", $v['num']);
            }
        } else {
            $listprice =  dataPrice($goodsDetail);
        }
        $goodsDetail['listprice'] = $listprice;
        $goodsDetail['ppdftxt'] = str_replace('/storage/Product/', '', $goodsDetail['ppdf']);
        $goodsDetail['epdftxt'] = str_replace('/storage/Product/', '', $goodsDetail['epdf']);
        $goodsDetail['img2dtxt'] = str_replace('/storage/Product/', '', $goodsDetail['img2d']);
        $goodsDetail['img3dtxt'] = str_replace('/storage/Product/', '', $goodsDetail['img3d']);
        $goodsDetail['sgsimgtxt'] = str_replace('/storage/Product/', '', $goodsDetail['sgsimg']);
        $goodsDetail['comimgtxt'] = str_replace('/storage/Product/', '', $goodsDetail['comimg']);
        $goodsDetail['pcode'] = procode($goodsDetail['id']);
        $rsku =  str_replace('|','<br>',$goodsDetail['rsku']);

        $rlist = explode('|',$goodsDetail['rsku']);
        $rlist = array_filter($rlist, function($value) {
            return strlen($value) > 0; // 返回长度大于0的字符串
        });



        $goodsDetail['rskus'] = $rlist ;
        $jsonpin = $goodsDetail['pin'];
        $goodsDetail['pin'] = json_decode($goodsDetail['pin'] ?? '', true);
        $goodsDetail['jsonpin'] =$jsonpin ;

        $binfo = $seller->where(['id'=>$goodsDetail['seller_id']])->find();

        $goodsDetail['bname'] = $binfo['name'];
        $goodsDetail['bicon'] =  $binfo['shop_logo'];
        $goodsDetail['code'] = $seller->where('id',$goodsDetail['seller_id'])->value('code');

        $goodsDetail['imglist'] = json_decode($goodsDetail['imglist'] ?? '', true);

        $extf = str_replace('/storage/Product/', '', $goodsDetail['epdf']);

        $goodsDetail['ext']     = pathinfo($extf, PATHINFO_EXTENSION);


        // 商品属性
        $goodsAttrModel = new GoodsAttr();
        $goodsDetail['goodsAttr'] = $goodsAttrModel->getAllList([
            'goods_id' => $goodsId
        ], '*', 'id asc')['data']->toArray();;
        // 商品详情
        $goodsContentModel = new GoodsContent();

        $goodsDetail['goodsContent'] = $goodsContentModel->findOne([
            'goods_id' => $goodsId
        ])['data'];;

        if($goodsDetail['goodsContent']){
            $goodsDetail['goodsContent'] = $goodsDetail['goodsContent']->toArray();
        }else{
            $goodsDetail['goodsContent'] ['content'] ='';
        }




        // 替代
        $unk = $goodsDetail['rsku'];
        if (substr_count($unk, '|') >= 2) {
            $unk = substr($unk, 1);
            $unk = substr($unk, 0, -1);
            $goodsDetail['rsku'] = str_replace('|', "\n", $unk);
        }
        $value = new GoodsRuleValue();
        $values =  $value->where('goods_id',$goodsId)->select()->toArray();
        $array = [];
        $ids =[];
        foreach ($values as $k=> $v){
            $array[$v['item_id']][] = $v['val_name'];
            $ids[$k]['id'] = $v['val_id'];
            $ids[$k]['name'] = $v['val_name'];
        }


        $goodsDetail['checkarray'] =$array;
        $goodsDetail['ids'] =$ids;



        $goodsCateList = (new goodsCateRelation())->getAllList(['goods_id' => $goodsId])['data'];


        $goodsCate = [];
        $cate_id=0;
        $xcate_id=0;
        foreach ($goodsCateList as $vo) {

            if ($vo['cate_pid'] == 0) {  //同类目

                $cate_id = $vo['cate_id']??0;
            } else {

                $xcate_id = $vo['cate_id']??0;

            }
        }




        // 商品规格
        $goodsRuleModel = new GoodsRule();
        $goodsDetail['goodsRule'] = $goodsRuleModel->findOne([
            'goods_id' => $goodsId
        ])['data'];




        if($goodsDetail['goodsRule']){
            $goodsDetail['goodsRule'] = $goodsDetail['goodsRule']->toArray();
        }else{
            $goodsDetail['goodsRule'] =[];
        }

        // 规格的具体数据
        $cate =  new GoodsCateRelation();
        $goodsRuleTplModel = new GoodsRuleTpl();
        $gid = 0;
        // if($goodsDetail['gid']>0){
        //     $gid = $goodsDetail['gid'];
        // }else{
        if($cate_id>0)
        {

            $gid =  $goodsRuleTplModel->where('cid',$cate_id)->value('id');}
        // }



        $goodsDetail['gid']=$gid;


        $ruleTpl = GoodsRuleTpl::where('cid',$cate_id)->find();

        if ($ruleTpl) {
            // 获取规格项和规格值
            $items = GoodsRuleItem::with(['values' => function($query) {
                $query->order('sort_order asc, id asc');
            }])
                ->where('rule_tpl_id',  $ruleTpl['id'])
                ->order('sort_order asc, id asc')
                ->select();

            // 格式化数据
            $ruleData = $ruleTpl->toArray();
            $ruleData['items'] = $items->toArray();
            $ruleData['cid_arr'] = json_decode($ruleData['cid'], true) ?? [];
        }else{
            $ruleData = [];
        }


        if($xcate_id>0){


            $ruleTpl1 =  GoodsRuleTpl::where('cid',$xcate_id)->find();   // 子类参数



            if ($ruleTpl1) {
                // 获取规格项和规格值
                $items1 = GoodsRuleItem::with(['values' => function($query) {
                    $query->order('sort_order asc, id asc');
                }])
                    ->where('rule_tpl_id', $ruleTpl1['id'])
                    ->order('sort_order asc, id asc')
                    ->select();

                // 格式化数据
                $ruleData1 = $ruleTpl1->toArray();
                $ruleData1['items'] = $items1->toArray();

            }else{
                $ruleData1 = [];
            }
        }



        $goodsDetail['ruleData'] = $ruleData??[];
        $goodsDetail['ruleData1'] = $ruleData1??[];




        // 触发census插件统计 TODO 只统计登录用户的行为
        if (hasInstalled('census')) {
            $userInfo = getFrontUserInfo();
            if (!empty($userInfo['id'])) {
                event('GoodsVisit', [
                    'goods_id' => $goodsId,
                    'goods_name' => $goodsDetail['name'],
                    'ip' => request()->ip(),
                    'userInfo' => $userInfo,
                    'user_agent' => request()->header()['user-agent']
                ]);
            }
        }

        // 初始价格


        // 查询评价
        $OrderCommentsModel = new OrderComment();
        $comments = $OrderCommentsModel->field('count(*) as `t_total`,type')
            ->where('goods_id', $goodsId)->group('type')->select()->toArray();
        $goodsDetail['commentsMap'] = [
            1 => 0,
            2 => 0,
            3 => 0
        ];
        $total = count($comments);
        $goodsAppraise = 0;
        foreach ($comments as $vo) {
            $goodsDetail['commentsMap'][$vo['type']] = $vo['t_total'];
            if ($vo['type'] <= 2) {
                $goodsAppraise += 1;
            }
        }

        if ($total == 0) {
            $goodsDetail['goodsPercent'] = 100;
        } else {
            $goodsDetail['goodsPercent'] = ceil($goodsAppraise / $total) * 100;
        }

        return $goodsDetail;

    }


    public function getRule($param){

        $goodsId = $param['goods_id']??0;
        $ruleTpl = GoodsRuleTpl::find($param['id']);
        $value = new GoodsRuleValue();
        if ($ruleTpl) {
            // 获取规格项和规格值
            $items = GoodsRuleItem::with(['values' => function ($query) {
                $query->order('sort_order asc, id asc');
            }])
                ->where('rule_tpl_id', $param['id'])
                ->order('sort_order asc, id asc')
                ->select();

        }
        $ay =  $items->toArray();


        if($goodsId >0 ){
            $values =  $value->where('goods_id', $goodsId)->select()->toArray();





// 提取第二个数组中的所有 val_id，用于快速查找
            $valIds = array_column($values, 'val_id');

// 遍历第一个数组
            foreach ($ay as &$ruleItem) {
                // 检查每个 ruleItem 下的 values
                if (isset($ruleItem['values']) && is_array($ruleItem['values'])) {
                    foreach ($ruleItem['values'] as &$value) {
                        // 如果当前 value 的 id 在 $valIds 中，则标记 is_cheak = 1，否则为 0（或不设置，根据需求）
                        if (in_array($value['id'], $valIds)) {
                            $value['is_check'] = 1;
                        } else {
                            // 如果需要明确标记未选中的为 0，可以取消下一行的注释
                            $value['is_check'] = 0;
                        }
                    }
                }
            }
            unset($ruleItem, $value); // 取消引用


            return $ay;
        }else{
            return $ay;
        }








    }



    public function proFilter($cateId): array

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
        $items = GoodsRuleItem::with(['values' => function($query) {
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

    /**
     * 获取推荐商品
     * @return array
     */
    public function getHot($param): array
    {
        $limit = $param['limit'];



        $where[] = ['is_show', '=', 1];
        $where[] = ['is_discount', '=', 1];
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
        return $goodsModel->getPageList($limit, $where, 'id,name,slider_image,sales,price,original_price', $orderBy);
    }

    /**
     * 同分类相关推荐
     * 通过 GoodsCateRelation 解析当前商品的分类，返回同分类下的其它上架商品。
     * 注意：sp_goods 无 cid 字段，分类关系完全存放在 GoodsCateRelation。
     * @param array $param [goods_id, limit]
     * @return array
     */
    public function getRelatedGoods(array $param): array
    {
        $goodsId = intval($param['goods_id'] ?? 0);
        $limit = isset($param['limit']) ? max(1, intval($param['limit'])) : 5;
        if (!$goodsId) {
            return dataReturn(0, 'success', []);
        }

        // 当前商品所属分类
        $cateIds = (new GoodsCateRelation())
            ->where('goods_id', $goodsId)
            ->column('cate_id');
        $cateIds = array_unique(array_filter(array_map('intval', $cateIds)));
        if (empty($cateIds)) {
            return dataReturn(0, 'success', []);
        }

        // 同分类下的其它商品 id
        $otherIds = (new GoodsCateRelation())
            ->where('cate_id', 'in', $cateIds)
            ->where('goods_id', '<>', $goodsId)
            ->column('goods_id');
        $otherIds = array_unique(array_filter(array_map('intval', $otherIds)));
        if (empty($otherIds)) {
            return dataReturn(0, 'success', []);
        }

        $goodsModel = new Goods();
        $list = $goodsModel->getLimitList([
            ['id', 'in', $otherIds],
            ['is_del', '=', 2],
            ['is_show', '=', 1],
            ['status', '=', 2],
        ], $limit, 'id,name,slider_image,price,original_price,sku,unit,sales');

        $data = $list['data'] ?? [];
        foreach ($data as $k => $vo) {
            $img = json_decode($vo['slider_image'], true);
            $data[$k]['slider_image'] = is_array($img) ? ($img[0] ?? '') : $vo['slider_image'];
        }
        return dataReturn(0, 'success', $data);
    }





}