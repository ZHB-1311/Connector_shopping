<?php
// +----------------------------------------------------------------------
// | 店铺（公开浏览）
// +----------------------------------------------------------------------
namespace app\api\controller;

use app\common\service\StoreService;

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
        // 店铺官网化：给前端一个现成的布尔位与模板键，避免每个模板组件各自判空
        $info = $res['data']['info'] ?? [];
        $res['data']['has_site'] = intval($info['site_open'] ?? 0) === 1;
        $res['data']['tpl'] = in_array(($info['site_tpl'] ?? ''), ['a', 'b', 'c'], true) ? $info['site_tpl'] : 'a';
        $res['data']['web'] = trim((string) ($info['web'] ?? ''));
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

        // 规格筛选：attrs 为规格值 id 平铺逗号串，服务端按规格项标题分组（同组 OR、跨组 AND）
        $attrs = [];
        foreach (explode(',', (string) $this->param('attrs', '')) as $one) {
            $one = intval($one);
            if ($one > 0) {
                $attrs[] = $one;
            }
        }
        $attrGroups = $attrs ? $service->groupAttrIdsByTitle($attrs) : [];

        // 「在结果中搜索」：料号/商品名模糊匹配
        $keyword = trim((string) $this->param('keyword', ''));

        // 替代品合并：merge=1 时按盖楼码分组，同一盖楼码只出一行（与旧站分类页 zhedie 同口径）
        $merge = intval($this->param('merge', 0)) === 1;

        return json($service->matchAttr($cateId, $wg, $order, $limit, $sellerId, $attrGroups, $keyword, $merge));
    }

    public function specPanel(StoreService $service)
    {
        $param = input('param.');
        if (empty($param['id'])) {
            return json(dataReturn(-1, '店铺不存在'));
        }
        return json($service->specPanel($param));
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
