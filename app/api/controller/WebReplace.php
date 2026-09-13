<?php
// +----------------------------------------------------------------------
// | 替代料号
// +----------------------------------------------------------------------
namespace app\api\controller;

use app\service\GoodsService;

class WebReplace extends WebBase
{
    public function find(GoodsService $goodsService)
    {
        return json($goodsService->findReplace(input('post.')));
    }
}
