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


use app\admin\service\JournalService;
use think\facade\View;
use app\model\goods\JournalCate;
use app\model\goods\Journal as JournalModel;

class Journal extends Base


{
    /**
     * 获取列表
     */
    public function index(JournalService $journalService)
    {

        $list = $journalService->getJournalList(input('get.'));

        return jsonReturn(0, 'success',  $list['data']  );
    }

    public function add(JournalService $journalService){
        if (request()->isPost()) {

            return json($journalService->addJournal(input('post.'), 'add'));
        }

        return jsonReturn(0, 'success', $journalService->getJournal());

    }

    /**
     * 编辑
     */
    public function edit(JournalService $journalService)
    {
        if (request()->isPost()) {

            return json($journalService->editJournal(input('post.'), 'edit'));
        }

        return json($journalService->getEditJournal(input('param.id')));
    }

    public function cate(JournalService $journalService){

        return json($journalService->cate(input('get.')));
    }

    /**
     * 删除
     */
    public function del(JournalService $journalService)
    {
        return json($journalService->delJournal(input('param.id')));
    }

    public function reach(JournalService $journalService){

        return json($journalService->reachPic(input('post.')));
    }




    public function move(JournalService $journalService){

        return json($journalService->move(input('post.')));
    }

    public function copy(JournalService $journalService){

        return json($journalService->copy(input('post.')));
    }

    public function cates(JournalService $journalService){
        $JournalCate = new JournalCate();
        $jou = new JournalModel();

        $list =$JournalCate->getAllList([], "*", "sort asc , id asc")['data'];

        foreach($list  as $k=>$v){

            $list[$k]['count'] =$jou->where([['cate_id', 'regexp', '[[:<:]]'.$v['id'].'[[:>:]]'],['sid','=',0]])->count();




        }
        return jsonReturn(0, 'success', makeTree($list->toArray()));
    }
    public function cateadd(JournalService $journalService){
        if (request()->isPost()) {

            return json($journalService->cateadd(input('post.'), 'add'));
        }

        return jsonReturn(0, 'success', []);

    }
    public function catedel(JournalService $journalService)
    {
        return json($journalService->catedel(input('param.id')));
    }

    /**
     * 编辑
     */
    public function cateedit(JournalService $journalService)
    {
        if (request()->isPost()) {

            return json($journalService->cateedit(input('post.'), 'edit'));
        }

        return json($journalService->getCateEdit(input('param.id')));
    }

    public function cateSortUpdate(JournalService $journalService){
        $journalService->sortUpdate(input('post.')) ;
        return jsonReturn(0, 'success', []);
    }





}
