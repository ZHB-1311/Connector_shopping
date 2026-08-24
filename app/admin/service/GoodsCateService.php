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
namespace app\admin\service;

use app\admin\validate\goodsCateValidate;
use app\model\goods\Goods;
use app\model\goods\GoodsCate;
use think\exception\ValidateException;
use app\model\goods\GoodsCateRelation;

class goodsCateService
{
    /**
     * 添加商品分类
     * @param array $param
     * @return array
     */
    public function addgoodsCate(array $param): array
    {
        if (isset($param['file'])) {
            unset($param['file']);
        }

        // 检验完整性


        $goodsCateModel = new goodsCate();
        $has = $goodsCateModel->checkUnique([
            'name' => $param['name']
        ])['data'];

        // if (!empty($has)) {
        //     return dataReturn(-2, '分类名已经存在');
        // }

        if ($param['pid'] == 0) {
            $param['level'] = 1;
        } else {
            $parentInfo = $goodsCateModel->findOne([
                'id' => $param['pid']
            ], 'pid')['data'];

            if ($parentInfo['pid'] == 0) {
                $param['level'] = 2;
            } else {
                $param['level'] = 3;
            }
        }

        $param['create_time'] = now();
        return $goodsCateModel->insertOne($param);
    }

    /**
     * 编辑商品分类
     * @param array $param
     * @return array
     */
    public function editgoodsCate(array $param): array
    {
        if (isset($param['file'])) {
            unset($param['file']);
        }

        // 检验完整性


        $goodsCateModel = new goodsCate();
        $goodsCateRelation = new GoodsCateRelation();
        $count =  $goodsCateRelation->where(['cate_id'=>$param['id']])->count('goods_id');
        $param['amount'] = $count;

        $where[] = ['id', '<>', $param['id']];
        $where[] = ['name', '=', $param['name']];
        $has = $goodsCateModel->checkUnique($where)['data'];

        // if (!empty($has)) {
        //     return dataReturn(-2, '分类名已经存在');
        // }

        // 处理子分类隐藏
        $goodsCateModel->updateByWhere([
            'status' => $param['status'],
            'update_time' => now()
        ], [
            'pid' => $param['id']
        ]);

        return $goodsCateModel->updateById($param, $param['id']);
    }

    /**
     * 删除商品分类
     * @param int $id
     * @return array
     */
    public function delgoodsCate(int $id): array
    {
        // 查询是否有商品使用否则不让删
        $goodsModel = new Goods();
        $goodsInfo = $goodsModel->findOne([
            'cate_id' => $id,
            'is_del' => 2
        ], 'id')['data'];
        if (!empty($goodsInfo)) {
            return dataReturn(-1, '有商品在使用该分类，不可删除');
        }

        $goodsCateModel = new goodsCate();
        $has = $goodsCateModel->findOne([
            'pid' => $id
        ], 'id')['data'];
        if (!empty($has)) {
            return dataReturn(-2, '该分类下有子分类，不可删除');
        }

        $goodsCateModel = new goodsCate();
        return $goodsCateModel->delById($id);
    }

    /**
     * @param $id
     * @return array
     * @throws \think\db\exception\DbException
     */
    public function getGoodsCate($id){

        $goodsCateRelation = new GoodsCateRelation();
        $goodsModel = new Goods();
        $where[] = ['goods.is_del', '=', 2];
        $where[] = ['goods.is_show', '=', 1];
        $goodslist = $goodsCateRelation->alias('cateRelation')
            ->join([$goodsModel->getTable() => 'goods'], "cateRelation.goods_id=goods.id")
            ->where(" cateRelation.cate_id = $id ")
            ->where($where)
            ->order('goods.sort asc')
            ->paginate([
                'list_rows' => 63,
                'query' => [
                    'id' => $id
                ],

            ])->each(function ($item) {
                $item->slider_image = json_decode($item->slider_image, true)['0'];
                //  $item->listprice = json_decode($item->listprice, true);
            });



        return dataReturn(0, 'success',[
            'list'=>$goodslist->toArray()
        ]);

    }


    public function  updateNum(){

        $goodsCateModel = new goodsCate();
        $goodsCateRelation = new GoodsCateRelation();
        $goods = new Goods();

        $catelist = $goodsCateModel->select()->toArray();
        foreach ($catelist as $k=>$v){

            $count =  $goodsCateRelation->alias('c')
                ->join([$goods->getTable()=>'goods'],'c.goods_id = goods.id')
                ->where(['c.cate_id'=>$v['id'],'goods.isbrand'=>0,'goods.is_del'=>2,'goods.is_show'=>1,'goods.is_open'=>0 ])->count('goods.id');

            $count1 =  $goodsCateRelation->alias('c')
                ->join([$goods->getTable()=>'goods'],'c.goods_id = goods.id')
                ->where(['c.cate_id'=>$v['id'],'goods.isbrand'=>1,'goods.is_del'=>2,'goods.is_show'=>1,'goods.is_open'=>0])->count('goods.id');

            $param['amount'] = $count;
            $param['bmount'] = $count1;
            $goodsCateModel->updateById($param, $v['id']);
        }
        return dataReturn(0, '更新成功',[]);

    }

    public function sortUpdate($array){
        $goods = new GoodsCate();

        $goods->updateById(['sort'=>$array['sort']],$array['id']);

        return jsonReturn(0 ,'排序成功');
    }






}