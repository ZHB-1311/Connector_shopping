<?php
// +----------------------------------------------------------------------
// | 客服工作台（后台）
// +----------------------------------------------------------------------
namespace addons\chat\controller\admin;

use addons\chat\model\ChatCustomer;
use app\PluginBaseController;

class Index extends PluginBaseController
{
    /**
     * 访客列表
     */
    public function index()
    {
        $limit = intval(input('param.limit', 20));
        $keyword = trim((string) input('param.keyword', ''));

        $where = [];
        if ($keyword !== '') {
            $where[] = ['customer_name|customer_id', 'like', '%' . $keyword . '%'];
        }

        $list = (new ChatCustomer())->where($where)->order('id desc')->paginate($limit);

        return json(dataReturn(0, 'success', [
            'list' => $list->items(),
            'total' => $list->total()
        ]));
    }
}
