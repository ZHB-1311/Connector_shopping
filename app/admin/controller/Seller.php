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
namespace app\admin\controller;

use app\admin\service\SellerJoinApplyService;
use app\admin\service\SellerService;

class Seller extends Base
{
    /**
     * 商户列表
     */
    public function index(SellerService $sellerService)
    {
        return json($sellerService->getSellerList(input('param.')));
    }

    /**
     * 商户入驻申请
     */
    public function apply(SellerJoinApplyService $applyService)
    {
        return json($applyService->getApplyList(input('param.')));
    }

    /**
     * 商户审核
     */
    public function pass(SellerJoinApplyService $applyService)
    {
        return json($applyService->pass(input('post.')));
    }

    /**
     * 删除申请
     */
    public function delApply(SellerJoinApplyService $applyService)
    {
        return json($applyService->delApply(input('param.id')));
    }

    public function add(SellerService $sellerService)
    {
        return json($sellerService->addQSeller(input('post.')));
    }

    /**
     * 编辑商户
     */
    public function edit(SellerService $sellerService)
    {
        return json($sellerService->editSeller(input('post.')));
    }

    /**
     * 商户详情
     */
    public function detail(SellerService $sellerService)
    {
        return json($sellerService->getSellerDetail(input('param.')));
    }

    /**
     * 获取所有的商户
     */
    public function list(SellerService $sellerService)
    {
        return json($sellerService->getAllSeller());
    }

    /**
     * 商户下拉全量选项（含虚拟商户）：规格值绑定供应商等场景需要能选到任意一家
     */
    public function options(SellerService $sellerService)
    {
        return json($sellerService->sellerOptions());
    }

    /**
     * 登录商户账号
     */
    public function login(SellerService $sellerService)
    {
        return json($sellerService->sellerLogin(input('post.')));
    }
    public function pageReg(SellerService $sellerService){
        return json($sellerService->sellerPageRegList(input('param.')));
    }

    public function markAsRead(SellerService $sellerService){
        $sellerService->sortUpdate(input('post.')) ;
        return jsonReturn(0, 'success', []);
    }

    /**
     * 删除商品
     */
    public function pagedel(SellerService $sellerService)
    {
        return json( $sellerService->delPage(input('post.id')));
    }

    /**
     * 删除商户（带依赖保护）
     */
    public function del(SellerService $sellerService)
    {
        return json($sellerService->delSeller(input('param.id')));
    }

    /**
     * 批量导入商户 - 预览（解析校验，不写库）
     */
    public function importPreview(SellerService $sellerService)
    {
        return json($sellerService->importSellerPreview());
    }

    /**
     * 批量导入商户 - 确认（写库）
     */
    public function importConfirm(SellerService $sellerService)
    {
        return json($sellerService->importSellerConfirm(input('post.')));
    }

}