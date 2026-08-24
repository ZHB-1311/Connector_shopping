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

use app\merchant\validate\BargainGoodsValidate;
use app\model\goods\Goods;
use app\model\marketing\BargainActivity;
use app\model\marketing\BargainActivityGoods;
use think\exception\ValidateException;
use think\facade\Db;

class BargainGoodsService
{
    protected $bargainModel;
    protected $sellerBase;

    public function __construct()
    {
        $this->sellerBase = getUserInfo(config('shop.jwt_mer_key'));
        $this->bargainModel = new BargainActivity();
    }

    /**
     * 砍价商品列表
     * @param array $param
     * @return array
     */
    public function getGoodsList(array $param) : array
    {
        $this->bargainModel->updateByWhere([
            'status' => 3, // 已结束
            'update_time' => now()
        ], [
            ['end_time', '<', date('Y-m-d H:i:s')],
            ['status', '=', 1],
            ['is_show', '=', 1]
        ]);

        $where['seller_id'] = ['seller_id', '=', $this->sellerBase['seller_id'],];
        if (!empty($param['name'])) {
            $where[] = ['name', 'like', '%' . $param['name'] . '%'];
        }

        if (!empty($param['type'])) {
            if ($param['type'] == 2) {
                $where[] = ['status', '=', 2]; // 进行中
                $where[] = ['check_status', '=', 2]; // 审合通过
                $where[] = ['is_show', '=', 1]; // 上架
            } else if ($param['type'] == 3) {
                $where[] = ['status', '=', 3]; // 已结束
                $where[] = ['check_status', '=', 2]; // 审合通过
                $where[] = ['is_show', '=', 1]; // 上架
            } else if ($param['type'] == 4) {
                $where[] = ['check_status', '=', 1]; // 待审核
            } else if ($param['type'] == 5) {
                $where[] = ['check_status', '=', 3]; // 待审核
            } else if ($param['type'] == 6) {
                $where[] = ['is_show', '=', 2]; // 下架
            }
        }

        $list = $this->bargainModel->where($where)->paginate($param['limit']);
        return dataReturn(0, $this->censusNum(), $list);
    }

    /**
     * 添加商品
     * @param array $param
     * @return array
     */
    public function addGoods(array $param) : array
    {
        try {
            validate(BargainGoodsValidate::class)->check($param);
        } catch (ValidateException $e) {
            return dataReturn(-3, $e->getError());
        }

        if ($param['join_num'] < 2) {
            return dataReturn(-4, '帮砍人数不得少于2人');
        }

        Db::startTrans();
        try {

            // 获取活动商品主图
            $picList = (new Goods())->field('slider_image,type')->where('id', $param['goods_id'])
                ->where('seller_id', $this->sellerBase['seller_id'])->find();
            if ($picList['type'] == 3) {
                throw new \Exception('砍价不可以是卡密商品');
            }

            $activity = [
                'seller_id' => $this->sellerBase['seller_id'],
                'goods_id' => $param['goods_id'],
                'goods_rule' => $param['goods_rule'],
                'name' => $param['name'],
                'image' => json_decode($picList['slider_image'], true)[0],
                'one_person_buy_limit' => $param['one_person_buy_limit'],
                'start_time' => $param['activity_time'][0] . ' 00:00:00',
                'end_time' => $param['activity_time'][1] . ' 23:59:59',
                'buy_way' => $param['buy_way'],
                'join_num' => $param['join_num'],
                'one_cut_amount' => $param['one_cut_amount'],
                'self_cut' => $param['self_cut'],
                'status' => 1, // 未开始
                'check_status' => 1, // 待审核
                'is_show' => 2, // 下架
                'create_time' => now()
            ];

            $activityId = $this->bargainModel->insertGetId($activity);

            $activityGoods = [];
            // 单规格商品
            if ($param['goods_rule'] == 1) {

                $activityGoods[] = [
                    'seller_id' => $this->sellerBase['seller_id'],
                    'activity_id' => $activityId,
                    'goods_id' => $param['goods_id'],
                    'sku' => '',
                    'image' => json_decode($picList['slider_image'], true)[0],
                    'goods_price' => $param['price'],
                    'first_cut_price' => $param['first_cut_price'],
                    'min_price' => $param['min_price'],
                    'create_time' => now()
                ];

                $price = $param['min_price'];
            } else {
                $price = $param['final'][0]['min_price'];
                // 多规格商品
                $selectedRules = [];
                foreach ($param['final'] as $vo) {

                    $sku = implode('※', $vo['sku']);
                    $activityGoods[] = [
                        'seller_id' => $this->sellerBase['seller_id'],
                        'activity_id' => $activityId,
                        'sku' => $sku,
                        'goods_id' => $vo['goods_id'],
                        'image' => $vo['image'],
                        'goods_price' => $vo['goods_price'],
                        'first_cut_price' => $vo['first_cut_price'],
                        'min_price' => $vo['min_price'],
                        'create_time' => now()
                    ];

                    foreach ($vo['sku'] as $key => $v) {
                        $selectedRules[$key][] = $v;
                    }

                    if ($vo['min_price'] < $price) {
                        $price = $vo['min_price'];
                    }
                }

                // 选中的规格
                foreach ($param['rule'] as $key => $vo) {
                    $param['rule'][$key]['item'] = array_values(array_intersect($vo['item'], $selectedRules[$key]));
                }

                $this->bargainModel->where('id', $activityId)->update([
                    'bargain_goods_rule' => json_encode($param['rule'])
                ]);
            }

            // 写入活动商品
            $bargainActivityGoodsModel = new BargainActivityGoods();
            $bargainActivityGoodsModel->insertAll($activityGoods);

            $this->bargainModel->where('id', $activityId)->update([
                'min_bargain_price' => $price,
            ]);

            Db::commit();
        } catch (\Exception $e) {
            Db::rollback();
            return dataReturn(-10, '添加失败', $e->getMessage() . '|' . $e->getFile() . '|' . $e->getLine());
        }

        return dataReturn(0, '添加成功');
    }

