<?php
// +----------------------------------------------------------------------
// | 求购 / 询价
// +----------------------------------------------------------------------
namespace app\api\controller;

use app\service\PurchaseService;
use app\service\QuotationService;
use app\model\system\Purchase as PurchaseModel;

class WebPurchase extends WebBase
{
    public function index(PurchaseService $purchaseService)
    {
        return json($purchaseService->getList(input('param.'), 0));
    }

    public function info(PurchaseService $purchaseService)
    {
        return json($purchaseService->getInfoOne(input('param.')));
    }

    public function cates(PurchaseService $purchaseService)
    {
        return json($purchaseService->getCateList(input('param.'), 0));
    }

    public function buyquotation(PurchaseService $purchaseService)
    {
        $param = input('param.');
        $infoid = intval($param['id'] ?? 0);
        $code = $param['code'] ?? '';

        if (!$code) {
            $sts = PurchaseModel::where(['id' => $infoid])->value('status');
            if ($sts == 2) {
                return json(dataReturn(-1, '该求购已成交'));
            }
            $ctime = PurchaseModel::where(['id' => $infoid])->value('ctime');
            if ($ctime < date('Y-m-d')) {
                return json(dataReturn(-1, '该求购已过期'));
            }
        }

        $un = 0;
        if (isset($param['code'])) {
            $quotationService = new QuotationService();
            $res = $quotationService->getQuotationDetail($this->uid, $param['id']);
            return json(dataReturn(0, 'success', [
                'info' => $res['info'],
                'quotationNo' => $res['info']['quotation_no'],
                'nologin' => $this->uid,
                'code' => $param['code'],
                'un' => $un
            ]));
        }

        $res = $purchaseService->quotation($param);
        if (($res['data']['info']['uid'] ?? 0) == $this->uid) {
            $un = 1;
        }
        $quotationService = new QuotationService();
        return json(dataReturn(0, 'success', [
            'info' => $res['data']['info'],
            'quotationNo' => $quotationService->generateQuotationNo(),
            'nologin' => $this->uid,
            'id' => $infoid,
            'un' => $un
        ]));
    }

    public function fasesave(PurchaseService $purchaseService)
    {
        return json($purchaseService->fastSave(input('param.')));
    }

    public function myList(PurchaseService $purchaseService)
    {
        $this->needLogin();
        return json($purchaseService->getList(input('param.'), $this->uid));
    }

    public function myEdit(PurchaseService $purchaseService)
    {
        $this->needLogin();
        return json($purchaseService->getInfo(input('param.'), $this->uid));
    }

    public function mySave(PurchaseService $purchaseService)
    {
        $this->needLogin();
        return json($purchaseService->saveData(input('post.'), $this->uid));
    }

    public function myDel(PurchaseService $purchaseService)
    {
        $this->needLogin();
        return json($purchaseService->purchaseDel(intval($this->param('id', 0)), $this->uid));
    }

    /**
     * 提交报价单（JWT 登录）
     */
    public function quotationSave()
    {
        $this->needLogin();
        $data = input('param.');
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
     * 我的报价单列表（JWT 登录）
     */
    public function quotationList()
    {
        $this->needLogin();
        return json((new QuotationService())->getList($this->uid, 1));
    }
}
