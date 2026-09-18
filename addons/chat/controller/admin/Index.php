<?php
// +----------------------------------------------------------------------
// | 客服工作台（后台）
// +----------------------------------------------------------------------
namespace addons\chat\controller\admin;

use addons\chat\model\ChatCustomer;
use addons\chat\model\ChatLog;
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
     * 客服回复访客（落库到后台所在库，保证会话记录可见）
     */
    public function send()
    {
        $customerId = trim((string) input('post.to_id', ''));
        $content = trim((string) input('post.content', ''));
        if ($customerId === '' || $content === '') {
            return json(dataReturn(-1, '参数不完整'));
        }

        $data = [
            'seller_id' => 1,
            'from_id' => trim((string) input('post.from_id', 'system_kefu')),
            'from_name' => trim((string) input('post.from_name', '')) ?: '客服',
            'from_avatar' => trim((string) input('post.from_avatar', '')),
            'to_id' => $customerId,
            'to_name' => trim((string) input('post.to_name', '')),
            'content' => $content,
            'msg_type' => trim((string) input('post.msg_type', 'text')) ?: 'text',
            'create_time' => date('Y-m-d H:i:s'),
        ];
        (new ChatLog())->insert($data);
        $data['time'] = date('Y-m-d H:i');

        return json(dataReturn(0, '发送成功', $data));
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