    /**
     * 编辑商品
     * @param array $param
     * @return array
     */
    public function editGoods(array $param) : array
    {
        try {
            validate(BargainGoodsValidate::class)->check($param);
        } catch (ValidateException $e) {
            return dataReturn(-3, $e->getError());
        }

        if ($param['join_num'] < 2) {
            return dataReturn(-4, '帮砍人数不得少于2人');
        }

        Db::startTrans();
        try {

            // 获取活动商品主图
            $picList = (new Goods())->field('slider_image,type')->where('id', $param['goods_id'])
                ->where('seller_id', $this->sellerBase['seller_id'])->find();
            if ($picList['type'] == 3) {
                throw new \Exception('砍价不可以是卡密商品');
            }

            $activity = [
                'seller_id' => $this->sellerBase['seller_id'],
                'goods_id' => $param['goods_id'],
                'goods_rule' => $param['goods_rule'],
                'name' => $param['name'],
                'image' => json_decode($picList['slider_image'], true)[0],
                'one_person_buy_limit' => $param['one_person_buy_limit'],
                'start_time' => $param['activity_time'][0] . ' 00:00:00',
                'end_time' => $param['activity_time'][1] . ' 23:59:59',
                'buy_way' => $param['buy_way'],
                'join_num' => $param['join_num'],
                'one_cut_amount' => $param['one_cut_amount'],
                'self_cut' => $param['self_cut'],
                'update_time' => now()
            ];

            $this->bargainModel->where('id', $param['id'])->update($activity);

            $activityId = $param['id'];
            $activityGoods = [];
            // 单规格商品
            if ($param['goods_rule'] == 1) {

                $activityGoods[] = [
                    'seller_id' => $this->sellerBase['seller_id'],
                    'activity_id' => $activityId,
                    'goods_id' => $param['goods_id'],
                    'sku' => '',
                    'image' => json_decode($picList['slider_image'], true)[0],
                    'goods_price' => $param['price'],
                    'first_cut_price' => $param['first_cut_price'],
                    'min_price' => $param['min_price'],
                    'create_time' => now()
                ];

                $price = $param['min_price'];
            } else {
                $price = $param['final'][0]['min_price'];
                // 多规格商品
                $selectedRules = [];
                foreach ($param['final'] as $vo) {

                    $sku = implode('※', $vo['sku']);
                    $activityGoods[] = [
                        'seller_id' => $this->sellerBase['seller_id'],
                        'activity_id' => $activityId,
                        'sku' => $sku,
                        'goods_id' => $vo['goods_id'],
                        'image' => $vo['image'],
                        'goods_price' => $vo['goods_price'],
                        'first_cut_price' => $vo['first_cut_price'],
                        'min_price' => $vo['min_price'],
                        'create_time' => now()
                    ];

                    foreach ($vo['sku'] as $key => $v) {
                        $selectedRules[$key][] = $v;
                    }

                    if ($vo['min_price'] < $price) {
                        $price = $vo['min_price'];
                    }
                }

                // 选中的规格
                foreach ($param['rule'] as $key => $vo) {
                    $param['rule'][$key]['item'] = array_values(array_intersect($vo['item'], $selectedRules[$key]));
                }

                $this->bargainModel->where('id', $activityId)->where('seller_id', $this->sellerBase['seller_id'])->update([
                    'bargain_goods_rule' => json_encode($param['rule'])
                ]);
            }

            // 写入活动商品
            $bargainActivityGoodsModel = new BargainActivityGoods();

            // 删除旧数据
            $bargainActivityGoodsModel->where('activity_id', $activityId)->where('seller_id', $this->sellerBase['seller_id'])->delete();

            // 写入活动商品
            $bargainActivityGoodsModel->insertAll($activityGoods);

            $this->bargainModel->where('id', $activityId)->where('seller_id', $this->sellerBase['seller_id'])->update([
                'min_bargain_price' => $price,
            ]);

            Db::commit();
        } catch (\Exception $e) {
            Db::rollback();
            return dataReturn(-10, '编辑失败', $e->getMessage() . '|' . $e->getFile() . '|' . $e->getLine());
        }

        return dataReturn(0, '编辑成功');
    }

