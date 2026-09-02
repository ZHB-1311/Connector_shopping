<?php

namespace app\api\controller\content;

use app\BaseController;
use app\service\JournalService;

class Journal extends BaseController
{
    // 期刊列表（分类）
    public function cate()
    {
        $this->crossDomain();
        $service = new JournalService();
        return json($service->getJournalList(30, (int)input('param.cid', 0)));
    }

    // 期刊首页
    public function index()
    {
        $this->crossDomain();
        $service = new JournalService();
        return json($service->getJournalIndexList(30, (int)input('param.cid', 0)));
    }

    // 期刊详情
    public function info()
    {
        $this->crossDomain();
        $service = new JournalService();
        return json($service->getInfo((int)input('param.id'), input('param.ord', 'new')));
    }

    // 全部海报
    public function all()
    {
        $this->crossDomain();
        $service = new JournalService();
        return json($service->getAllInfo(input('param.ord', 'new')));
    }
}
