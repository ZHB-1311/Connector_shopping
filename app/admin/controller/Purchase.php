<?php
// +----------------------------------------------------------------------
// | 后台求购管理（含回收站）
// +----------------------------------------------------------------------
namespace app\admin\controller;

use app\admin\service\PurchaseService;

class Purchase extends Base
{
    public function index(PurchaseService $purchaseService)
    {
        $param = input('param.');
        $res = $purchaseService->getList($param, session('home_user_id'));
        return jsonReturn(0, 'success', [
            'list' => $res['data']['list'],
            'cate' => $res['data']['cate'],
            'clist' => $res['data']['clist'] ?? [],
            'pages' => $res['data']['pages'] ?? '',
            'total' => $res['data']['total'] ?? 0,
            'last_page' => $res['data']['last_page'] ?? 1,
        ]);
    }

    /** 后台详情（完整联系方式 + 操作日志） */
    public function detail(PurchaseService $purchaseService)
    {
        return json($purchaseService->getDetail(intval(input('param.id'))));
    }

    public function add(PurchaseService $purchaseService)
    {
        if (request()->isPost()) {
            return json($purchaseService->saveAdmin(input('post.')));
        }
        return jsonReturn(0, 'success', []);
    }

    public function pass(PurchaseService $purchaseService)
    {
        return json($purchaseService->pass(input('post.')));
    }

    public function edit(PurchaseService $purchaseService)
    {
        if (request()->isPost()) {
            return json($purchaseService->saveAdmin(input('post.')));
        }
        return json($purchaseService->getDetail(intval(input('param.id'))));
    }

    public function save(PurchaseService $purchaseService)
    {
        if (request()->isPost()) {
            return json($purchaseService->saveAdmin(input('post.')));
        }
        return jsonReturn(-1, '仅支持 POST');
    }

    /** 删除 = 移入回收站（PRD 4.2） */
    public function del(PurchaseService $purchaseService)
    {
        return json($purchaseService->recycle(intval(input('post.id'))));
    }

    public function close(PurchaseService $purchaseService)
    {
        return json($purchaseService->close(intval(input('param.id'))));
    }

    public function reopen(PurchaseService $purchaseService)
    {
        return json($purchaseService->reopen(intval(input('param.id'))));
    }

    public function recycle(PurchaseService $purchaseService)
    {
        return json($purchaseService->recycle(intval(input('param.id'))));
    }

    public function restore(PurchaseService $purchaseService)
    {
        return json($purchaseService->restore(intval(input('param.id'))));
    }

    public function forceDelete(PurchaseService $purchaseService)
    {
        return json($purchaseService->forceDelete(intval(input('param.id'))));
    }

    public function check(PurchaseService $purchaseService)
    {
        $type = input('param.type');
        $id = input('param.id');
        return json($purchaseService->checkPurchase($id, $type));
    }

    /** 列表卡片字段配置 */
    public function cardConfig(PurchaseService $purchaseService)
    {
        return json($purchaseService->cardFields(input('param.')));
    }
}
