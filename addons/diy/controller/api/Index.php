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

namespace addons\diy\controller\api;

use app\BaseController;
use app\model\goods\Goods;
use app\model\goods\GoodsCate;
use app\model\goods\GoodsCateRelation;
use app\model\system\Article;
use app\model\system\ArticleCate;
use app\model\system\WebsiteSlider;
use app\service\HotSearchService;
use app\service\UserSearchService;

class Index extends BaseController
{
    /**
     * diy时商品分类
     */
    public function getGoodsCate()
    {
        $goodsCateModel = new GoodsCate();
        $cate = $goodsCateModel->getAllList([
            'status' => 1
        ], 'id,pid,name', 'id asc')['data']->toArray();

        return jsonReturn(0, 'success', makeTree($cate));
    }

    /**
     * 商品列表
     */
    public function getGoodsList()
    {
        if (!request()->isPost()) {
            return jsonReturn(0);
        }

        $param = input('post.');

        $where[] = ['is_del', '=', 2];
        $where[] = ['is_show', '=', 1];
        if (!empty($param['cate_id'])) {
            $cateIds = [];
            foreach ($param['cate_id'] as $vo) {
                $cateIds[] = $vo[1];
            }

            $goodsIdsList = (new GoodsCateRelation())->getAllList([
                ['cate_id', 'in', array_unique($cateIds)]
            ])['data'];
            if (!empty($goodsIdsList)) {
                $goodsIds = array_column($goodsIdsList->toArray(), 'goods_id');
                $where[] = ['id', 'in', array_values(array_unique($goodsIds))];
            }
        }

        $sort = 'id desc';
        if ($param['sortType'] == 'price') {
            $sort = 'price desc';
        } else if ($param['sortType'] == 'sales') {
            $sort = 'sales desc';
        }

        $list = (new Goods())->getLimitList($where, $param['num'], 'id,slider_image,name,price,original_price,bzs,bzdw,sku', $sort);

        foreach ($list['data'] as $key => $vo) {
          
             $list['data'][$key]['slider_image'] =$vo['slider_image']&&$vo['slider_image'] != '[]'?json_decode($vo['slider_image'], true)[0]:'';
             $list['data'][$key]['price'] = sprintf("%.2f",$vo['price']*3.8);
        }

        return json($list);
    }

    /**
     * 获取幻灯片
     */
    public function getSlider()
    {
        return json((new WebsiteSlider())->getAllList(['position' => input('param.position')]));
    }

    /**
     * 获取文章分类
     */
    public function getArticleCate()
    {
        return json((new ArticleCate())->getAllList());
    }

    /**
     * 获取文章
     */
    public function getArticle()
    {
        $param = input('param.');
        $where = [];
        if (!empty($param['cate_id'])) {
            $where[] = ['cate_id', '=', $param['cate_id']];
        }

        return json((new Article())->getLimitList($where, $param['limit']));
    }

    /**
     * 获取秒杀列表
     */
    public function getSeckillList()
    {
        $seckillList = [];
        $seckillHour = 0;
        // 首页秒杀信息
        $res = event('SeckillHomeData');
        if (!empty($res)) {
            $seckillList = $res[0]['data']['list'];
            $seckillHour = $res[0]['data']['seckillHour'];
        }

        return jsonReturn(0, 'success', compact('seckillHour', 'seckillList'));
    }

     /**
     * 获取拼团列表
     */
    public function getGrouponList()
    {
        $grouponList = [];
        $num = 0;
        // 首页拼团数据
        $res = event('GrouponHomeData');
        if (!empty($res)) {
            $grouponList = $res[0]['data']['list'];
            $num = convert($res[0]['data']['num']);
        }

        return jsonReturn(0, 'success', compact('grouponList', 'num'));
    }

    /**
     * 获取砍价列表
     */
    public function getBargainList()
    {
        $bargainList = [];
        // 首页砍价数据
        $res = event('BargainHomeData');
        if (!empty($res)) {
            $bargainList = $res[0]['data'];
        }

        return jsonReturn(0, 'success', $bargainList);
    }

    /**
     * 获取最新的主题
     */
    public function getTheme()
    {
        return jsonReturn(0, 'SUCCESS', getConfByType('diy'));
    }
  /**
     * 获取热搜词
     */
    public function getHotSearch()
    {
        return json((new HotSearchService())->getHotSearchList(input('param.limit', 4)));
    }

    /**
     * 搜索日志
     */
    public function getSearchLog()
    {
        return json((new UserSearchService())->getSearchLog(input('param.limit', 15)));
    }

    /**
     * 清理搜索日志
     */
    public function clearLog()
    {
        return json((new UserSearchService())->clearSearchLog());
    }
}