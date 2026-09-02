<?php

namespace app\api\controller\goods;

use app\BaseController;
use app\service\BomService;

class Bom extends BaseController
{
    // BOM 商品搜索
    public function search()
    {
        $this->crossDomain();
        $service = new BomService();
        $list = $service->searchBom(
            trim(input('param.key', '')),
            trim(input('param.num', '')),
            trim(input('param.brand', '')),
            (int)input('param.pid', 0),
            (int)input('param.limit', 10)
        );
        return json(dataReturn(0, 'success', $list));
    }

    // BOM 加入购物车
    public function addCart()
    {
        $this->crossDomain();
        $user = getJWT(getHeaderToken());
        $uid = empty($user) ? 0 : $user['id'];

        $pid = input('param.pid/a');
        $num = input('param.num/a');
        $temp = [];
        if (is_array($pid)) {
            foreach ($pid as $k => $v) {
                $temp[$k]['type'] = 1;
                $temp[$k]['goods_id'] = $v;
                $temp[$k]['num'] = isset($num[$k]) ? $num[$k] : 1;
            }
        }

        $service = new BomService();
        return json($service->addCart($temp, $uid));
    }
}
