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
namespace app\admin\service;

use app\model\system\Supply;

use app\model\seller\Seller;
use app\model\user\User;

use app\model\goods\GoodsCate;
use think\db\exception\DataNotFoundException;
use think\db\exception\DbException;
use think\db\exception\ModelNotFoundException;
use think\facade\Log;
use think\captcha\facade\Captcha;
use think\facade\Config;
use think\facade\Db;
use app\service\TempService;

class SupplyService
{



    /**
     * @param array $param
     * @param int $userId
     * @return array
     */
    public function saveData(array $param )
    {


        $supply = new Supply();

        $param['cid'] =  json_encode($param['cate_id']);
        if(count($param['cate_id']) >=2){
            $param['cate_id']    = $param['cate_id'][0];
        }else{
            $param['cate_id']    = $param['cate_id'][0];
        }



        $ip = request()->ip();


        $param['uid'] =$param['uid']??0;
        $param['ip'] = $ip;





        if(isset($param['pics'])){
            $param['pics'] = json_encode($param['pics']);
        }



         unset($param['cardForm']);

        if (isset($param['id'])) {
            $res =  $supply->updateById($param, $param['id']);

        } else {

            $param['creat_time'] = time();
            $param['up_time'] = time();
            
            $res =  $supply->insert($param);




            // $goodsId = $res['data'];

        }

        return dataReturn(0,'添加成功');

    }

    /**
     * @param $param
     * @param $uid
     * @return array
     * @throws DbException
     */
    public function getList($param, $uid)
    {
        $cate = new GoodsCate();
        $limit = isset($param['limit']) ? $param['limit'] :20;
        $type = $param['type'] ?? null;
        $cateId = $param['cate_id'] ?? '';
        $name = $param['name'] ?? '';
        $supply = new Supply();

        $where=[];
        if (!empty($name)) {
            $where[] = ['title', 'like', '%' . $name . '%'];
        }
        if(isset($param['cid'])>0){
            $where[] = [ 'cate_id' , '=' , $param['cid'] ];
        }
        if ($type !== null && $type !== '') {
            $where[] = ['type', '=', $type];
        }


        if (!empty($cateId)) {
            $where[] = ['cate_id' , '=' , $cateId[0]];
        }
        if (!empty($param['seller_id'])) {
            $where[] = ['seller_id', '=', $param['seller_id']];
        }

        $orderBy = 'id desc';
        $list = $supply->where($where)->order($orderBy)->paginate([
            'list_rows' => $limit,
            'query' => [
                'id' => @$param['id']
            ],
        ]);

         $user = new User();
         $seller = new  Seller();
        foreach ($list as $k => $v) {
            $list[$k]['name'] = mb_substr($v['name'], 0, 1, 'UTF-8');
            $name = $cate->where([ [  'id','=', $v['cate_id'] ] ])->column('name');
            $list[$k]['cate'] =@$name[0];
           if($v['uid'] > 0){
            $uname  =  $user->where([  ['id','=',$v['uid']]   ])->column('nickname');
            $list[$k]['sname'] = @$uname[0];
           }else{
               $uname  =  $seller->where([  ['id','=',$v['seller_id']]   ])->column('name');
               $list[$k]['sname'] =@$uname[0];
           }

    $list[$k]['creat_time'] = date('Y-m-d H:i:s',$v['creat_time']);

        }

        $count = count($list);
        $goodsCate = new GoodsCate();
        $clist = $goodsCate->getAllList([
            ['pid','=',0]
        ]);

        $goodsCateModel = new goodsCate();
        $cate1 = $goodsCateModel->getAllList([
            'status' => 1
        ], 'id,pid,name', 'id asc')['data']->toArray();

        return dataReturn(0, 'success', [

            'list' => $list,
            'clist'=>$clist['data'],
            'cate' => makeTree($cate1),
            'pages' => $list->render(),
            'count' => $count,

        ]);
    }

    /**
     * @param $param
     * @param $uid
     * @return array
     */
    public function getInfo($param )
    {

        $supply = new Supply();
        $info = $supply->findOne(   [ 'id'=>$param['id'] ]  , '*');
        $info['data']['cate_id'] = $info['data']['cid'];



        $goodsCateModel = new GoodsCate();
        $cate = $goodsCateModel->getAllList([
            'status' => 1
        ], 'id,pid,name', 'id asc')['data']->toArray();


        return dataReturn(0, 'success', [
            'info'=>$info['data'],
            'cate' => makeTree($cate),
            ]
            );




    }

