<?php

namespace app\api\controller\content;

use app\BaseController;
use app\service\ArticleService;

class Article extends BaseController
{
    // 文章列表
    public function index()
    {
        $this->crossDomain();
        $param = input('param.');
        $service = new ArticleService();
        return json($service->getList($param));
    }

    // 文章详情
    public function detail()
    {
        $this->crossDomain();
        $service = new ArticleService();
        return json($service->getArticleInfo(input('param.id')));
    }
}
