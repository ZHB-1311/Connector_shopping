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
namespace app\merchant\controller\goods;

use app\merchant\controller\Base;
use app\merchant\service\ExportService;
use app\merchant\service\GoodsService;
use app\merchant\service\ImportService;
use app\model\goods\Goods as GoodsModel;
use app\model\goods\GoodsCate;


class Goods extends Base
{
    /**
     * 获取列表
     */
    public function index(GoodsService $goodsService, GoodsCate $goodsCateModel)
    {


        $res = $goodsService->getList(input('param.'))['data'];
        $cate = $goodsCateModel->getAllList([
            'status' => 1
        ], 'id,pid,name')['data']->toArray();

        $list['list'] = $res['list'];
        $list['goodsNum'] = $res['goodsNum'];
        $list['cate'] = makeTree($cate);
        $list['vip'] = hasInstalled('vip');
        $list['seller_id'] = $res['seller_id'];
        return jsonReturn(0, 'success', $list);
    }

    /**
     * 添加
     */
    public function add(GoodsService $goodsService)
    {
        if (request()->isPost()) {

            return json($goodsService->addGoods(input('post.'), 'add'));
        }

        return jsonReturn(0, 'success', $goodsService->getBaseParam());
    }

    /**
     * 编辑
     */
    public function edit(GoodsService $goodsService)
    {
        if (request()->isPost()) {

            return json($goodsService->editGoods(input('post.'), 'edit'));
        }

        return json($goodsService->getEditParam(input('param.id')));
    }

    /**
     * 上下架
     */
    public function shelf(GoodsModel $goodsModel)
    {
        $param = input('post.');
        $res = $goodsModel->updateByIds([
            'is_show' => $param['is_show']
        ], $param['ids']);

        $res['msg'] = '操作成功';
        return json($res);
    }

    /**
     * 删除商品
     */
    public function del(GoodsService $goodsService)
    {
        return json($goodsService->delGoods(input('post.id')));
    }

    /**
     * 恢复商品
     */
    public function recover(GoodsService $goodsService)
    {
        return json($goodsService->recover(input('post.id')));
    }

    public function excel(ImportService $importService){

    }

    /**
     * 卡密详情
     */
 public function exportExcel(GoodsService $goodsService, ExportService $exportService)
    {


        $param = input('param.');

        if (empty($param['id'])) {
            return json(['code' => 400, 'msg' => '请选择要导出的商品']);
        }


        $taskId = $exportService->createTask($param['id']);

        // 直接调用（内部已通过 Swoole 协程异步处理）
        $exportService->executeTask($taskId, $param['id']);

        return json([
            'code' => 200,
            'msg' => '导出任务已开始',
            'data' => ['task_id' => $taskId]
        ]);
    }
    public function card(GoodsService $goodsService)
    {
        return json($goodsService->getCardList(input('param.')));
    }
    
    // 新增获取进度接口

    public function getExportProgress(ExportService $exportService)
    {
        $taskId = input('param.task_id');
        if (empty($taskId)) {
            return json(['code' => 400, 'msg' => '任务ID不能为空']);
        }

        $status = $exportService->getTaskStatus($taskId);
        return json([
            'code' => 200,
            'data' => $status
        ]);
    }


    /**
     * 提审商品
     */
    public function submitGoods(GoodsService $goodsService)
    {
        return json($goodsService->submitGoods(input('param.id')));
    }

    /**
     * @param GoodsService $goodsService
     * @return \think\response\Json
     */
    public function poster(GoodsService $goodsService){

        $id = input('param.id');
        return json($goodsService->getPoster($id));
   }

    /**
     * 删除商品
     */
    public function clearall(GoodsService $goodsService)
    {
        return json($goodsService->clearGoods(input('post.id')));
    }

    /**
     * 删除商品
     */
    public function delgoods(GoodsService $goodsService)
    {
        return json($goodsService->delRealGoods(input('post.id')));
    }

}