    public function getInfoOne($param)
    {

        $purchase = new Supply();
        $goodsCateModel = new GoodsCate();
        $where[] = ['id', '=', $param['id']];

        $info = $purchase->findOne($where, '*')['data'];


        $info['name'] = mb_substr($info['name'], 0, 1, 'UTF-8');
        $remaining_time = strtotime($info['ctime']) - time();
        $days = floor($remaining_time / (60 * 60 * 24)); // 天数
        $hours = floor(($remaining_time % (60 * 60 * 24)) / (60 * 60)); // 小时数
        $minutes = floor(($remaining_time % (60 * 60)) / 60); // 分钟数
        $seconds = $remaining_time % 60; // 秒数
        if ($minutes > 0) {
            $info['date'] = '<span>' . $minutes . '</span>分钟';
        }
        if ($hours > 0) {
            $info['date'] = '<span>' . $hours . '</span>小时';
        }
        if ($days > 0) {
            $info['date'] = '<span>' . $days . '</span>天';
        }

        $info['pics'] = json_decode($info['pics'],true);



        $info['pic'] = $info['pics'][0];

        $goodsCateModel = new GoodsCate();


        $name = $goodsCateModel->findOne(['id' => $info['cate_id']], 'name')['data']->toArray();




        $info['tel'] = substr($info['tel'], 0, 3) . '*****' . substr($info['tel'], -3);

        $infoname = $goodsCateModel->where(['id'=>$info['cate_id']])->column('name');
        $info['catename'] = $infoname[0];

        return dataReturn(0, 'success', [

            'info' => $info,



        ]);


    }


    /**
     * 删除商品
     * @param string $id
     * @return array
     */
    public function delSupply( $id): array
    {

        $supply =  new Supply();

        $res = $supply->delByIds( $id);
      $res['msg'] = '操作成功';
        return $res;
    }

    public  function checkSupply($id,$type){

        $supply =  new Supply();
        $res = $supply->updateById(['ist'=>$type],$id);
        $res['msg'] = '操作成功';
        return $res;

    }


    public function pass(array $param): array
    {
        $supply = new Supply();
        Db::startTrans();
        try {
            // Convert single ID to array for uniform processing
            $ids = is_array($param['id']) ? $param['id'] : [$param['id']];
            $ids = array_unique(array_filter($ids)); // Remove duplicates and empty values

            if (empty($ids)) {
                throw new \Exception('请提供有效的ID');
            }

            // Get all records at once
            $infos = $supply->where('id', 'in', $ids)->select();

            if (empty($infos)) {
                throw new \Exception('申请信息有误');
            }

            // Handle both array and object cases when extracting IDs
            $foundIds = [];
            foreach ($infos as $info) {
                if (is_array($info)) {
                    $foundIds[] = $info['id'];
                } elseif (is_object($info) && isset($info->id)) {
                    $foundIds[] = $info->id;
                }
            }

            // Check if we found all requested IDs
            $missingIds = array_diff($ids, $foundIds);
            if (!empty($missingIds)) {
                throw new \Exception('以下ID的申请信息不存在: ' . implode(', ', $missingIds));
            }

            if ($param['status'] == 3 && empty($param['note1'])) {
                throw new \Exception('审核备注中请填写拒绝理由');
            }

            $updateData = [];
            if ($param['status'] == 1) {
                $updateData = [
                    'status' => 1,
                    'note1' => '',

                ];
            } elseif ($param['status'] == 2) {
                $updateData = [
                    'status' => $param['status'],
                    'note1' => $param['note1'],

                ];
            }

            // Batch update all records
            if (!empty($updateData)) {
                $supply->where('id', 'in', $ids)->update($updateData);
            }

            // Prepare message variables
            $temp = new TempService();
            $html = $temp->getHtml(2);
            $content = $html['content'];
            $title = $html['title'];

            if ($param['status'] == 1) {
                $txt = '通过';
                $notetxt = '审核通过';
            } elseif ($param['status'] == 2) {
                $txt = '不通过';
                $notetxt = $param['note'] ?? '';
            }

            // Send messages to all users
            foreach ($infos as $info) {
                $uid = is_array($info) ? $info['uid'] : $info->uid;
                $temp::sendMessage($uid, $content, [
                    'audit_type' => '供应审核',
                    'audit_result' => $txt,
                    'audit_remark' => $notetxt,
                    'audit_time' => date('Y-m-d H:i:s'),
                    'site_name' => getConfByType('base')['website_title'],
                ], $title);
            }

            Db::commit();
        } catch (\Exception $e) {
            Db::rollback();
            return dataReturn(-10, $e->getMessage());
        }

        return dataReturn(0, '操作成功');
    }






}