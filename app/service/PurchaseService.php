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

use app\model\goods\GoodsCate;
use app\model\system\Purchase;
use think\captcha\facade\Captcha;
use think\db\exception\DbException;


class PurchaseService
{


    /**
     * @param array $param
     * @param int $userId
     * @return array
     */
    public function saveData(array $param, int $userId)
    {


        if (empty($param['tel'])) {
            return dataReturn(-1, "手机号不能为空");
        }

        if ($userId <= 0) {
            if (empty($param['captcha']) || !Captcha::check($param['captcha'])) {
                return dataReturn(-2, "验证码错误");
            }
        }


        $purchase = new Purchase();


        $temparray = [];
        $strarr = '|';
        foreach ($param['product'] as $k => $v) {
            if ($v['productname']) {
                $temparray[] = $v;
                $strarr .= $v['cid'] . '|';
            }

        }


        $ip = request()->ip();
        $param['uid'] = $userId;
        $param['ip'] = $ip;
        $param['product'] = json_encode($temparray);
        $param['cate_id'] = $strarr;
        $param['status'] = 0;

        if (isset($param['imgs'])) {
            $param['pics'] = json_encode($param['imgs']);
        }


        unset($param['imgs']);
        unset($param['file']);
        unset($param['captcha']);

        if (isset($param['id'])) {

            $res = $purchase->updateById($param, $param['id']);


        } else {
            $param['creat_time'] = time();
            $param['up_time'] = time();


            $res = $purchase->insert($param);

            // $goodsId = $res['data'];

        }

        return dataReturn(0);

    }

    /**
     * @param $param
     * @param $uid
     * @return array
     * @throws DbException
     */
    public function getList($param, $uid)
    {
        $limit = isset($param['limit']) ? $param['limit'] : 20;
        $cid = isset($param['cid']) ? $param['cid'] : 0;


        $purchase = new Purchase();

        if ($uid == 0) {
            $where = [];
        } else {
            $where[] = ['uid', '=', $uid];
        }
        if ($cid > 0) {
            $where[] = ['product', 'like', '%"cid":"' . $cid . '"%'];
        }

        //   $where[] = ['status', '=', 1];

        $orderBy = 'ctime desc ,id desc';
        $list = $purchase->where($where)->order($orderBy)->paginate([
            'list_rows' => $limit,
            'query' => [
                'id' => @$param['id']
            ],
        ]);


        foreach ($list as $k => $v) {

            $list[$k]['name'] = mb_substr($v['name'], 0, 1, 'UTF-8');
            $remaining_time = strtotime($v['ctime']) - time();
            $days = floor($remaining_time / (60 * 60 * 24)); // 天数
            $hours = floor(($remaining_time % (60 * 60 * 24)) / (60 * 60)); // 小时数
            $minutes = floor(($remaining_time % (60 * 60)) / 60); // 分钟数
            $seconds = $remaining_time % 60; // 秒数
            if ($minutes > 0) {
                $list[$k]['date'] = '<span> ' . $minutes . ' </span>分钟';
            }
            if ($hours > 0) {
                $list[$k]['date'] = '<span> ' . $hours . ' </span>小时';
            }
            if ($days > 0) {
                $list[$k]['date'] = '<span> ' . $days . ' </span>天';
            }

            $l = json_decode($v['product'], true);
            $nu = 0;
            foreach ($l as $ks => $vs) {

                $nu += $vs['buynum'];

            }
            $list[$k]['num'] = $nu;


        }


        $count = count($list);


        $goodsCate = new GoodsCate();
        $alllist = $goodsCate->getAllList([
            'status' => 1,
        ], 'id,name,pid,amount', 'amount desc')['data'];

        $cclist = $alllist->toArray();
        $clist = $this->buildCategoryTree($cclist, 0);

        return dataReturn(0, 'success', [

            'list' => $list,
            'clist' => $clist,

            'pages' => $list->render(),
            'count' => $count,

        ]);
    }

