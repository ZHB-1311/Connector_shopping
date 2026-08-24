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
namespace app\merchant\service;

use app\model\goods\GoodsEnsure;
use app\model\goods\GoodsEnsureRelation;

class GoodsEnsureService
{
    protected $goodsEnsureModel;
    protected $sellerBase;

    public function __construct()
    {
        $this->goodsEnsureModel = new GoodsEnsure();
        $this->sellerBase = getUserInfo(config('shop.jwt_mer_key'));
    }

    /**
     * 保障服务列表
     * @param array $param
     * @return array
     */
    public function getEnsureList(array $param): array
    {
        $where[] = ['seller_id', '=', $this->sellerBase['seller_id']];
        if (!empty($param['name'])) {
            $where[] = ['name', '=', $param['name']];
        }

        $list = $this->goodsEnsureModel->where($where)->withCount(['used' => function ($query) {
            $query->where('seller_id', $this->sellerBase['seller_id']);
        }])->order('id desc')->paginate($param['limit']);

        return dataReturn(0, 'success', $list);
    }

    /**
     * 添加服务保障
     * @param array $param
     * @return array
     */
    public function addEnsure(array $param): array
    {
        if (empty($param['name'])) {
            return dataReturn(-10, '保障不能为空');
        }

        $has = $this->goodsEnsureModel->findOne([
            'seller_id' => $this->sellerBase['seller_id'],
            'name' => $param['name']
        ])['data'];
        if (!empty($has)) {
            return dataReturn(-11, '该保障已经存在');
        }

        $param['seller_id'] = $this->sellerBase['seller_id'];
        $param['create_time'] = now();

        return $this->goodsEnsureModel->insertOne($param);
    }

    /**
     * 编辑服务保障
     * @param array $param
     * @return array
     */
    public function editEnsure(array $param): array
    {
        if (empty($param['name'])) {
            return dataReturn(-10, '保障不能为空');
        }

        $has = $this->goodsEnsureModel->findOne([
            ['seller_id', '=', $this->sellerBase['seller_id']],
            ['id', '<>', $param['id']],
            ['name', '=', $param['name']]
        ])['data'];
        if (!empty($has)) {
            return dataReturn(-11, '该保障已经存在');
        }

        $param['update_time'] = now();

        return $this->goodsEnsureModel->updateByWhere($param, [
            'id' => $param['id'],
            'seller_id' => $this->sellerBase['seller_id']
        ]);
    }

    /**
     * 删除服务保障
     * @param int $id
     * @return array
     */
    public function delEnsure(int $id): array
    {
        $has = (new GoodsEnsureRelation())->where('ensure_id', $id)->count('id');
        if ($has > 0) {
            return dataReturn(-10, '有商品在关联该保障，不可删除');
        }

        return $this->goodsEnsureModel->delByWhere([
            'id' => $id,
            'seller_id' => $this->sellerBase['seller_id']
        ]);
    }
}