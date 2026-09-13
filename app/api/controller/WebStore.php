<?php
// +----------------------------------------------------------------------
// | 店铺（公开浏览）
// +----------------------------------------------------------------------
namespace app\api\controller;

use app\service\StoreService;

class WebStore extends WebBase
{
    public function index(StoreService $service)
    {
        return json($service->getStoreList(input('param.'), 2));
    }

    public function detail(StoreService $service)
    {
        $param = input('param.');
        if (empty($param['id'])) {
            return json(dataReturn(-1, '店铺不存在'));
        }
        $res = $service->getInfo($param, 2);
        $res['data']['cate'] = $service->getCateList(['seller_id' => $param['id']])['data'];
        return json($res);
    }

    public function product(StoreService $service)
    {
        $param = input('param.');
        $param['limit'] = intval($param['limit'] ?? 20);
        if (empty($param['id'])) {
            return json(dataReturn(-1, '店铺不存在'));
        }
        return json($service->getInfoGoodsList($param, 2));
    }

    public function view(StoreService $service)
    {
        $param = input('param.');
        if (empty($param['id'])) {
            return json(dataReturn(-1, '店铺不存在'));
        }
        return json($service->getProduct($param, 2));
    }

    public function photos(StoreService $service)
    {
        return json($service->getPhotos(input('param.'), 2));
    }

    public function news(StoreService $service)
    {
        return json($service->getNews(input('param.'), 2));
    }

    public function journal(StoreService $service)
    {
        $param = input('param.');
        $param['limit'] = 30;
        return json($service->getJournal($param, 2));
    }

    public function journalinfo(StoreService $service)
    {
        return json($service->getJournalInfo(input('param.'), 2));
    }

    public function about(StoreService $service)
    {
        return json($service->getInfo(input('param.'), 2));
    }

    public function contact(StoreService $service)
    {
        return json($service->getInfo(input('param.'), 2));
    }

    public function desc(StoreService $service)
    {
        $param = input('param.');
        $param['limit'] = 80;
        return json($service->getStore($param, 2));
    }

    public function ajaxPro(StoreService $service)
    {
        $cateId = intval($this->param('cid', 0));
        $limit = intval($this->param('limit', 72));
        $sellerId = $this->param('id');
        $sortname = $this->param('sortname');
        $sorttype = $this->param('sorttype');
        $stock = $this->param('stock');

        $order = $sortname ? ('goods.' . $sortname . ' ' . $sorttype) : $this->param('order', 'goods.id desc');
        $wg = [];
        if (in_array($sortname, ['is_hot', 'is_recommend', 'is_new'])) {
            $wg['goods.' . $sortname] = 1;
        }
        if ($stock == 1) {
            $wg[] = ['goods.stock', '>', 0];
        }
        return json($service->matchAttr($cateId, $wg, $order, $limit, $sellerId));
    }

    public function follow(StoreService $service)
    {
        $this->needLogin();
        return json($service->follow(input('post.'), 2));
    }

    public function message(StoreService $service)
    {
        return json($service->Message(input('param.')));
    }
}
