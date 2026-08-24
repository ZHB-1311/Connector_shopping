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

use app\model\goods\Goods;
use app\model\seller\Seller;
use app\model\seller\SellerCate;
use app\model\seller\SellerType;
use app\model\seller\SellerWithdrawLog;
use app\model\system\SellerNode;
use app\model\system\SellerUser;
use app\model\seller\SellerReg;

class SellerService
{
    public $sellerModel;

    public function __construct()
    {
        $this->sellerModel = new Seller();
    }

   /**
 * 商户列表
 * @param array $param
 * @return array
 */
public function getSellerList(array $param): array
{
    $type = $param['type']??0;
    $where = [];
    
    // 新增：按首字母筛选
    if (!empty($param['code_letter'])) {
        $where[] = ['code', 'like', $param['code_letter'] . '%'];
    }
    
    if (!empty($param['status'])) {
        if($param['status'] == 3){
            $where[] = ['is_xn', '=', 1];
        } elseif($param['status'] == 1){
            $where[] = ['is_xn', '=', 0];
        }else{
            $where[] = ['status', '=', $param['status']];
        }
    }
          if (!empty($param['isT'])) {
            $where[] = ['isT', '=', $param['isT']];
        }


        if (is_numeric($param['is_con'])) {
            $where[] = ['is_con', '=', intval($param['is_con'])];
        }



        if (!empty($param['is_xn'])) {
            $where[] = ['is_xn', '=', $param['is_xn']];
        }

        if (isset($param['open']) && $param['open'] !='') {
            $where[] = ['open', '=', $param['open']];
        }

        if (!empty($param['cate_id'])) {
            $where[] = ['cate_id', '=', $param['cate_id']];
        }

        if (!empty($param['type_id'])) {
            $where[] = ['type_id', '=', $param['type_id']];
        }

        if (!empty($param['apply_type'])) {
            $where[] = ['apply_type', '=', $param['apply_type']];
        }

        if (!empty($param['name'])) {
            $where[] = ['name', 'like', '%' . $param['name'] . '%'];
        }

    // 其他代码保持不变...
    
    $desc = $param['sort_order']??'desc';

    if($type == 1){
        $list = $this->sellerModel
            ->with(['cate', 'type', 'account'])
            ->where($where)
            ->orderRaw('SUBSTRING(code, 1, 1) ' . $desc)
            ->order('id ' . $desc)
            ->paginate($param['limit']);
    } else if($type == 2){
        $list = $this->sellerModel
            ->with(['cate', 'type', 'account'])
            ->where($where)
            ->order('update_time '.$desc)
            ->paginate($param['limit']);
    } else {
        // 如果是字母筛选（type=3），按 code 排序
        if($type == 3 || !empty($param['code_letter'])){
            $list = $this->sellerModel
                ->with(['cate', 'type', 'account'])
                ->where($where)
                ->order('code asc')
                ->paginate($param['limit']);
        } else {
            $list = $this->sellerModel
                ->with(['cate', 'type', 'account'])
                ->where($where)
                ->order('id desc')
                ->paginate($param['limit']);
        }
    }

    // 统计数量时也需要考虑字母筛选
    $totalQuery = $this->sellerModel;
    $comQuery = $this->sellerModel->where('is_xn', 0);
    $comQuery1 = $this->sellerModel->where('is_xn', 1);
    
    // 如果有字母筛选条件，应用到统计查询
    if (!empty($param['code_letter'])) {
        $totalQuery = $totalQuery->where('code', 'like', $param['code_letter'] . '%');
        $comQuery = $comQuery->where('code', 'like', $param['code_letter'] . '%');
        $comQuery1 = $comQuery1->where('code', 'like', $param['code_letter'] . '%');
    }
    
    $total = $totalQuery->count('id');
    $comNum = $comQuery->count('id');
    $comNum1 = $comQuery1->count('id');
    
    $codelist = $this->getMaxCodeByFirstChar();

    return dataReturn(0, 'success', [
        'list' => $list,
        'cate' => (new SellerCate())->getAllList([], 'id,name')['data'],
        'type' => (new SellerType())->getAllList([], 'id,name')['data'],
        'codelist' => $codelist,
        'sellerNum' => [
            'total' => $total,
            'com' => $comNum,
            'com1' => $comNum1,
            'close' => $total - $comNum
        ]
    ]);
}
    
 
/**
 * 获取每个首字母最后一条完整的code
 */
public function getMaxCodeByFirstChar()
{
    // 获取所有code
    $list = $this->sellerModel
        ->where('code', '<>', '')
        ->column('code');
    
    $result = [];
    foreach ($list as $code) {
        // 提取首字母（转为大写）
        $firstChar = strtoupper(substr($code, 0, 1));
        
        // 提取最后的数字
        preg_match('/\d+$/', $code, $matches);
        $number = $matches ? (int)$matches[0] : 0;
        
        // 保存每个首字母的最大数字对应的完整code
        if (!isset($result[$firstChar]) || $number > $result[$firstChar]['number']) {
            $result[$firstChar] = [
                'code' => $code,
                'number' => $number
            ];
        }
    }
    
    // 按字母排序key
    ksort($result);
 
    
    return $result;
}

