<?php
// +----------------------------------------------------------------------
// | 后台 Logo墙管理控制器：四块展示位统一增删改 + 拖拽排序保存
// +----------------------------------------------------------------------
namespace app\admin\controller;

use app\admin\service\DecorationService;
use app\model\system\Decoration;

class Decoration extends Base
{
    /**
     * 列表（按 position 过滤）
     */
    public function index(DecorationService $service)
    {
        return json($service->getList(input('param.')));
    }

    /**
     * 新增
     */
    public function add(DecorationService $service)
    {
        if (request()->isPost()) {
            return json($service->addItem(input('post.')));
        }
    }

    /**
     * 编辑
     */
    public function edit(DecorationService $service)
    {
        if (request()->isPost()) {
            return json($service->editItem(input('post.')));
        }
    }

    /**
     * 删除
     */
    public function del(Decoration $model)
    {
        return json($model->delById(input('param.id')));
    }

    /**
     * 拖拽排序保存：POST { ids: [id,...] }
     */
    public function saveSort(DecorationService $service)
    {
        if (request()->isPost()) {
            $ids = input('post.ids/a', []);
            return json($service->saveSort($ids));
        }
    }
}