    /**
     * @param $categories //分类数组
     * @param $parentId //父id
     * @return array
     *
     */

    private function buildCategoryTree($categories, $parentId)
    {
        $branch = [];

        foreach ($categories as $category) {
            if ($category['pid'] == $parentId) {
                $children = $this->buildCategoryTree($categories, $category['id']);
                if ($children) {
                    $category['children'] = $children;
                }
                $branch[] = $category;
            }
        }

        return $branch;
    }

    /**
     * @param $param
     * @param $uid
     * @return array
     */
    public function getInfo($param, $uid)
    {

        $purchase = new Purchase();
        $where[] = ['id', '=', $param['id']];
        $where[] = ['uid', '=', $uid];

        $info = $purchase->findOne($where, '*');

        return $info['data'];


//        return dataReturn(0, 'success', [
//
//            'info' => $info,
//
//
//        ]);


    }

    public function purchaseDel($id,$uid)
    {
        $purchase = new Purchase();
        $res = $purchase->delByWhere(['id'=>$id,'uid'=>$uid]);
        $res['msg'] = '操作成功';
        return $res;

    }

    public function quotation($array, $type = 1)
    {
        if ($type == 1) {
            $userInfo = getUserInfo();
        } else {
            $userInfo = getUserInfoInPlugin();
        }


//        if (empty($userInfo)) {
//            return dataReturn(-11, '请先登陆');
//        }


        return $this->getInfoOne($array);


    }

    public function getInfoOne($param)
    {

        $purchase = new Purchase();
        $where[] = ['id', '=', $param['id']];
        $where[] = ['status', '<>',0];
        $info = $purchase->findOne($where, '*')['data'];



        if($info){


            $info['name'] = mb_substr($info['name'], 0, 1, 'UTF-8');
            $remaining_time = strtotime($info['ctime']) - time();
            $days = floor($remaining_time / (60 * 60 * 24)); // 天数
            $hours = floor(($remaining_time % (60 * 60 * 24)) / (60 * 60)); // 小时数
            $minutes = floor(($remaining_time % (60 * 60)) / 60); // 分钟数
            $seconds = $remaining_time % 60; // 秒数
            if ($minutes > 0) {
                $info['date'] = '<span> ' . $minutes . ' </span>分钟';
            }
            if ($hours > 0) {
                $info['date'] = '<span> ' . $hours . ' </span>小时';
            }
            if ($days > 0) {
                $info['date'] = '<span> ' . $days . ' </span> 天';
            }

            $l = json_decode($info['product'], true);
            $nu = 0;
            foreach ($l as $ks => $vs) {
                $nu += $vs['buynum'];

            }
            $info['num'] = $nu;

            $info['product'] = json_decode($info['product'], true);
            $goodsCateModel = new GoodsCate();

            $arry = [];
            foreach ($info['product'] as $k => $v) {
                $arry[$k] = $v;
                $name = $goodsCateModel->findOne(['id' => $v['cid']], 'name')['data']->toArray();
                $arry[$k]['cname'] = isset($name['name']) ? $name['name'] : '';

            }

            $ccid = explode('|', $info['cate_id']);;

            $info['product'] = $arry;


            $lists = [];

            foreach ($ccid as $k => $v) {
                if ($v) {

                    $where1[] = ["cate_id", "like", "%|$v|%"];
                    $lists[] = $purchase->getAllList($where1, '*', '', 3)['data']->toArray();


                }

            }

            $list = [];
            foreach ($lists as $k => $v) {
                foreach ($v as $ks => $vs) {
                    $list[$vs['id']] = $vs;

                }
            }


            $info['tel'] = substr($info['tel'], 0, 3) . '*****' . substr($info['tel'], -3);


            return dataReturn(0, 'success', [

                'info' => $info,
                'lists' => $list,


            ]);

        }
    }

