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
namespace app\admin\controller\user;


use app\admin\controller\Base;
use app\admin\service\SellerCateService;

class SellerCate extends Base
{
    /**
     * 经营类目列表
     */
    public function index(SellerCateService $sellerCateService)
    {
        return $sellerCateService->getCateList(input('param.'));
    }

    /**
     * 添加经营类目
     */
    public function add(SellerCateService $sellerCateService)
    {
        return $sellerCateService->addCate(input('post.'));
    }

    /**
     * 编辑经营类目
     */
    public function edit(SellerCateService $sellerCateService)
    {
        return $sellerCateService->editCate(input('post.'));
    }

    /**
     * 删除经营类目
     */
    public function del(SellerCateService $sellerCateService)
    {
        return $sellerCateService->delCate(input('param.id'));
    }
}