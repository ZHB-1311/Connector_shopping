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

namespace addons\coupon\service;

use addons\coupon\model\CouponUseType;
use addons\coupon\validate\CouponValidate;
use app\model\marketing\Coupon;
use app\model\seller\SellerType;
use think\exception\ValidateException;

class CouponPlatformService
{
    public $couponType;
    public $couponStatus;
    protected $couponPlatformModel;

    public function __construct()
    {
        $this->couponPlatformModel = new Coupon();

        $coupon = config('coupon');
        $this->couponType = $coupon['couponType'];
        $this->couponStatus = $coupon['couponStatus'];
    }

    /**
     * 获取优惠券列表
     * @param array $param
     * @return array
     */
    public function getCouponList(array $param): array
    {
        $limit = $param['limit'];
        $status = $param['status'];
        $name = $param['name'];

        $where[] = ['coupon_type', '=', 1];
        if (!empty($status)) {
            $where[] = ['status', '=', $status];
        }

        if (!empty($name)) {
            $where[] = ['name', 'like', '%' . $name . '%'];
        }

        $list = $this->couponPlatformModel->with(['typeInfo'])->where($where)->order('id desc')->paginate($limit)->each(function ($item) {
            $item->type_txt = $this->couponType[$item->type];
            $item->status_txt = $this->couponStatus[$item->status];
        });

        return dataReturn(0, 'success', $list);
    }

    /**
     * 添加优惠券
     * @param array $param
     * @return array
     */
    public function addCoupon(array $param): array
    {
        try {

            validate(CouponValidate::class)->check($param);
        } catch (ValidateException $e) {
            return dataReturn(-1, $e->getError());
        }

        if ($param['type'] == 1) {
            if (empty($param['amount'])) {
                return dataReturn(-2, '优惠券面额需要大于0');
            }
        } else {
            if (empty($param['discount'])) {
                return dataReturn(-3, '优惠折扣需要大于0');
            }
        }

        if ($param['is_limit_num'] == 1 && empty($param['total_num'])) {
            return dataReturn(-4, '发放数量要大于等于0');
        }

        if ($param['is_threshold'] == 1 && (!is_numeric($param['threshold_amount']) || $param['threshold_amount'] < 0)) {
            return dataReturn(-5, '门槛金额要大于等于0');
        }

        if ($param['validity_type'] == 1) {
            if (empty($param['datetime_range'])) {
                return dataReturn(-6, '有效期不能为空');
            } else {
                $param['start_time'] = $param['datetime_range'][0];
                $param['end_time'] = $param['datetime_range'][1];
            }
        } else {
            if (empty($param['receive_useful_day'])) {
                return dataReturn(-7, '领取有效期不能为空');
            }
        }

        if ($param['use_type'] == 2 && empty($param['seller_type'])) {
            return dataReturn(-8, '店铺类型不能为空');
        }

        $sellerType = $param['seller_type'];
        $param['coupon_type'] = 1;
        unset($param['seller_type'], $param['datetime_range']);

        $res = $this->couponPlatformModel->insertOne($param);
        if ($param['use_type'] == 2) {
            $typeArr = [];
            foreach ($sellerType as $v) {
                $typeArr[] = [
                    'coupon_id' => $res['data'],
                    'seller_type_id' => $v,
                    'create_time' => now()
                ];
            }

            (new CouponUseType())->insertAll($typeArr);
        }

        return $res;
    }

    /**
     * 作废优惠券
     * @param int $id
     * @return array
     */
    public function closeCoupon(int $id): array
    {
        return $this->couponPlatformModel->updateById([
            'status' => 2,
            'update_time' => now()
        ], $id);
    }

    /**
     * 获取商户类型
     * @return array
     */
    public function getSellerType(): array
    {
        return (new SellerType())->getAllList([], 'id,name');
    }
}