    public function getCateList($param, $uid)
    {
        $limit = isset($param['limit']) ? $param['limit'] : 15;
        $cid = isset($param['cid']) ? $param['cid'] : 0;


        $purchase = new Purchase();


        if ($uid == 0) {
            $where = [];
        } else {
            $where[] = ['uid', '=', $uid];
        }
        if ($cid > 0) {
            $where[] = ['product', 'like', '%"cid":"' . $cid . '"%'];

        }

        $where[] = ['status', 'in', '1,2'];


        $orderBy = 'id desc';
        $list = $purchase->where($where)->order($orderBy)->paginate([
            'list_rows' => $limit,
            'query' => [
                'id' => @$param['id']
            ],
        ]);


        foreach ($list as $k => $v) {
            $list[$k]['name'] = mb_substr($v['name'], 0, 1, 'UTF-8');


            $remaining_time = strtotime($v['ctime']) - time();
            $days = floor($remaining_time / (60 * 60 * 24)); // 天数
            $hours = floor(($remaining_time % (60 * 60 * 24)) / (60 * 60)); // 小时数
            $minutes = floor(($remaining_time % (60 * 60)) / 60); // 分钟数
            $seconds = $remaining_time % 60; // 秒数
            if ($minutes > 0) {
                $list[$k]['date'] = '<span> ' . $minutes . ' </span>分钟';
            }
            if ($hours > 0) {
                $list[$k]['date'] = '<span> ' . $hours . ' </span>小时';
            }
            if ($days > 0) {
                $list[$k]['date'] = '<span> ' . $days . ' </span> 天';
            }


            $l = json_decode($v['product'], true);

            $nu = 0;
            foreach ($l as $ks => $vs) {

                $nu += $vs['buynum'];

            }
            if ($nu > 0) {
                $list[$k]['num'] = $nu;
            } else {
                $list[$k]['num'] = '--';
            }


        }
        $count = count($list);


        $goodsCate = new GoodsCate();

        $nsupply = [];
        $cinfo = [];


        $cinfo = $goodsCate->where([['id', '=', $cid]])->find();

        if ($cinfo) {
            $cinfo = $cinfo->toArray();
        } else {
            $cinfo['name'] = '全部';
        }

//        if ($cid > 0) {
//            $clist = $goodsCate->getAllList([
//                ['pid', '=', $cinfo['pid']]
//            ],'*','sort asc')['data'];
//        } else {
            $clist = $goodsCate->getAllList([
                ['pid', '=', 0]
            ],'*','sort asc')['data'];
    //    }


        return dataReturn(0, 'success', [
            'list' => $list,

            'cinfo' => $cinfo,

            'clist' => $clist,
            'pages' => $list->render(),
            'count' => $count,


        ]);
    }


    public function fastSave($data)
    {

        $ip = request()->ip();
        if ($data['category_id']) {
            $product[0]['cid'] = $data['parent_id'];
            $product[0]['buynum'] = 0;
            $product[1]['cid'] = $data['category_id'];
            $product[1]['buynum'] = 0;

        } else {
            $product[0]['cid'] = $data['parent_id'];
            $product[0]['buynum'] = 0;

        }


        $array = [
            'title' => $data['title'],
            'uid' =>  session('home_user_id')>0?session('home_user_id'):0,
            'product' => json_encode($product),
            'content' => $data['details'],
            'note' => $data['details'],
            'cate_id' => $data['parent_id'] . '|' . $data['category_id'],
            'tel' => $data['mobile'],
            'ip' => $ip,
            'creat_time' => time(),
            'up_time' => time(),
            'status' => 0,
            'ctime' => date('Y-m-d', strtotime('+1 month'))

        ];


        $purchase = new Purchase();
        $res = $purchase->insert($array);


        if ($res) {
            return dataReturn(1, '提交成功，等待管理员审核', []);
        } else {
            return dataReturn(-1, '提交失败', []);
        }


    }


}