    /**
     * 创建商户
     * @param array $param
     * @return array
     */
    public function addSeller(array $param): array
    {
        $has = $this->sellerModel->findOne(['name' => $param['name']])['data'];
        if (!empty($has)) {
            return dataReturn(-3, '该商户已经存在');
        }

        $param['create_time'] = now();
        return $this->sellerModel->insertOne($param);
    }

    /**
     * 编辑商户
     * @param array $param
     * @return array
     */
    public function editSeller(array $param): array
    {
        if (!empty($param['password'])) {
            $account['salt'] = uniqid();
            $account['password'] = makePassword($param['password'], $account['salt']);
            $account['update_time'] = now();

            (new SellerUser())->where('seller_id', $param['id'])->where('is_super', 1)->update($account);
        }
        if(!empty($param['account_name'])){



            $where[] = ['account', '=', $param['account_name']];
            $where[] = ['id', '=', $param['id']];
            $has = (new SellerUser())->checkUnique($where)['data'];

            if ($has) {

                $un['account']=$param['account_name'];
                (new SellerUser())->where('seller_id', $param['id'])->where('is_super', 1)->update($un);
            }else{
                $un['account']=$param['account_name'];
                (new SellerUser())->where('seller_id', $param['id'])->where('is_super', 1)->update($un);

            }




        }



        unset($param['password'],$param['account_name'] );

        $param['update_time'] = now();

        // 禁用商户下架所有的商品
        if ($param['status'] == 2) {
            (new Goods())->where('seller_id', $param['id'])->update([
                'is_show' => 2
            ]);
        }


        return $this->sellerModel->updateById($param, $param['id']);
    }

    /**
     * 获取商户详情
     * @param array $param
     * @return array
     */
    public function getSellerDetail(array $param): array
    {
        $baseInfo = $this->sellerModel->with(['cate', 'type'])->where(['id' => $param['id']])->find();

        $log = (new SellerWithdrawLog())->where('seller_id', $param['id'])->paginate($param['limit']);
        return dataReturn(0, 'success', compact('baseInfo', 'log'));
    }

    /**
     * 获取所有的商户
     * @return array
     */
    public function getAllSeller(): array
    {
        return $this->sellerModel->getAllList(['is_xn'=>0], 'id,name,code','code asc');
    }

