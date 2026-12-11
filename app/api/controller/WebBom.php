<?php
// +----------------------------------------------------------------------
// | BOM 配单
// +----------------------------------------------------------------------
namespace app\api\controller;

use app\common\model\system\BomTemp;
use app\common\service\BomService;
use app\common\service\ExcleService;
use app\common\service\UserService;
use think\facade\Filesystem;

class WebBom extends WebBase
{
    /**
     * 上传BOM表并登记，返回BOM编号
     */
    public function upload(BomService $bomService)
    {
        $file = request()->file('file');
        if (!$file) {
            return json(dataReturn(-1, '请选择文件'));
        }
        $ext = strtolower($file->getOriginalExtension());
        if (!in_array($ext, ['xls', 'xlsx', 'csv'])) {
            return json(dataReturn(-1, '只支持 xls、xlsx、csv 格式'));
        }
        try {
            $saveName = Filesystem::disk('public')->putFile('bom', $file);
            $saveName = str_replace('\\', '/', $saveName);
            $absPath = app()->getRootPath() . 'public/storage/' . $saveName;
            $bh = $bomService->bomTemp($file->getOriginalName(), $absPath, $this->uid);
            if (!$bh) {
                return json(dataReturn(-1, 'BOM登记失败'));
            }
            return json(dataReturn(0, '上传成功', ['bh' => $bh, 'url' => '/storage/' . $saveName]));
        } catch (\Exception $e) {
            return json(dataReturn(-1, $e->getMessage()));
        }
    }

    public function detail(ExcleService $excleService)
    {
        $bom = input('param.bom');
        if (!$bom) {
            return json(dataReturn(-1, '缺少BOM编号'));
        }
        $bomTempModel = new BomTemp();
        $bomData = $bomTempModel->findOne(['bh' => "$bom"])['data'];
        if (empty($bomData)) {
            return json(dataReturn(-1, 'BOM不存在'));
        }
        $bomData = $bomData->toArray();
        $cont = $excleService->bomExcel($bomData['url']);
        $rlist = (new BomService())->addBom($cont, $bom);

        if ($this->uid > 0) {
            $fbom = $bomTempModel->where(['bh' => $bom])->find();
            if ($fbom) {
                $bomTempModel->updateById(['uid' => $this->uid], $fbom['id']);
            }
        }

        return json(dataReturn(0, 'success', [
            'bomData' => $bomData,
            'list' => array_values($rlist['neirong']),
            'count' => $rlist['count'],
            'nocount' => $rlist['nocount'],
            'tcount' => $rlist['tcount'],
            'bom' => $bom
        ]));
    }

    public function search()
    {
        $key = trim((string) $this->param('searchKty', ''));
        $brand = trim((string) $this->param('brand', ''));
        $num = trim((string) $this->param('num', ''));
        $pid = intval($this->param('pid', 0));
        $limit = intval($this->param('limit', 10));
        return json((new BomService())->searchBom($key, $num, $brand, $pid, $limit));
    }

    public function addCart(BomService $bomService)
    {
        $this->needLogin();
        $pid = input('param.pid');
        $num = input('param.num');
        $temp = [];
        if (is_array($pid)) {
            foreach ($pid as $k => $v) {
                $temp[$k]['type'] = 1;
                $temp[$k]['goods_id'] = $v;
                $temp[$k]['num'] = $num[$k];
            }
        }
        return json($bomService->addCart($temp, $this->uid));
    }

    public function myList(UserService $userService)
    {
        $this->needLogin();
        return json($userService->getBom($this->uid));
    }

    public function myDel(BomService $bomService)
    {
        $this->needLogin();
        return json($bomService->bomDel(intval($this->param('id', 0)), $this->uid));
    }
}
