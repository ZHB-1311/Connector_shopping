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
namespace app\merchant\service;

use app\merchant\validate\LoginValidate;
use app\model\seller\Seller;
use app\model\system\SellerNode;
use app\model\system\SellerRole;
use app\model\system\SellerUser;
use think\exception\ValidateException;
use utils\Captcha;
use utils\SparkTools;

class LoginService
{
    /**
     * 执行登录
     * @param array $param
     * @return array
     */
    public function doLogin(array $param): array
    {
        try {
            validate(LoginValidate::class)->scene('password')->check($param);
        } catch (ValidateException $e) {
            return dataReturn(-3, $e->getError());
        }

        // 校验验证码
        $captcha = new Captcha();
        if (!$captcha->check($param['captcha'], $param['key'])) {
            return dataReturn(-5, '验证码错误');
        }


        $userModel = new SellerUser();

        $userInfo = $userModel->findOne([
            'account' => $param['username']
        ])['data'];

        if(!$userInfo){
            $user = new Seller();
            $uInfo = $user->findOne([
                'phone' => $param['username']
            ])['data'];

            if (empty($uInfo)) {
                return dataReturn(-2, '手机号码不存在');
            }
            if($uInfo){
                $userInfo =   $userModel->findOne([
                    'seller_id' => $uInfo['id'],
                ])['data'] ;
            }

        }

        if (empty($userInfo)) {
            return dataReturn(-2, '账号密码错误');
        }

        if ($userInfo['password'] != makePassword($param['password'], $userInfo['salt'])) {
            return dataReturn(-3, '账号密码错误');
        }

        if ($userInfo['status'] == 2) {
            return dataReturn(-4, '该账号已被禁用');
        }

        // 检测商户状态
        $sellerInfo = (new Seller())->findOne(['id' => $userInfo['seller_id']])['data'];
        if (empty($sellerInfo) || $sellerInfo['status'] == 2) {
            return dataReturn(-8, '该商户已被禁用');
        }

        $authNode = [];
        $authMenu = [];
        $sellerNodeModel = new SellerNode();
        $field = 'id,pid,name,auth,path,icon,component,hidden,is_menu';

        // 角色信息

        if ($userInfo['is_super'] == 2) {
            $isSuper = 2;
            $roleModel = new SellerRole();
            $roleInfo = $roleModel->findOne([
                'id' => $userInfo['role_id']
            ])['data'];

            if ($roleInfo['status'] == 2) {
                return dataReturn(-5, '您的账号角色被禁用');
            }

            $nodeList = $sellerNodeModel->field($field)->where('status', 1)
                ->whereIn('id', explode(',', $roleInfo['role_node']))->order('sort desc')->select();
            if (!empty($nodeList)) {
                $nodeList = $nodeList->toArray();
            }

            foreach ($nodeList as $vo) {
                $authNode[$vo['auth']] = 1;

                if ($vo['is_menu'] == 2) {
                    $authMenu[] = $vo;
                }
            }

            // 记录权限map后续校验用
            cache('merchant_' . $userInfo['id'] . '_auth_node', $authNode);
        } else {

            $isSuper = 1;
            $authMenu = @$sellerNodeModel->field($field)
                ->where('status', 1)->where('is_menu', 2)->order('sort desc')->select()->toArray();

        }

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

        $updateParam = [
            'last_login_ip' => request()->ip(),
            'last_login_time' => now(),
            'last_login_agent' => request()->header()['user-agent']
        ];



        $userModel->updateById($updateParam, $userInfo['id']);

        $token = setJWT([
            'id' => $userInfo['id'],
            'seller_id' => $userInfo['seller_id'],
            'role_id' => $userInfo['role_id'],
            'nickname' => $userInfo['account'],
            'avatar' => request()->domain() . '/statics/admin/default/image/avatar.png',
            'code' => $userInfo['code'],
            'seller_name' => $sellerInfo['name'],
            'isSuper' => $isSuper
        ], config('shop.jwt_mer_key'));



        return dataReturn(0, '登录成功', [
            'userInfo' => [
                'id' => $userInfo['id'],
                'role_id' => $userInfo['role_id'],
                'userName' => $userInfo['account'],
                'avatar' => request()->domain() . '/statics/admin/default/image/avatar.png',
                'code' => $userInfo['code'],
                'seller_id' => $userInfo['seller_id'],
                'seller_name' => $sellerInfo['name']
            ],
            'token' => $token,
            'menu' => $authMenu
        ]);
    }


