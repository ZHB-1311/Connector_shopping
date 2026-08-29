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

use app\merchant\validate\SellerUserValidate;
use app\model\system\SellerRole;
use app\model\system\SellerUser;
use think\db\exception\DbException;
use think\exception\ValidateException;

class AdminService
{
    protected $sellerUserModel;
    protected $sellerBase;

    public function __construct()
    {
        $this->sellerBase = getUserInfo(config('shop.jwt_mer_key'));
        $this->sellerUserModel = new SellerUser();
    }

    /**
     * 获取管理员列表
     * @param array $param
     * @return array
     * @throws DbException
     */
    public function getList(array $param): array
    {
        $limit = $param['limit'];
        $nickname = $param['nickname'];

        $where[] = ['seller_id', '=', $this->sellerBase['seller_id']];
        if (!empty($nickname)) {
            $where[] = ['nickname', 'like', '%' . $nickname . '%'];
        }

        $list = $this->sellerUserModel->where($where)->with('role')->order('id desc')->paginate($limit)->each(function ($item, $key) {
            if ($item->is_super == 1) {
                $item->role_name = '超级管理员';
            }
        });

        return dataReturn(0, 'success', $list);
    }

    /**
     * 添加管理员
     * @param array $param
     * @return array
     */
    public function addAdmin(array $param): array
    {
        if (isset($param['file'])) {
            unset($param['file']);
        }

        // 商户信息
        $sellerInfo = (new SellerUser())->findOne([
            'seller_id' => $this->sellerBase['seller_id'],
            'is_super' => 1
        ], 'account')['data'];

        try {
            validate(SellerUserValidate::class)->check($param);
        } catch (ValidateException $e) {
            return dataReturn(-1, $e->getError());
        }

        $has = $this->sellerUserModel->checkUnique([
            'account' => $param['account'] . '@' . $sellerInfo['account']
        ])['data'];

        if (!empty($has)) {
            return dataReturn(-2, '该管理员已经存在');
        }

        $param['account'] = $param['account'] . '@' . $sellerInfo['account'];
        $param['seller_id'] = $this->sellerBase['seller_id'];
        $param['code'] = uniqid();
        $param['password'] = makePassword($param['password']);
        $param['salt'] = config('shop.salt');
        $param['create_time'] = now();
        return $this->sellerUserModel->insertOne($param);
    }

    /**
     * 编辑管理员
     * @param array $param
     * @return array
     */
    public function editAdmin(array $param): array
    {
        if (isset($param['file'])) {
            unset($param['file']);
        }

        try {
            validate(SellerUserValidate::class)->scene('edit')->check($param);
        } catch (ValidateException $e) {
            return dataReturn(-1, $e->getError());
        }

        if (!empty($param['password'])) {
            $param['password'] = makePassword($param['password']);
            $param['salt'] = config('shop.salt');
        } else {
            unset($param['password']);
        }

        // 商户信息
        $sellerInfo = (new SellerUser())->findOne([
            'seller_id' => $this->sellerBase['seller_id'],
            'is_super' => 1
        ], 'account')['data'];

        $where[] = ['seller_id', '=', $this->sellerBase['seller_id']];
        $where[] = ['account', '=', $param['account'] . '@' . $sellerInfo['account']];
        $where[] = ['id', '<>', $param['id']];
        $has = $this->sellerUserModel->checkUnique($where)['data'];

        if (!empty($has)) {
            return dataReturn(-2, '该管理员已经存在');
        }

        $hasCode = $this->sellerUserModel->findOne(['id' => $param['id']])['data'];
        if (empty($hasCode['code'])) {
            $param['code'] = uniqid();
        }

        $param['account'] = $param['account'] . '@' . $sellerInfo['account'];
        $param['update_time'] = now();
        return $this->sellerUserModel->updateByWhere($param, [
            'id' => $param['id'],
            'seller_id' => $this->sellerBase['seller_id']
        ]);
    }

    /**
     * 获取管理员信息
     * @return array
     */
    public function getAdminInfo()
    {
        $where[] = ['seller_id', '=', $this->sellerBase['seller_id']];
        $where[] = ['status', '=', 1];
        $where[] = ['role_node', '<>', '*'];

        return (new SellerRole())->getAllList($where);
    }

    /**
     * 删除管理员
     * @param int $id
     * @return array
     */
    public function delAdmin(int $id): array
    {
        $info = $this->sellerUserModel->findOne([
            'seller_id' => $this->sellerBase['seller_id'],
            'id' => $id
        ])['data'];

        if ($info['is_super'] == 1) {
            return dataReturn(-10, '超级管理员不可以删除');
        }

        return $this->sellerUserModel->delByWhere([
            'seller_id' => $this->sellerBase['seller_id'],
            'id' => $id
        ]);
    }
}