<?php
// +----------------------------------------------------------------------
// | 秒杀
// +----------------------------------------------------------------------
namespace app\api\controller;

use addons\seckill\service\OrderService;
use addons\seckill\service\SeckillService;
use app\model\goods\Goods;

class WebSeckill extends WebBase
{
    public function index(SeckillService $seckillService)
    {
        $res = $seckillService->getSeckillTime();
        return json(dataReturn(0, 'success', $res));
    }

    public function list(SeckillService $seckillService)
    {
        return json($seckillService->getSeckillListByTimeId(input('param.')));
    }

    public function goods(SeckillService $seckillService, Goods $goodsModel)
    {
        $seckillId = intval($this->param('seckill_id', 0));
        $seckillInfo = $seckillService->seckillDetail($seckillId)['data'];

        $hotSale = $goodsModel->getLimitList(['is_del' => 2], 4, 'id,name,slider_image,price,sales', 'sales desc')['data'];
        foreach ($hotSale as $key => $vo) {
            $hotSale[$key]['img'] = @json_decode($vo['slider_image'], true)[0];
        }
        $seckillInfo['seckill_id'] = $seckillId;
        $seckillInfo['hotSale'] = $hotSale;
        return json(dataReturn(0, 'success', $seckillInfo));
    }

    public function goodsInfo(OrderService $orderService)
    {
        $param = input('post.');
        return json($orderService->seckillGoodsInfo($param));
    }
}
