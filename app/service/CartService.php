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

use app\model\goods\Goods;
use app\model\system\Cart;
use think\db\exception\DbException;
use think\Model;

class CartService
{
    /**
     * 添加购物车
     * @param array $param
     * @param int $userId
     * @return array
     */
    public function addCart(array $param, int $userId): array
    {
        try {
            $type = $param['type'];
            $goodsNum = $param['num'];



            $name = isset($param['name'])?$param['name']:'';
            $goodsModel = new Goods();
            $goodsInfo = $goodsModel->where('id', $param['goods_id'])->where('is_del', 2)->find();

            if($type == 1){



                if (empty($goodsInfo)) {
                    return dataReturn(-1, "该商品不存在");
                }

                if ( $goodsNum < $goodsInfo['moq']) {
                    return dataReturn(-1, "购买数量不可小于起订量！");
                }

                if ($goodsNum > $goodsInfo['stock']) {

                    return dataReturn(-1, "您要购买的数量大于该商品的库存数量，请重新选择！");
                }
            }
            if($name  ){

                $title = $goodsInfo['name'].$name;
                $pins =  json_decode(  $goodsInfo['pin'] ,true);
                $price=0;



                foreach ($pins as $kk=>$vv){
                    if($vv['name'] == $name){
                        $sku = $vv['no'];
                        foreach ($vv['attr'] as $kkk => $vvv){

                            if( intval(str_replace('+','',$vvv['num'])) <= $goodsNum){

                                $price = $vvv['price'];

                            }
                        }
                    }
                }


            }else{

                $listprice = json_decode($goodsInfo['listprice'],true);

                if (isset($listprice)) {
                    foreach ($listprice as $k => $v) {
                        $listprice[$k]['number'] = str_replace('+', "", $v['num']);
                    }

                } else {

                    $listprice =  dataPrice($goodsInfo);
                }

                foreach($listprice as $k=>$v) {
                    $number = str_replace('+', "", $v['num']);
                    if($goodsNum >= $number){
                        $price =  $v['price']??0;
                    }

                }


                if( !isset($price) ){
                    $price = $goodsInfo['price'];
                }


                if($type == 2 ){
                    $base =  getConfByType('base');
                    $price = sprintf("%.3f", $goodsInfo['price']*$base['price1']);
                }

                $sku = $goodsInfo['sku'];
                $title = $goodsInfo['name'];
            }

            $cartModel = new Cart();
            // 多规格

            if ($type == 1) {
                // 查询购物车是否有相同的商品
                $hasGoods = $cartModel->findOne([
                    'user_id' => $userId,
                    'goods_id' => $param['goods_id'],
                    'type'=>$type,
                    'pin'=>$name
                ], 'id,goods_num,price')['data'];

                if (!empty($hasGoods)) {
                    $cartModel->updateById([
                        'goods_num' => $hasGoods['goods_num'] + $param['num'],
                        'total_amount' => $hasGoods['price'] * ($param['num']+$hasGoods['goods_num']),
                        'update_time' => now()
                    ], $hasGoods['id']);
                } else {
                    $param = [
                        'user_id' => $userId,
                        'goods_id' => $param['goods_id'],
                        'title' => $title,
                        'sku' =>$sku,
                        'images' =>json_decode($goodsInfo['slider_image'], true) !=null ?json_decode($goodsInfo['slider_image'], true)[0]:'',
                        'original_price' => $goodsInfo['original_price'],
                        'price' => $price,
                        'goods_num' =>$goodsNum,
                        'total_amount' => $goodsNum * $price,
                        'rule_id' => 0,
                        'create_time' => now(),
                        'type'=>$type,
                        'pin'=>$name?$name:'',
                    ];
                    $res = $cartModel->insertOne($param);

                    if ($res['code'] != 0) {
                        return $res;
                    }
                }
            } else {
                // 信息单/样品单/采购单(2/3/4)：同一商品在三个单据各保留一条，
                // 重复加入只累加数量，避免出现重复行。
                $pin = $name ? $name : '';
                $existing = $cartModel->where([
                    'user_id' => $userId,
                    'goods_id' => $param['goods_id'],
                    'pin' => $pin,
                ])->whereIn('type', [2, 3, 4])->select()->toArray();
                $existMap = [];
                foreach ($existing as $e) {
                    $existMap[$e['type']] = $e;
                }
                $insertRows = [];
                foreach ([2, 3, 4] as $i) {
                    $numI = ($i == 2) ? 1 : $goodsNum;
                    if (isset($existMap[$i])) {
                        $row = $existMap[$i];
                        $cartModel->updateById([
                            'goods_num' => $row['goods_num'] + $numI,
                            'total_amount' => $row['price'] * ($row['goods_num'] + $numI),
                            'update_time' => now(),
                        ], $row['id']);
                    } else {
                        $insertRows[] = [
                            'user_id' => $userId,
                            'goods_id' => $param['goods_id'],
                            'title' => $title,
                            'sku' => $sku,
                            'images' => json_decode($goodsInfo['slider_image'], true) != null ? json_decode($goodsInfo['slider_image'], true)[0] : '',
                            'original_price' => $goodsInfo['original_price'],
                            'price' => $price,
                            'goods_num' => $numI,
                            'total_amount' => $numI * $price,
                            'rule_id' => 0,
                            'create_time' => now(),
                            'type' => $i,
                            'pin' => $pin,
                        ];
                    }
                }
                if (!empty($insertRows)) {
                    $res = $cartModel->insertAll($insertRows);
                }
            }


            $cartService = new CartService();
            // $cartNum = $cartService->getUserCartNumber(session('home_user_id'), $type)['data'];
            $uid =  session('home_user_id')?session('home_user_id'):$userId;
            $cartNum = $cartService->getUserCartNumber($uid, $type)['data'];

            //  $cartNum = $cartModel->where('user_id', $userId)->sum('goods_num');
            $cartAmount = number_format($cartModel->where('user_id', $userId)->sum('total_amount'), 2);


            // 触发加购统计
            if (hasInstalled('census')) {
                event('AddCartNum', [
                    'goods_id' => $param['goods_id'],
                    'goods_name' => $goodsInfo['name'],
                    'num' => $goodsNum
                ]);
            }
            if($type == 1){
                $cartlist = $cartModel->where([ 'user_id' => $userId,   'type'=>$type])->select();
            }else{
                $cartlist=[];
            }



            return  dataReturn(0, "加入成功", compact('cartNum', 'cartAmount','cartlist'));

        } catch (\Exception $e) {


            return dataReturn(-5, $e->getMessage());
        }
    }

