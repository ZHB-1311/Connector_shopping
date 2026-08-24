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

use addons\groupon\model\GrouponActivity;
use addons\groupon\model\GrouponActivityGoods;
use addons\groupon\validate\GrouponValidate;
use app\model\goods\Goods;
use think\exception\ValidateException;
use think\facade\Db;

class GrouponActivityService
{
    protected $sellerBase;
    protected $grouponActivityModel;

    public function __construct()
    {
        $this->sellerBase =  getUserInfo(config('shop.jwt_mer_key'));
        $this->grouponActivityModel = new GrouponActivity();
    }

    /**
     * 获取拼团商品列表
     * @param array $param
     * @return array
     */
    public function getGrouponList(array $param) : array
    {
        // 设置过期
        $this->grouponActivityModel->updateByWhere([
            'status' => 3, // 已结束
            'update_time' => now()
        ], [
            ['end_time', '<', date('Y-m-d H:i:s')],
            ['status', '=', 1],
            ['is_show', '=', 1]
        ]);

        $where[] = ['seller_id', '=', $this->sellerBase['seller_id']];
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

        $list = $this->grouponActivityModel->where($where)->paginate($param['limit']);
        return dataReturn(0, $this->censusNum(), $list);
    }

    /**
     * 添加拼团商品
     * @param array $param
     * @return array
     */
    public function addGrouponGoods(array $param) : array
    {
        try {
            validate(GrouponValidate::class)->check($param);
        } catch (ValidateException $e) {
            return dataReturn(-3, $e->getError());
        }

        if ($param['join_num'] < 2) {
            return dataReturn(-4, '参团人数不得少于2人');
        }

        Db::startTrans();
        try {

            // 获取活动商品主图
            $picList = (new Goods())->field('slider_image,type')->where('seller_id', $this->sellerBase['seller_id'])->where('id', $param['goods_id'])->find();
            if ($picList['type'] == 3) {
                throw new \Exception('拼团不可以是卡密商品');
            }

            $activity = [
                'seller_id' => $this->sellerBase['seller_id'],
                'goods_id' => $param['goods_id'],
                'goods_rule' => $param['goods_rule'],
                'name' => $param['name'],
                'image' => json_decode($picList['slider_image'], true)[0],
                'price' => $param['price'],
                'join_num' => $param['join_num'],
                'start_time' => $param['activity_time'][0] . ' 00:00:00',
                'end_time' => $param['activity_time'][1] . ' 23:59:59',
                'once_buy_limit' => $param['once_buy_limit'],
                'total_buy_limit' => $param['total_buy_limit'],
                'valid_hour' => $param['valid_hour'],
                'virtually_complete' => $param['virtually_complete'],
                'status' => 1, // 未开始
                'check_status' => 1, // 待审核
                'is_show' => 2, // 下架
                'create_time' => now()
            ];

            $activityId = $this->grouponActivityModel->insertGetId($activity);

            $activityGoods = [];
            $price = 0;
            // 单规格商品
            if ($param['goods_rule'] == 1) {

                $activityGoods[] = [
                    'seller_id' => $this->sellerBase['seller_id'],
                    'activity_id' => $activityId,
                    'goods_id' => $param['goods_id'],
                    'sku' => '',
                    'image' => json_decode($picList['slider_image'], true)[0],
                    'goods_price' => $param['price'],
                    'groupon_price' => $param['groupon_price'],
                    'create_time' => now()
                ];

                $price = $param['groupon_price'];
            } else {
                // 多规格商品
                $selectedRules = [];
                foreach ($param['final'] as $k => $vo) {

                    $sku = implode('※', $vo['sku']);
                    $activityGoods[] = [
                        'seller_id' => $this->sellerBase['seller_id'],
                        'activity_id' => $activityId,
                        'sku' => $sku,
                        'goods_id' => $vo['goods_id'],
                        'image' => $vo['image'],
                        'goods_price' => $vo['goods_price'],
                        'groupon_price' => $vo['groupon_price'],
                        'create_time' => now()
                    ];

                    foreach ($vo['sku'] as $key => $v) {
                        $selectedRules[$key][] = $v;
                    }

                    if ($k == 0) {
                        $price = $vo['groupon_price'];
                    }
                }

                // 选中的规格
                foreach ($param['rule'] as $key => $vo) {
                    $param['rule'][$key]['item'] = array_values(array_intersect($vo['item'], $selectedRules[$key]));
                }

                $this->grouponActivityModel->where('id', $activityId)->update([
                    'groupon_goods_rule' => json_encode($param['rule'])
                ]);
            }

            // 写入活动商品
            $grouponActivityGoodsModel = new GrouponActivityGoods();
            $grouponActivityGoodsModel->insertAll($activityGoods);

            $this->grouponActivityModel->where('id', $activityId)->update([
                'groupon_price' => $price,
            ]);

            Db::commit();
        } catch (\Exception $e) {
            Db::rollback();
            return dataReturn(-10, '添加失败', $e->getMessage() . '|' . $e->getFile() . '|' . $e->getLine());
        }

        return dataReturn(0, '添加成功');
    }

