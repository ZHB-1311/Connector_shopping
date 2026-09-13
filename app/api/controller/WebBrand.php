<?php
// +----------------------------------------------------------------------
// | 品牌
// +----------------------------------------------------------------------
namespace app\api\controller;

use app\index\service\BrandService;
use app\model\goods\Goods;

class WebBrand extends WebBase
{
    public function index(BrandService $brandService)
    {
        $where['status'] = 1;
        $plist = $brandService->getBrandList($where)['data'];
        $where['is_recommend'] = 1;
        $olist = $brandService->getBrandList($where)['data'];

        $goodsModel = new Goods();
        $blist = [];
        foreach ($plist as $v) {
            $v = is_array($v) ? $v : $v->toArray();
            $v['num'] = $goodsModel->field('id')->where(['brand_id' => $v['id']])->count();
            $blist[$v['code']][] = $v;
        }

        return json(dataReturn(0, 'success', [
            'letter' => range('A', 'Z'),
            'tlist' => array_chunk($olist, 4),
            'alist' => $blist
        ]));
    }

    public function info(BrandService $brandService)
    {
        $id = intval($this->param('id', 0));
        $limit = intval($this->param('limit', 30));
        $order = $this->param('order', 'id desc');
        return json($brandService->getBrandInfoList($id, $limit, $order));
    }
}