    /**
     * @param int $limit
     * @param int $userId
     * @param  int $type
     * @return array
     */
    public function detail(int $limit, int $userId,int $type=0): array
    {

        try {

            $cartModel = new Cart();
            $cartList = $cartModel->where(['user_id'=> $userId,'type'=>$type])
                ->order('id desc')->paginate($limit);

            return dataReturn(0, "success", $cartList);
        } catch (\Exception $e) {
            return dataReturn(-1, $e->getMessage());
        }
    }

    /**
     * 删除购物车物品
     * @param int $id
     * @param int $userId
     * @return array
     */
    public function removeCartGoods(int $id, int $userId): array
    {
        $cartModel = new Cart();
        return $cartModel->delByWhere([
            'id' => $id,
            'user_id' => $userId
        ]);
    }

    /**
     * 购物车数量
     * @return array
     */
    public function getCartNum(): array
    {
        $userInfo = getJWT(getHeaderToken());


        if (empty($userInfo)) {
            return dataReturn(0, 'success', 0);
        }

        $num = (new Cart())->where('user_id', $userInfo['id'])->sum('goods_num');
        return dataReturn(0, 'success', $num);
    }

    /**
     * 购物车中的信息
     * @return array
     */
    public function getCartSimpleInfo(): array
    {
        $userInfo = getJWT(getHeaderToken());
        if (empty($userInfo)) {
            return dataReturn(0, 'success', 0);
        }

        $cartModel = new Cart();
        $num = $cartModel->where('user_id', $userInfo['id'])->sum('goods_num');
        $totalAmount = $cartModel->where('user_id', $userInfo['id'])->sum('total_amount');

        return dataReturn(0, 'success', compact('num', 'totalAmount'));
    }

    /**
     * 获取购物车中的全部信息
     * @return array
     */
    public function getCartInfo(): array
    {
        $userInfo = getJWT(getHeaderToken());
        if (empty($userInfo)) {
            return dataReturn(0, 'success', 0);
        }

        $cartModel = new Cart();
        return $cartModel->getAllList(['user_id' => $userInfo['id']], 'id as cart_id,goods_id as id,price,goods_num as num,rule_id');
    }

