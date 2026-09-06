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

use app\model\system\SysSetting;
use app\model\goods\Goods;

class SystemService
{
    /**
     * 保存配置
     * @param array $param
     * @return array
     */
    public function saveSystem(array $param): array
    {
        try {

            $sysSettingModel = new SysSetting();
            foreach ($param as $key => $vo) {
                $sysSettingModel->where('key', $key)->update([
                    'value' => $vo
                ]);
            }

            // 全局默认价格基准变更时，联动重算所有商品 listprice
            if (isset($param['default_price_mode'])) {
                $goodsList = (new Goods())->field('id,price,highest_price')->select();
                foreach ($goodsList as $g) {
                    $lp = json_encode(dataPrice([
                        'price' => $g['price'],
                        'highest_price' => $g['highest_price']
                    ]), JSON_UNESCAPED_UNICODE);
                    (new Goods())->where('id', $g['id'])->update(['listprice' => $lp]);
                }
            }
        } catch (\Exception $e) {
            return dataReturn(-1, $e->getMessage());
        }

        return dataReturn(0);
    }
}