    /**
     * @param array $param
     * @return array
     */
    public function editGrouponGoods(array $param) : array
    {
        try {
            validate(GrouponValidate::class)->check($param);
        } catch (ValidateException $e) {
            return dataReturn(-3, $e->getError());
        }

        if ($param['join_num'] < 2) {
            return dataReturn(-4, '参团人数不得少于2人');
        }

        Db::startTrans();
        try {

            // 获取活动商品主图
            $picList = (new Goods())->field('slider_image,type')->where('id', $param['goods_id'])
                ->where('seller_id', $this->sellerBase['seller_id'])->find();
            if ($picList['type'] == 3) {
                throw new \Exception('拼团不可以是卡密商品');
            }

            $activity = [
                'goods_id' => $param['goods_id'],
                'goods_rule' => $param['goods_rule'],
                'name' => $param['name'],
                'image' => json_decode($picList['slider_image'], true)[0],
                'price' => $param['price'],
                'join_num' => $param['join_num'],
                'start_time' => $param['activity_time'][0] . ' 00:00:00',
                'end_time' => $param['activity_time'][1] . ' 23:59:59',
                'once_buy_limit' => $param['once_buy_limit'],
                'total_buy_limit' => $param['total_buy_limit'],
                'valid_hour' => $param['valid_hour'],
                'virtually_complete' => $param['virtually_complete'],
                'update_time' => now()
            ];

            $activityModel = new GrouponActivity();
            $activityModel->where('id', $param['id'])->where('seller_id', $this->sellerBase['seller_id'])->update($activity);

            $activityId = $param['id'];
            $activityGoods = [];
            $price = 0;
            // 单规格商品
            if ($param['goods_rule'] == 1) {

                $activityGoods[] = [
                    'seller_id' => $this->sellerBase['seller_id'],
                    'activity_id' => $activityId,
                    'goods_id' => $param['goods_id'],
                    'sku' => '',
                    'image' => json_decode($picList['slider_image'], true)[0],
                    'goods_price' => $param['price'],
                    'groupon_price' => $param['groupon_price'],
                    'create_time' => now()
                ];

                $price = $param['groupon_price'];
            } else {
                // 多规格商品
                $selectedRules = [];
                foreach ($param['final'] as $k => $vo) {

                    $sku = implode('※', $vo['sku']);
                    $activityGoods[] = [
                        'seller_id' => $this->sellerBase['seller_id'],
                        'activity_id' => $activityId,
                        'sku' => $sku,
                        'goods_id' => $vo['goods_id'],
                        'image' => $vo['image'],
                        'goods_price' => $vo['goods_price'],
                        'groupon_price' => $vo['groupon_price'],
                        'create_time' => now()
                    ];

                    foreach ($vo['sku'] as $key => $v) {
                        $selectedRules[$key][] = $v;
                    }

                    if ($k == 0) {
                        $price = $vo['groupon_price'];
                    }
                }

                // 选中的规格
                foreach ($param['rule'] as $key => $vo) {
                    $param['rule'][$key]['item'] = array_values(array_intersect($vo['item'], $selectedRules[$key]));
                }

                $activityModel->where('id', $activityId)->update([
                    'groupon_goods_rule' => json_encode($param['rule'])
                ]);
            }

            $grouponActivityGoodsModel = new GrouponActivityGoods();
            // 删除旧数据
            $grouponActivityGoodsModel->where('activity_id', $activityId)->where('seller_id', $this->sellerBase['seller_id'])->delete();

            // 写入活动商品
            $grouponActivityGoodsModel->insertAll($activityGoods);

            $activityModel->where('id', $activityId)->update([
                'groupon_price' => $price,
                'is_show' => 2,
                'check_status' => 1
            ]);

            Db::commit();
        } catch (\Exception $e) {
            Db::rollback();
            return dataReturn(-10, $e->getMessage() . $e->getLine());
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
        $activityInfo = $this->grouponActivityModel->with(['activityGoods'])->where('id', $activityId)
            ->where('seller_id', $this->sellerBase['seller_id'])->find();

        return dataReturn(0, 'success', [
            'jsonInfo' => $activityInfo['activityGoods']
        ]);
    }

    /**
     * 删除拼团商品
     * @param int $id
     * @return array
     */
    public function delGrouponGoods(int $id) : array
    {
        $grouponActivityGoodsModel = new GrouponActivityGoods();

        Db::startTrans();
        try {

            $this->grouponActivityModel->where('id', $id)->where('seller_id', $this->sellerBase['seller_id'])->delete();
            $grouponActivityGoodsModel->where('activity_id', $id)->where('seller_id', $this->sellerBase['seller_id'])->delete();
            Db::commit();
        } catch (\Exception $e) {
            Db::rollback();
            return dataReturn(0, '删除失败', $e->getMessage());
        }

        return dataReturn(0, '删除成功');
    }

    /**
     * 山下架
     * @param array $param
     * @return array
     */
    public function shelf(array $param): array
    {
        $where[] = ['id', '=', $param['id']];
        $where[] = ['seller_id', '=', $this->sellerBase['seller_id']];

        $info = $this->grouponActivityModel->where($where)->find();
        if (empty($info)) {
            return dataReturn(-10, '信息错误');
        }

        // 上架
        if ($param['is_show'] == 1) {
            if ($info['check_status'] != 2) {
                return dataReturn(-11, '该活动尚未审核通过，不可上架');
            }

            if ($info['status'] == 3) {
                return dataReturn(-12, '该活动已经结束了，不可上架');
            }

            $this->grouponActivityModel->where($where)->update([
                'is_show' => 1,
                'update_time' => now()
            ]);
        } else { // 下架

            if ($info['check_status'] != 2) {
                return dataReturn(-11, '该活动尚未审核通过，无需操作');
            }

            $this->grouponActivityModel->where($where)->update([
                'is_show' => 2,
                'update_time' => now()
            ]);
        }

        return dataReturn(0, '操作成功');
    }

    private function censusNum()
    {
        return [
            'selling' => $this->grouponActivityModel->where([
                ['status', '=', 2],
                ['check_status', '=', 2],
                ['is_show', '=', 1],
                ['seller_id', '=', $this->sellerBase['seller_id']]
            ])->count('id'),
            'store' => $this->grouponActivityModel->where([
                ['status', '=', 3],
                ['check_status', '=', 2],
                ['is_show', '=', 1],
                ['seller_id', '=', $this->sellerBase['seller_id']]
            ])->count('id'),
            'check' => $this->grouponActivityModel->where([
                ['check_status', '=', 1],
                ['seller_id', '=', $this->sellerBase['seller_id']]
            ])->count('id'),
            'refuse' => $this->grouponActivityModel->where([
                ['check_status', '=', 3],
                ['seller_id', '=', $this->sellerBase['seller_id']]
            ])->count('id'),
            'offShelf' => $this->grouponActivityModel->where([
                ['is_show', '=', 2],
                ['seller_id', '=', $this->sellerBase['seller_id']]
            ])->count('id'),
        ];
    }
}