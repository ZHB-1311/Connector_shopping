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
use think\facade\Log;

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
        // 小程序首页 goods 组件以 GET 调用，PC 装修预览以 POST 调用，两者都允许
        $param = request()->isPost() ? input('post.') : input('param.');

        $where[] = ['is_del', '=', 2];
        $where[] = ['is_show', '=', 1];
        if (!empty($param['cate_id'])) {
            $cateIds = [];
            foreach ((array) $param['cate_id'] as $vo) {
                // 兼容 [[一级id, 二级id]] 与 [id, id] 两种传参
                $cateIds[] = is_array($vo) ? $vo[1] : $vo;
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
        if (!empty($param['sortType']) && $param['sortType'] == 'price') {
            $sort = 'price desc';
        } else if (!empty($param['sortType']) && $param['sortType'] == 'sales') {
            $sort = 'sales desc';
        }

        $list = (new Goods())->getLimitList($where, intval($param['num'] ?? 6), 'id,slider_image,logoimg,name,price,original_price,bzs,bzdw,sku', $sort);

        foreach ($list['data'] as $key => $vo) {
             // 普通用户优先展示带水印厂牌图，与商品列表/详情口径一致
             $list['data'][$key]['slider_image'] = goods_display_img($vo['logoimg'] ?? '', $vo['slider_image']);
             $list['data'][$key]['price'] = sprintf("%.2f",$vo['price']*3.8);
        }

        return json($list);
    }

    /**
     * 获取幻灯片
     */
    public function getSlider()
    {
        // 只取启用中的轮播图（sp_website_block 与 PC 共用，须过滤 block_type）
        return json((new WebsiteSlider())->getAllList([
            ['position', '=', intval(input('param.position', 2))],
            ['block_type', '=', 'slider'],
            ['status', '=', 1]
        ]));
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

        return json((new Article())->getLimitList($where, intval($param['limit'] ?? 10)));
    }

    /**
     * 获取秒杀列表
     */
    public function getSeckillList()
    {
        $seckillList = [];
        $seckillHour = 0;
        // 首页秒杀信息（秒杀未配置/异常时降级为空，避免首页组件报错）
        try {
            $res = event('SeckillHomeData');
            if (!empty($res) && !empty($res[0]['data'])) {
                $seckillList = $res[0]['data']['list'] ?? [];
                $seckillHour = $res[0]['data']['seckillHour'] ?? 0;
            }
        } catch (\Throwable $e) {
            Log::error('diy获取秒杀列表失败: ' . $e->getMessage());
        }

        return jsonReturn(0, 'success', compact('seckillHour', 'seckillList'));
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