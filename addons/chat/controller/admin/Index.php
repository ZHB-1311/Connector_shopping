<?php
// +----------------------------------------------------------------------
// | 客服工作台（后台）
// +----------------------------------------------------------------------
namespace addons\chat\controller\admin;

use addons\chat\model\ChatCustomer;
use addons\chat\service\CustomerService;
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

    /**
     * 访客会话记录
     */
    public function log()
    {
        $customerService = new CustomerService();
        return json($customerService->getChatLog(input('param.')));
    }

    /**
     * 访客详情
     */
    public function detail()
    {
        $id = intval(input('param.id', 0));
        $info = (new ChatCustomer())->where('id', $id)->find();
        return json(dataReturn(0, 'success', $info));
    }

    /**
     * 删除访客
     */
    public function del()
    {
        $id = input('param.id');
        if (is_array($id)) {
            (new ChatCustomer())->destroy($id);
        } else {
            (new ChatCustomer())->destroy(intval($id));
        }
        return json(dataReturn(0, '删除成功'));
    }
}
