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
namespace app\api\controller;

use app\BaseController;
use app\service\GoodsService;

class Goods extends BaseController
{
    public function initialize()
    {
        crossDomain();
    }

    /**
     * 商品详情
     */
    public function detail(GoodsService $goodsService)
    {
        $res = $goodsService->getMobileGoodsDetail(input('param.id'));
        // 实时匹配 public/storage/public/<型号目录> 下的图片/PDF，供前台详情页展示
        if (($res['code'] ?? -1) === 0 && !empty($res['data']['goodsDetail'])) {
            $media = (new \app\service\GoodsMediaService())->matchForGoods($res['data']['goodsDetail']);
            $res['data']['goodsDetail']['mediaImages'] = $media['images'];
            $res['data']['goodsDetail']['mediaPdfs'] = $media['pdfs'];
        }
        return json($res);
    }

    /**
     * 商品规格详情
     */
    public function goodsRuleDetail(GoodsService $goodsService)
    {
        return json($goodsService->getGoodsRuleDetail(input('param.sku'), input('param.goods_id')));
    }

    /**
     * 获取商品评论
     */
    public function getComments(GoodsService $goodsService)
    {
        return json($goodsService->getComments(input('param.')));
    }

    /**
     * 获取分类下的商品
     */
    public function getGoodsByCateInfo(GoodsService $goodsService)
    {
        return json($goodsService->getGoodsByCateId(input('param.')));
    }

    /**
     * 获取推荐的商品
     */
    public function getRecommendGoods(GoodsService $goodsService)
    {
        return json($goodsService->getRecommendGoods());
    }

    /**
     * 获取推荐的商品
     */
    public function getHot(GoodsService $goodsService)
    {
        return json($goodsService->getHot(input('param.')));
    }

    /**
     * 前台商品信息修改（仅管理员）
     */
    public function ajaxsubmit(GoodsService $goodsService)
    {
        $this->verifyAdmin();
        return json($goodsService->ajaxSubmit(input('post.')));
    }

    /**
     * 前台商品详情内容修改（仅管理员）
     */
    public function ajaxsubmitcont(GoodsService $goodsService)
    {
        $this->verifyAdmin();
        return json($goodsService->ajaxSubmitCont(input('post.')));
    }

    /**
     * 校验管理后台登录态与 goods/edit 节点权限
     */
    private function verifyAdmin()
    {
        $token = cookie('admin_token');
        if (empty($token)) {
            $token = getHeaderToken();
        }
        $admin = getJWT($token);
        if (empty($admin)) {
            exit(json_encode(dataReturn(401, '请先登录管理后台')));
        }
        if (intval($admin['role_id'] ?? 0) !== 1) {
            $authMap = cache('admin_' . $admin['id'] . '_auth_node');
            if (!isset($authMap['goods/edit'])) {
                exit(json_encode(dataReturn(403, '您无权限')));
            }
        }
    }
}