    /**
     * 清空购物车
     * @param int $userId
     * @return array
     * @throws DbException
     */
    public function clearCart(int $userId): array
    {
        (new Cart())->where('user_id', $userId)->delete();
        return dataReturn(0, '删除成功');
    }

    /**
     * 购物车数量
     * @param int $userId
     * @return array
     */
    public function getUserCartNum(int $userId): array
    {
        $num = (new Cart())->where('user_id', $userId)->sum('goods_num');
        return dataReturn(0, 'success', $num);
    }
    /**
     * 购物车件数
     * @param int $userId
     * @return array
     */
    public function getUserCartNumber(int $userId,$type): array
    {
        $num = (new Cart())->where(['user_id'=> $userId ,'type'=>$type])->count();

        return dataReturn(0, 'success',   $num );
    }

    /**
     * 购物车金额
     * @param int $userId
     * @return array
     */
    public function getUserCartAmount(int $userId): array
    {
        $num = (new Cart())->where(['user_id'=>$userId,'type'=>1])->sum('total_amount');
        return dataReturn(0, 'success', $num);
    }

    /**
     * 改变商品数量
     * @param array $param
     * @return array
     */
    public function changeNum(array $param) : array
    {
        return (new Cart())->updateByWhere([
            'goods_num' => $param['num']
        ], ['id' => $param['id'], 'user_id' => $param['user_id']]);
    }


    /**
     * @param int $limit
     * @param int $userId
     * @param  int $type
     * @return array
     */
    public function cartDetail(int $limit, int $userId,int $type): array
    {
        try {

            $cartModel = new Cart();
            $goodsModel = new Goods();
            $cartList = $cartModel->where(['user_id'=> $userId,'type'=>$type])
                ->order('id desc')->select()->toArray();

            foreach ($cartList as $k=>$v){


                $goodsInfo = $goodsModel->findOne(['id'=>$v['goods_id']],'listprice,sku,unit,attrs')['data'];
                $alist = json_decode($goodsInfo['attrs'] ?? '[]', true) ?: [];

                $cartList[$k]['listprice'] =  json_decode($goodsInfo['listprice'],true) ;
                $cartList[$k]['alist'] = $alist ;
                $cartList[$k]['sku']=$goodsInfo['sku'];
                $cartList[$k]['unit']=$goodsInfo['unit'];

            }

            return dataReturn(0, "success", $cartList);
        } catch (\Exception $e) {
            return dataReturn(-1, $e->getMessage());
        }
    }


    public function batchRemove($id, $userId): array
    {
        $cartModel = new Cart();
        if($id == 'all'){
            $wh[] = ['user_id','=',$userId];
            $wh[]=['type','in',[2,3,4]];
            return  $cartModel->delByWhere($wh);
        }else{
            return  $cartModel->delByIds($id);
        }



    }


    public function setNum(array $param, int $userId): array
    {

        $type=$param['type']??0;
        $num = $param['num']??0;
        $id = $param['id']??0;
        $cartModel = new Cart();
        $where[] = ['id','=',$id];
        $where[] = ['type','=',$type];
        $where[] = ['user_id','=',$userId];

        $goods = new Goods();
        $goods_id = $cartModel->where($where)->value('goods_id');
        $goods =   $goods->field('price,listprice')->where('id',$goods_id)->find();



        if (is_string($goods['listprice'])) {
            $listprice = json_decode($goods['listprice'], true);
        } else {
            $listprice = $goods['listprice']; // It's already an array
        }

        if (isset($listprice)) {
            foreach ($listprice as $k => $v) {
                $listprice[$k]['number'] = str_replace('+', "", $v['num']);
            }
        } else {
            $listprice =  dataPrice($goods);
        }
        foreach ($listprice as $k=>$v){
            if($v['number'] <= $num){
                $price =    $v['price'];

            }
        }

        $res =  $cartModel->where($where)->update(['goods_num'=>$num,'price'=>$price]);
        return  [];

    }

    public function setPrice(array $param, int $userId): array
    {
        $type=$param['type']??0;
        $price = $param['price']??0;
        $id = $param['id']??0;
        $cartModel = new Cart();
        $where[] = ['id','=',$id];
        $where[] = ['type','=',$type];
        $where[] = ['user_id','=',$userId];




        $res =  $cartModel->where($where)->update(['price'=>$price]);
        return  [];

    }





}