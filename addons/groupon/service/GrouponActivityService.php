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
namespace addons\groupon\service;

use addons\groupon\model\GrouponActivity;

class GrouponActivityService
{
    protected $grouponActivityModel;

    public function __construct()
    {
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
        $this->grouponActivityModel->where('end_time', '<', now())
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

        $list = $this->grouponActivityModel->with(['sellerInfo'])->where($where)->order('id desc')->paginate($param['limit']);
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

            $list = $this->grouponActivityModel->whereIn('id', $param['id'])->select()->toArray();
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

                $this->grouponActivityModel->where('id', $info['id'])->update($data);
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
            $this->grouponActivityModel->whereIn('id', $param['id'])->update([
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
            'selling' => $this->grouponActivityModel->where([
                ['status', '=', 2],
                ['check_status', '=', 2],
                ['is_show', '=', 1],
            ])->count('id'),
            'store' => $this->grouponActivityModel->where([
                ['status', '=', 3],
                ['check_status', '=', 2],
                ['is_show', '=', 2]
            ])->count('id'),
            'check' => $this->grouponActivityModel->where([
                ['check_status', '=', 1]
            ])->count('id'),
            'refuse' => $this->grouponActivityModel->where([
                ['check_status', '=', 3]
            ])->count('id'),
            'offShelf' => $this->grouponActivityModel->where([
                ['is_show', '=', 2]
            ])->count('id')
        ];
    }
}