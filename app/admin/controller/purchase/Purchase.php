<?php
namespace app\admin\controller\purchase;

use app\admin\service\PurchaseService;

class Purchase{


 public function index(PurchaseService $Purchase){
        $param = input('param.');
        $res = $Purchase->getList($param,session('home_user_id'));


         return jsonReturn(0, 'success', [
             'list'=>$res['data']['list'],
             'cate'=>$res['data']['cate']
         ]);


    }
    /**
     * 供应
     * @param UserService $service
     * @return string
     */
    public function add(PurchaseService $Purchase){

        if (request()->isPost()) {

            return json($Purchase->saveData(input('post.') ));
        }

        return jsonReturn(0, 'success', []);

    }

    public function pass(PurchaseService $Purchase)
    {
        return json($Purchase->pass(input('post.')));
    }

    public function edit(PurchaseService $Purchase){


        if (request()->isPost()) {

            return json($Purchase->saveData(input('post.') ));
        }

        return json($Purchase->getInfo(input('param.')));

    }



    public function save(PurchaseService $Purchase){

        if (request()->isPost()) {

            $res = $Purchase->saveData(input('post.'), session('home_user_id'));
            if ($res['code'] != 0) {
                return json($res);
            }

            return jsonReturn(0, "添加成功");

        }
    }

    /**
     * 删除商品
     */
    public function del(PurchaseService $Purchase)
    {
        return json($Purchase-> delPurchase(input('post.id')));
    }


    public function check(PurchaseService $Purchase)
    {
        $type= input('param.type');
        $id= input('param.id');
        return json($Purchase->checkPurchase($id,$type));
    }




}

