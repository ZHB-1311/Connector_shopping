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
namespace app\service;

use app\model\system\Article;
use app\model\system\ArticleCate;
use app\model\system\WebsiteAdv;
class ArticleService
{


   public function getList($param){

      $cid = $param['cid']??0;
      $word = isset($param['word'])?trim($param['word']):'';

      $alist =  new ArticleCate();
      // isc 为分类所属板块：1=行业资讯（默认）2=帮助中心/单页 3=供应求购 4=手机端
      $isc = intval($param['isc'] ?? 1);
      $awhere[] = ['isc','=',$isc];
      $clist =  $alist->where($awhere)->select();

      $idArray = array_column($clist->toArray(), 'id');
      $art = new Article();
       $where[] = ['seller_id','=',0];
       $where[] = ['status','=',0];
       $where[] = ['cate_id','in',$idArray];

      if( $cid > 0){
       $where[] = ['cate_id','=',$cid];
      }
      if($word){
           $where[] = ['title','like','%'.$word.'%'];
           $list = $art->where($where)->order('pos desc , id desc')->paginate(
               [
                   'list_rows'=>10,
                   'query'=>[
                       'cate_id'=>$cid
                   ]
               ]
           );
       }else{
           $list = $art->where($where)->order('pos desc , id desc')->paginate(
               [
                   'list_rows'=>10,
                   'query'=>[
                       'cate_id'=>$cid
                   ]
               ]
           );
       }

      $page = $list->render();

      //热门
     $hlist =   $art->where($where)->order('views desc')->limit(8)->select();
     //最新新闻
     $nlist =   $art->where($where)->order('id desc')->limit(8)->select();
       $websiteAdv = new WebsiteAdv();
       $gg = $websiteAdv->getAllList(['position' => 2], '*','id asc',12)['data']->toArray();
     return dataReturn(0, 'success',['clist'=>$clist,'list'=>$list,'page'=>$page,'hlist'=>$hlist,  'adv'=>$gg,'nlist'=>$nlist]);

   }


    /**
     * 获取文章详情
     * @param int $id
     * @return array
     */
    public function getArticleInfo(int $id) : array
    {
        $articleModel = new Article();
        $info = $articleModel->findOne(['id' => $id])['data'];
        if (empty($info)) {
            return dataReturn(-1, '资讯不存在或已下架');
        }
        $info['create_time'] = date('m-d H:i', strtotime($info['create_time']));

        $articleModel->where('id', $id)->inc('views',1)->update();
        //热门
        $where[] = ['cate_id','=',2];
        $where[] = ['seller_id','=',0];


        $hotnews = $articleModel->field('*')->where($where)->order('views desc')->limit(15)->select();
        //最新
        $newnews = $articleModel->field('*')->where($where)->order('id desc')->limit(15)->select();


        //上一条
        $where[] =['id','<',$id];
        $prev =  $articleModel->where($where)->max('id');
        if ($prev>0){
            $prev = $articleModel->findOne(['id'=>$prev],'id,title')['data']->toArray(); ;
          }else{
            $prev ='无';
        }


        unset($where[2]);

        $where[] =['id','>',$id];
        $next =  $articleModel->where($where)->min('id');

        if ($next>0){
            $next = $articleModel->findOne(['id'=>$next],'id,title')['data']->toArray(); ;
        }else{
            $next ='无';
        }

        $tag = json_decode((string)$info['tag'], true);
        $info['tag'] = is_array($tag) ? $tag : [];

        $cate = new ArticleCate();
        $cateinfo = $cate->where(['id'=>$info['cate_id']])->find();
        return dataReturn(0, 'success',[
            'info'=>$info,
            'hotnews'=>$hotnews,
            'newnews'=>$newnews,
            'prev'=>$prev,
            'next'=>$next,
            'cateinfo'=>$cateinfo
        ]);
    }


    public function getBottomHelp(){
        $articleModel = new Article();
        $cate = new ArticleCate();

        $awhere[] = ['isc','=',2];
        $awhere[] = ['id','<>',1];
        $awhere[] = ['status','=',1];
        $clist =  $cate->where($awhere)->select();
        $array =[];
        foreach ($clist as $k=>$v){
            $array[$k]['name'] = $v['name'];
            $array[$k]['id'] = $v['id'];
            $array[$k]['list'] = $articleModel->where(['cate_id'=>$v['id'],])->select();

        }
        return $array;

    }
}