    /**
     * 构建编辑参数
     * @param int $activityId
     * @return array
     */
    public function buildEditParam(int $activityId): array
    {
        $activityInfo = $this->bargainModel->with(['activityGoods'])->where('id', $activityId)
            ->where('seller_id', $this->sellerBase['seller_id'])->find();

        return dataReturn(0, 'success', [
            'jsonInfo' => $activityInfo['activityGoods']
        ]);
    }
    /**
     * 删除商品
     * @param int $id
     * @return array
     */
    public function delGoods(int $id) : array
    {
        $bargainActivityGoodsModel = new BargainActivityGoods();

        Db::startTrans();
        try {

            $this->bargainModel->where('id', $id)->where('seller_id', $this->sellerBase['seller_id'])->delete();
            $bargainActivityGoodsModel->where('activity_id', $id)->where('seller_id', $this->sellerBase['seller_id'])->delete();
            Db::commit();
        } catch (\Exception $e) {
            Db::rollback();
            return dataReturn(0, '删除失败', $e->getMessage());
        }

        return dataReturn(0, '删除成功');
    }

    private function censusNum()
    {
        return [
            'selling' => $this->bargainModel->where([
                ['status', '=', 2],
                ['check_status', '=', 2],
                ['is_show', '=', 1],
                ['seller_id', '=', $this->sellerBase['seller_id']]
            ])->count('id'),
            'store' => $this->bargainModel->where([
                ['status', '=', 3],
                ['check_status', '=', 2],
                ['is_show', '=', 1],
                ['seller_id', '=', $this->sellerBase['seller_id']]
            ])->count('id'),
            'check' => $this->bargainModel->where([
                ['check_status', '=', 1],
                ['seller_id', '=', $this->sellerBase['seller_id']]
            ])->count('id'),
            'refuse' => $this->bargainModel->where([
                ['check_status', '=', 3],
                ['seller_id', '=', $this->sellerBase['seller_id']]
            ])->count('id'),
            'offShelf' => $this->bargainModel->where([
                ['is_show', '=', 2],
                ['seller_id', '=', $this->sellerBase['seller_id']]
            ])->count('id'),
        ];
    }
}