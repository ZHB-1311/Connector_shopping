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

namespace app\admin\controller;

use app\admin\service\ArticleService;
use app\model\system\Article as ArticleModel;

class Article extends Base
{
    /**
     * 获取列表
     */
    public function index(ArticleService $articleService)
    {
        return json($articleService->getList(input('param.')));
    }

    /**
     * 添加
     */
    public function add(ArticleService $articleService, \app\model\system\ArticleCate $articleCateModel)
    {
        if (request()->isPost()) {

            return json($articleService->addArticle(input('post.')));
        }

        return json($articleCateModel->getAllList([
            'status' => 1
        ], 'id,name'));
    }

    /**
     * 编辑
     */
    public function edit(ArticleService $articleService, \app\model\system\ArticleCate $articleCateModel, ArticleModel $articleModel)
    {
        if (request()->isPost()) {

            return json($articleService->editArticle(input('post.')));
        }

        $id = input('param.id');
        return jsonReturn(0, 'SUCCESS', [
            'info' => $articleModel->findOne([
                'id' => $id
            ])['data'],
            'cate' => $articleCateModel->getAllList([
                'status' => 1
            ], 'id,name')['data']
        ]);
    }

    /**
     * 删除
     */
    public function del(ArticleModel $articleModel)
    {
        return json($articleModel->delById(input('param.id')));
    }


    public function getCate(ArticleService $articleService){
        return json($articleService->getCate());
    }

    /**
     * 拖拽保存排序：接收本页文章 id 顺序，后端重排整个分类的 sort（事务）
     */
    public function saveSort(ArticleService $articleService)
    {
        $param = input('post.');
        return json($articleService->saveSort(
            $param['ids'] ?? [],
            (int)($param['cate_id'] ?? 0),
            (int)($param['page'] ?? 1),
            (int)($param['limit'] ?? 20)
        ));
    }

    /**
     * 置顶 / 取消置顶：只改 pos，保持前台「pos==1 显示置顶徽标」语义
     */
    public function top(ArticleService $articleService)
    {
        return json($articleService->setTop((int)input('post.id'), (int)input('post.pos')));
    }
}