    /**
     * 商户登录
     * @param array $param
     * @return array
     */
    public function sellerLogin(array $param): array
    {
        $userModel = new SellerUser();
        $userInfo = $userModel->findOne([
            'seller_id' => $param['seller_id'],
            'is_super' => 1
        ])['data'];

        $sellerInfo = (new Seller())->findOne(['id' => $param['seller_id']])['data'];

        $sellerNodeModel = new SellerNode();
        $field = 'id,pid,name,auth,path,icon,component,hidden,is_menu';

        $authMenu = $sellerNodeModel->field($field)
            ->where('status', 1)->where('is_menu', 2)->order('sort desc')->select()->toArray();

        foreach ($authMenu as $key => $vo) {
            $authMenu[$key]['meta'] = [
                'icon' => $vo['icon'],
                'title' => $vo['name'],
                'type' => 'menu',
                'hidden' => $vo['hidden'] == 1
            ];
            // 确保名称唯一
            $authMenu[$key]['name'] = $vo['name'] . $vo['path'];

            if ($vo['pid'] == 0) {
                unset($authMenu[$key]['component']);
            }
        }

        // 权限菜单
        $authMenu = makeTree($authMenu);

        $token = setJWT([
            'id' => $userInfo['id'],
            'seller_id' => $userInfo['seller_id'],
            'role_id' => $userInfo['role_id'],
            'nickname' => $userInfo['account'],
            'avatar' => request()->domain() . '/statics/admin/default/image/avatar.png',
            'code' => $userInfo['code'],
            'seller_name' => $sellerInfo['name'],
            'isSuper' => 1
        ], config('shop.jwt_mer_key'));

        return dataReturn(0, '登录成功', [
            'userInfo' => [
                'id' => $userInfo['id'],
                'seller_id' => $userInfo['seller_id'],
                'role_id' => $userInfo['role_id'],
                'userName' => $userInfo['account'],
                'avatar' => request()->domain() . '/statics/admin/default/image/avatar.png',
                'seller_name' => $sellerInfo['name'],
                'code' => $userInfo['code']
            ],
            'token' => $token,
            'menu' => $authMenu
        ]);
    }
    public function addQSeller(array $param): array
    {
        // 检查商户是否已存在
        $has = $this->sellerModel->findOne(['name' => $param['name']])['data'];
        if (!empty($has)) {
            return dataReturn(-3, '该商户已经存在');
        }
        $account=  $param['account'];
        $password=  $param['password'];

        unset($param['account']);
        unset($param['password']);
        unset($param['uid']);
        $param['create_time'] = now();
        $param['type_id']=1;
        $param['open']=1;
        // 插入商户信息
        $seller_id = $this->sellerModel->insertOne($param);

        if (!$seller_id['data']) {
            return dataReturn(-1, '商户创建失败');
        }

        // 创建商户管理员用户
        $sellerUserModel = new SellerUser();
        $salt = uniqid();
        $userResult = $sellerUserModel->insert([
            'code' => uniqid(),
            'seller_id' => $seller_id['data'],
            'role_id' => 1,
            'nickname' => $param['name'],
            'account' => $account,
            'password' => makePassword($password, $salt),
            'salt' => $salt,
            'status' => 1,
            'is_super' => 1,
            'create_time' => now()
        ]);

        if (!$userResult) {
            // 可以考虑回滚商户创建，或者返回错误信息
            return dataReturn(-2, '商户用户创建失败');
        }

        return dataReturn(0, '商户创建成功', ['seller_id' => $seller_id]);
    }
    public function sellerPageRegList($param){
        $name = $param['name']??'';
        $tel = $param['tel']??'';
        $reg = new SellerReg();
        $where[]=['id','>',0] ;
        if($name){
            $where[] = ['name', 'like', '%' . $name . '%'];
        }
        if($tel){
            $where[] = ['tel', '=',$tel];
        }
        $list = $reg->where($where)->order('id desc')->paginate(20);
        return dataReturn(0, 'success',  $list  );
    }

    public function sortUpdate($array){
        $goods = new SellerReg();

        $goods->updateById(['is_read'=>1],$array['id']);

        return jsonReturn(0 ,'排序成功');
    }


    /**
     * 删除商品
     * @param string $id
     * @return array
     */
    public function delpage( $id): array
    {

        $supply =  new SellerReg();;

        $res = $supply->delByIds($id);
        $res['msg'] = '操作成功';
        return $res;
    }

}