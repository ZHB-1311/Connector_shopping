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
        return json($seckillService->getSeckillTime());
    }

    public function list(SeckillService $seckillService)
    {
        return json($seckillService->getSeckillListByTimeId(input('param.')));
    }

    public function goods(SeckillService $seckillService, Goods $goodsModel)
    {
        $seckillId = intval($this->param('seckill_id', 0));
        $seckillInfo = $seckillService->seckillDetail($seckillId)['data'];

        $hotSale = $goodsModel->getLimitList(['is_del' => 2], 4, 'id,name,slider_image,logoimg,price,sales', 'sales desc')['data'];
        foreach ($hotSale as $key => $vo) {
            $hotSale[$key]['img'] = goods_display_img($vo['logoimg'] ?? '', $vo['slider_image']);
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
