<?php

namespace app\api\controller\user;

use app\api\controller\Base;
use app\service\MessageService;

class Message extends Base
{
    // 消息列表
    public function list()
    {
        $service = new MessageService();
        $res = $service->getUserMessages($this->user['id'], input('param.type', 'all'), input('param.keyword', ''));
        if (isset($res['code']) && $res['code'] == 1) {
            return json(dataReturn(0, 'success', $res['data']));
        }
        return json(dataReturn(-1, isset($res['msg']) ? $res['msg'] : '获取失败'));
    }

    // 消息详情
    public function detail()
    {
        $service = new MessageService();
        $message = $service->getMessageDetail((int)input('param.id'), $this->user['id']);
        if ($message) {
            return json(dataReturn(0, 'success', $message));
        }
        return json(dataReturn(-1, '消息不存在'));
    }

    // 搜索消息
    public function search()
    {
        $service = new MessageService();
        return json(dataReturn(0, 'success', $service->searchMessages($this->user['id'], input('param.keyword', ''))));
    }

    // 标记已读
    public function markRead()
    {
        $service = new MessageService();
        $res = $service->markAsRead((int)input('param.id'), $this->user['id']);
        return json(dataReturn(isset($res['code']) && $res['code'] == 1 ? 0 : -1, $res['msg'] ?? '操作失败'));
    }

    // 删除消息
    public function delete()
    {
        $service = new MessageService();
        $res = $service->deleteMessage((int)input('param.id'), $this->user['id']);
        return json(dataReturn(isset($res['code']) && $res['code'] == 1 ? 0 : -1, $res['msg'] ?? '删除失败'));
    }
}
