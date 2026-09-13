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
namespace addons\bargain\service;

use addons\bargain\model\BargainActivity;
use addons\bargain\model\BargainActivityGoods;
use addons\bargain\validate\GoodsValidate;
use app\model\goods\Goods;
use think\exception\ValidateException;
use think\facade\Db;

class BargainGoodsService
{
    protected $bargainModel;

    public function __construct()
    {
        $this->bargainModel = new BargainActivity();
    }

    /**
     * 砍价商品列表
     * @param array $param
     * @return array
     */
    public function getGoodsList(array $param) : array
    {
        // 设置过期
        $this->bargainModel->where('end_time', '<', now())
            ->where('is_show', 1)->where('check_status', 2)
            ->where('status', 2)->update([
                'status' => 3,
                'update_time' => now()
            ]);

        $where = [];
        if (!empty($param['name'])) {
            $where[] = ['name', 'like', '%' . $param['name'] . '%'];
        }

        if (!empty($param['is_show'])) {
            $where[] = ['is_show', '=', $param['is_show']];
        }

        if (!empty($param['seller_id'])) {
            $where[] = ['seller_id', '=', $param['seller_id']];
        }

        if (!empty($param['type'])) {
            if ($param['type'] == 2) {
                $where[] = ['status', '=', 2]; // 进行中
                $where[] = ['check_status', '=', 2]; // 审合通过
                $where[] = ['is_show', '=', 1]; // 上架
            } else if ($param['type'] == 3) {
                $where[] = ['status', '=', 3]; // 已结束
                $where[] = ['check_status', '=', 2]; // 审合通过
                $where[] = ['is_show', '=', 2]; // 下架
            } else if ($param['type'] == 4) {
                $where[] = ['check_status', '=', 1]; // 待审核
            } else if ($param['type'] == 5) {
                $where[] = ['check_status', '=', 3]; // 待审核
            } else if ($param['type'] == 6) {
                $where[] = ['is_show', '=', 2]; // 下架
            }
        }

        $list = $this->bargainModel->with(['sellerInfo'])->where($where)->order('id desc')->paginate(intval($param['limit'] ?? 20));
        return dataReturn(0, $this->censusNum(), $list);
    }

    /**
     * 审核秒杀
     * @param array $param
     * @return array
     */
    public function doCheck(array $param): array
    {
        // 审核拒绝
        if ($param['status'] == 2 && empty($param['reason'])) {
            return dataReturn(-10, '请输入拒绝原因');
        }

        try {

            $list = $this->bargainModel->whereIn('id', $param['id'])->select()->toArray();
            foreach ($list as $info) {
                if ($param['status'] == 1) {
                    $progressStatus = 1; // 未开始

                    $now = now();
                    if ($info['start_time'] <= $now && $info['end_time'] > $now) {
                        $progressStatus = 2; // 进行中
                    } else if ($info['end_time'] < $now) {
                        $progressStatus = 3; // 已经结束
                    }

                    $data = [
                        'status' => $progressStatus,
                        'check_status' => 2,
                        'is_show' => 1, // 自动上架
                        'update_time' => now()
                    ];
                } else {
                    $data = [
                        'check_status' => 3, // 审核拒绝
                        'reason' => $param['reason'],
                        'update_time' => now()
                    ];
                }

                $this->bargainModel->where('id', $info['id'])->update($data);
            }
        } catch (\Exception $e) {
            return dataReturn(-11, '审核失败');
        }

        return dataReturn(0, '审核成功');
    }

    /**
     * 下架商品
     * @param $param
     * @return array
     */
    public function unshelf($param): array
    {
        try {
            $this->bargainModel->whereIn('id', $param['id'])->update([
                'is_show' => 2,
                'update_time' => now()
            ]);
        } catch (\Exception $e) {
            return dataReturn(-10, '下架失败');
        }

        return dataReturn(0, '下架成功');
    }

    private function censusNum()
    {
        return [
            'selling' => $this->bargainModel->where([
                ['status', '=', 2],
                ['check_status', '=', 2],
                ['is_show', '=', 1],
            ])->count('id'),
            'store' => $this->bargainModel->where([
                ['status', '=', 3],
                ['check_status', '=', 2],
                ['is_show', '=', 2]
            ])->count('id'),
            'check' => $this->bargainModel->where([
                ['check_status', '=', 1]
            ])->count('id'),
            'refuse' => $this->bargainModel->where([
                ['check_status', '=', 3]
            ])->count('id'),
            'offShelf' => $this->bargainModel->where([
                ['is_show', '=', 2]
            ])->count('id')
        ];
    }
}