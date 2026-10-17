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

use app\model\system\Purchase;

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

class PurchaseService
{



    /**
     * @param array $param
     * @param int $userId
     * @return array
     */
    public function saveData(array $param )
    {


        $Purchase = new Purchase();

        $param['cid'] =  json_encode($param['cate_id']);
        if(count($param['cate_id']) >=2){
            $param['cate_id']    = $param['cate_id'][1];
        }else{
            $param['cate_id']    = $param['cate_id'][0];
        }



        $ip = request()->ip();


        $param['uid'] =0;
        $param['ip'] = $ip;





        if(isset($param['pics'])){
            $param['pics'] = json_encode($param['pics']);
        }



        unset($param['cardForm']);

        if (isset($param['id'])) {
            $res =  $Purchase->updateById($param, $param['id']);

        } else {

            $param['creat_time'] = time();
            $param['up_time'] = time();

            $res =  $Purchase->insert($param);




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
        $name = $param['keyword'] ?? $param['name'] ?? '';
        $Purchase = new Purchase();

        $where=[];
        // 状态 Tab：wait 待审 / open 开放 / closed 关闭 / done 成交 / recycle 回收站
        $tab = (string) ($param['tab'] ?? '');
        if (isset($param['status']) && $param['status'] !== '') {
            $where[] = ['status', '=', intval($param['status'])];
        } elseif ($tab === 'wait') {
            $where[] = ['status', 'in', [0, 3]];
        } elseif ($tab === 'open') {
            $where[] = ['status', '=', 1];
        } elseif ($tab === 'closed') {
            $where[] = ['status', '=', 4];
        } elseif ($tab === 'done') {
            $where[] = ['status', '=', 2];
        } elseif ($tab === 'recycle') {
            $where[] = ['status', '=', 9];
        }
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
        $list = $Purchase->where($where)->order($orderBy)->paginate([
            'list_rows' => $limit,
            'query' => [
                'id' => @$param['id']
            ],
        ]);

        $statusText = [0 => '待审核', 1 => '开放中', 2 => '已成交', 3 => '审核未通过', 4 => '已关闭', 9 => '回收站'];
        foreach ($list as $k => $v) {
            // 后台可见完整联系人（页面标注「仅管理员可见」）
            $list[$k]['creat_time'] = date('Y-m-d H:i:s', intval($v['creat_time']));
            $list[$k]['status_text'] = $statusText[intval($v['status'])] ?? '未知';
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
            'total' => $list->total(),
            'last_page' => $list->lastPage(),

        ]);
    }

    /**
     * @param $param
     * @param $uid
     * @return array
     */
    public function getInfo($param )
    {

        $Purchase = new Purchase();
        $info = $Purchase->findOne(   [ 'id'=>$param['id'] ]  , '*');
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

        $purchase = new Purchase();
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
    public function delPurchase( $id): array
    {

        $Purchase =  new Purchase();

        $res = $Purchase->delByIds($id);
        $res['msg'] = '操作成功';
        return $res;
    }

    public  function checkPurchase($id,$type){

        $Purchase =  new Purchase();
        $res = $Purchase->updateById(['ist'=>$type],$id);
        $res['msg'] = '操作成功';
        return $res;

    }


    public function pass(array $param): array
    {
        $supply =  new Purchase();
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
            } elseif ($param['status'] == 3) {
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
            } elseif ($param['status'] == 3) {
                $txt = '不通过';
                $notetxt = $param['note'] ?? '';
            }

            // Send messages to all users
            foreach ($infos as $info) {
                $uid = is_array($info) ? $info['uid'] : $info->uid;
                $temp::sendMessage($uid, $content, [
                    'audit_type' => '求购审核',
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

    /* =====================================================================
     * 二手市场：后台状态操作 / 详情 / 日志
     * ===================================================================*/

    /** 后台详情（含联系方式与操作日志） */
    public function getDetail(int $id): array
    {
        $row = Purchase::where('id', $id)->find();
        if (!$row) {
            return dataReturn(404, '需求不存在');
        }
        $info = $row->toArray();
        $info['contacts'] = \think\facade\Db::name('purchase_contact')
            ->where('request_id', $id)->order('type asc')->select()->toArray();
        $info['product_arr'] = json_decode($info['product'] ?? '[]', true) ?: [];
        $info['pics_arr'] = json_decode($info['pics'] ?? '[]', true) ?: [];
        $info['logs'] = \think\facade\Db::name('purchase_log')
            ->where('request_id', $id)->order('id desc')->limit(50)->select()->toArray();
        return dataReturn(0, 'success', $info);
    }

    public function close(int $id): array
    {
        return (new \app\service\PurchaseService())->close($id, $this->operatorId(), true);
    }

    public function reopen(int $id): array
    {
        return (new \app\service\PurchaseService())->reopen($id, $this->operatorId(), true);
    }

    public function recycle(int $id): array
    {
        return (new \app\service\PurchaseService())->recycle($id, $this->operatorId(), true);
    }

    public function restore(int $id): array
    {
        return (new \app\service\PurchaseService())->restore($id, $this->operatorId(), true);
    }

    public function forceDelete(int $id): array
    {
        return (new \app\service\PurchaseService())->forceDelete($id, $this->operatorId(), true);
    }

    /** 后台保存：走统一 save，管理员可代发任意用户 */
    public function saveAdmin(array $param): array
    {
        $uid = intval($param['uid'] ?? 0);
        if ($uid <= 0) {
            $uid = $this->operatorId();
        }
        return (new \app\service\PurchaseService())->save($param, $uid, true);
    }

    /** 卡片字段配置 */
    public function cardFields(array $param): array
    {
        $svc = new \app\service\PurchaseService();
        if (isset($param['fields'])) {
            $fields = $param['fields'];
            if (is_string($fields)) {
                $decoded = json_decode($fields, true);
                $fields = is_array($decoded) ? $decoded : [];
            }
            return $svc->saveCardFields(is_array($fields) ? $fields : []);
        }
        return dataReturn(0, 'success', ['fields' => $svc->cardFields()]);
    }

    private function operatorId(): int
    {
        $u = getJWT(getHeaderToken());
        return intval($u['id'] ?? 0);
    }
}