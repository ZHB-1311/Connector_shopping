<?php
// +----------------------------------------------------------------------
// | 求购 / 询价（二手市场）
// | 契约见 docs/prd/二手市场-PRD.md 4.9
// +----------------------------------------------------------------------
namespace app\api\controller;

use app\service\PurchaseService;
use app\service\QuotationService;
use app\model\system\Purchase as PurchaseModel;

class WebPurchase extends WebBase
{
    /**
     * 公开列表（登录可见，强制 status=1）
     */
    public function index(PurchaseService $purchaseService)
    {
        $this->needLogin401();
        return json($purchaseService->publicList(input('param.'), $this->uid));
    }

    /**
     * 公开详情（登录可见；发布者额外返回联系方式）
     */
    public function info(PurchaseService $purchaseService)
    {
        $this->needLogin401();
        return json($purchaseService->publicInfo(intval($this->param('id', 0)), $this->uid));
    }

    /**
     * 分类下拉（兼容旧页面）
     */
    public function cates(PurchaseService $purchaseService)
    {
        return json($purchaseService->publicList(input('param.'), $this->uid));
    }

    /**
     * 新建/编辑（统一入口）
     */
    public function save(PurchaseService $purchaseService)
    {
        $this->needLogin401();
        $param = input('post.');
        if (!is_array($param) || !$param) {
            $param = input('param.');
        }
        return json($purchaseService->save($param, $this->uid));
    }

    /** 旧前端入口（保留别名，行为等同 save） */
    public function mySave(PurchaseService $purchaseService)
    {
        return $this->save($purchaseService);
    }

    /** 已废弃（PRD 4.9） */
    public function fasesave()
    {
        return json(dataReturn(410, '该接口已废弃，请使用 /api/webPurchase/save'));
    }

    public function myList(PurchaseService $purchaseService)
    {
        $this->needLogin401();
        return json($purchaseService->myList($this->uid, input('param.')));
    }

    public function myEdit(PurchaseService $purchaseService)
    {
        $this->needLogin401();
        return json($purchaseService->myEdit(intval($this->param('id', 0)), $this->uid));
    }

    /** 旧前端删除 → 移入回收站 */
    public function myDel(PurchaseService $purchaseService)
    {
        $this->needLogin401();
        return json($purchaseService->recycle(intval($this->param('id', 0)), $this->uid));
    }

    public function close(PurchaseService $purchaseService)
    {
        $this->needLogin401();
        return json($purchaseService->close(intval($this->param('id', 0)), $this->uid));
    }

    public function reopen(PurchaseService $purchaseService)
    {
        $this->needLogin401();
        return json($purchaseService->reopen(intval($this->param('id', 0)), $this->uid));
    }

    public function recycle(PurchaseService $purchaseService)
    {
        $this->needLogin401();
        return json($purchaseService->recycle(intval($this->param('id', 0)), $this->uid));
    }

    public function restore(PurchaseService $purchaseService)
    {
        $this->needLogin401();
        return json($purchaseService->restore(intval($this->param('id', 0)), $this->uid));
    }

    public function forceDelete(PurchaseService $purchaseService)
    {
        $this->needLogin401();
        return json($purchaseService->forceDelete(intval($this->param('id', 0)), $this->uid));
    }

    /** 发布者标记成交 */
    public function markDone(PurchaseService $purchaseService)
    {
        $this->needLogin401();
        return json($purchaseService->markDone(intval($this->param('id', 0)), $this->uid));
    }

    /** 列表卡片字段配置（公开） */
    public function cardConfig(PurchaseService $purchaseService)
    {
        return json(dataReturn(0, 'success', ['fields' => $purchaseService->cardFields()]));
    }

    /**
     * 报价页数据（原有流程，保留）
     */
    public function buyquotation(PurchaseService $purchaseService)
    {
        $this->needLogin401();
        $param = input('param.');
        $infoid = intval($param['id'] ?? 0);
        $code = $param['code'] ?? '';

        if (!$code) {
            $sts = PurchaseModel::where(['id' => $infoid])->value('status');
            if (intval($sts) === PurchaseService::ST_DONE) {
                return json(dataReturn(1002, '该求购已成交'));
            }
            if (intval($sts) !== PurchaseService::ST_OPEN) {
                return json(dataReturn(1002, '该求购当前不可报价'));
            }
        }

        if (isset($param['code']) && $param['code'] !== '') {
            $quotationService = new QuotationService();
            $res = $quotationService->getQuotationDetail($this->uid, $infoid);
            return json(dataReturn(0, 'success', [
                'info' => $res['info'],
                'quotationNo' => $res['info']['quotation_no'],
                'nologin' => $this->uid,
                'code' => $param['code'],
                'un' => 0,
            ]));
        }

        $res = $purchaseService->publicInfo($infoid, $this->uid);
        if (($res['code'] ?? -1) !== 0) {
            return json($res);
        }
        $un = ($res['data']['is_owner'] ?? false) ? 1 : 0;
        $quotationService = new QuotationService();
        return json(dataReturn(0, 'success', [
            'info' => $res['data'],
            'quotationNo' => $quotationService->generateQuotationNo(),
            'nologin' => $this->uid,
            'id' => $infoid,
            'un' => $un,
        ]));
    }

    /**
     * 提交报价单（JWT 登录）
     */
    public function quotationSave()
    {
        $this->needLogin401();
        $data = input('param.');
        // 报价前校验需求状态与归属
        $qid = intval($data['qid'] ?? 0);
        if ($qid > 0) {
            $status = PurchaseModel::where('id', $qid)->value('status');
            if (intval($status) !== PurchaseService::ST_OPEN) {
                return json(dataReturn(1002, '该求购当前不可报价'));
            }
            $owner = PurchaseModel::where('id', $qid)->value('uid');
            if (intval($owner) === $this->uid) {
                return json(dataReturn(403, '不能对自己的需求报价'));
            }
        }
        $res = (new QuotationService())->createQuotation($data, $this->uid);
        if (is_object($res) && method_exists($res, 'getContent')) {
            $arr = json_decode($res->getContent(), true);
        } else {
            $arr = is_array($res) ? $res : ['code' => -1, 'msg' => '保存失败'];
        }
        if (isset($arr['code']) && intval($arr['code']) === 1) {
            $arr['code'] = 0;
        }
        return json($arr);
    }

    /**
     * 报价单列表：type=1 我发出的（默认），type=2 我收到的（D-02）
     */
    public function quotationList()
    {
        $this->needLogin401();
        $type = intval($this->param('type', 1));
        return json((new QuotationService())->getList($this->uid, $type === 2 ? 2 : 1));
    }

    /**
     * 需求收到的报价记录（发布者）
     */
    public function receivedQuotations()
    {
        $this->needLogin401();
        $id = intval($this->param('id', 0));
        $purchase = PurchaseModel::where('id', $id)->find();
        if (!$purchase) {
            return json(dataReturn(404, '需求不存在'));
        }
        if (intval($purchase['uid']) !== $this->uid) {
            return json(dataReturn(403, '无权查看'));
        }
        return json((new QuotationService())->getList($this->uid, 2));
    }
}