    public function smsCode($param){
        $phone = $param['phone'];
        // 校验验证码
        $captcha = new Captcha();
        if (!$captcha->check($param['captcha'], $param['key'])) {
            return dataReturn(-5, '验证码错误');
        }
        $type = 'mer_sms_code';

        $user = new Seller();
    $sellerInfo = $user->findOne([[
            'phone', '=' ,$phone],
            ['is_con','<>',1  ]
        ])['data'];
      
        if (empty($sellerInfo)) {
            return dataReturn(-2, '手机号码不存在');
        }

        $verifyData = session('captcha');

        $res = SparkTools::sendSms(['phone' => $phone, 'type' => $type]);



        $msg = '短信发送成功';
        if ($res['code'] != 0) {
            $msg = $res['msg'];
        }

        return json(['code' => 0, 'data' => [], 'msg' => $msg]);
    }


    public function smsLogin(array $param): array
    {
        $phone = $param['phone'];
        $type = 'mer_sms_code';

        try {
            validate(LoginValidate::class)->scene('sendSms')->check($param);
        } catch (ValidateException $e) {
            return dataReturn(-3, $e->getError());
        }

        // 校验验证码
        $captcha = new Captcha();
        if (!$captcha->check($param['captcha'], $param['key'])) {
            return dataReturn(-5, '验证码错误');
        }


        $user = new Seller();




        // 检测验证码
        $code = cache($param['phone'] . '_' .$type );

        if ($param['smsCode'] != $code) {
            return dataReturn(-3, "验证码错误");
        }


        cache($param['phone'] . '_' . $type , null);

        // $sellerInfo = $user->findOne([
        //     'phone' => $phone
        // ])['data'];

   $sellerInfo = $user->findOne([[
            'phone', '=' ,$phone],
            ['is_con','<>',1  ]
        ])['data'];
        
        if (empty($sellerInfo)) {
            return dataReturn(-2, '手机号码不存在');
        }



        // 检测商户状态

        if (empty( $sellerInfo ) ||  $sellerInfo['status'] == 2) {
            return dataReturn(-8, '该商户已被禁用');
        }


        $userModel =  new SellerUser();
        $userInfo =   $userModel->findOne([
            'seller_id'=>$sellerInfo['id'],
        ])['data'];

        if ( $userInfo['status'] == 2) {
            return dataReturn(-4, '该账号已被禁用');
        }

        $authNode = [];
        $authMenu = [];
        $sellerNodeModel = new SellerNode();
        $field = 'id,pid,name,auth,path,icon,component,hidden,is_menu';

        // 角色信息

        if ($userInfo['is_super'] == 2) {
            $isSuper = 2;
            $roleModel = new SellerRole();
            $roleInfo = $roleModel->findOne([
                'id' => $userInfo['role_id']
            ])['data'];

            if ($roleInfo['status'] == 2) {
                return dataReturn(-5, '您的账号角色被禁用');
            }

            $nodeList = $sellerNodeModel->field($field)->where('status', 1)
                ->whereIn('id', explode(',', $roleInfo['role_node']))->order('sort desc')->select();
            if (!empty($nodeList)) {
                $nodeList = $nodeList->toArray();
            }

            foreach ($nodeList as $vo) {
                $authNode[$vo['auth']] = 1;

                if ($vo['is_menu'] == 2) {
                    $authMenu[] = $vo;
                }
            }

            // 记录权限map后续校验用
            cache('merchant_' . $userInfo['id'] . '_auth_node', $authNode);
        } else {

            $isSuper = 1;
            $authMenu = @$sellerNodeModel->field($field)
                ->where('status', 1)->where('is_menu', 2)->order('sort desc')->select()->toArray();

        }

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

        $updateParam = [
            'last_login_ip' => request()->ip(),
            'last_login_time' => now(),
            'last_login_agent' => request()->header()['user-agent']
        ];



        $userModel->updateById($updateParam, $userInfo['id']);

        $token = setJWT([
            'id' => $userInfo['id'],
            'seller_id' => $userInfo['seller_id'],
            'role_id' => $userInfo['role_id'],
            'nickname' => $userInfo['account'],
            'avatar' => request()->domain() . '/statics/admin/default/image/avatar.png',
            'code' => $userInfo['code'],
            'seller_name' => $sellerInfo['name'],
            'isSuper' => $isSuper
        ], config('shop.jwt_mer_key'));



        return dataReturn(0, '登录成功', [
            'userInfo' => [
                'id' => $userInfo['id'],
                'role_id' => $userInfo['role_id'],
                'userName' => $userInfo['account'],
                'avatar' => request()->domain() . '/statics/admin/default/image/avatar.png',
                'code' => $userInfo['code'],
                'seller_id' => $userInfo['seller_id'],
                'seller_name' => $sellerInfo['name']
            ],
            'token' => $token,
            'menu' => $authMenu
        ]);
    }








}