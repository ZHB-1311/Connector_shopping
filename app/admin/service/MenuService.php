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

use app\admin\validate\AdminNodeValidate;
use app\model\system\AdminNode;
use think\exception\ValidateException;

class MenuService
{
    /**
     * 获取菜单树
     * @return array
     */
    // getMenuTree：取菜单树；mode=disabled 时只取 status=2（禁用）节点，单独成列便于查找恢复；
    // 其余情况只取 status=1（正常），避免禁用项混在正常列表里难找
    public function getMenuTree(string $mode = 'normal'): array
    {
        $adminNodeModel = new AdminNode();
        // disabled 只查被禁用的，normal 只查正常的，两者分离不混在一起
        $where = $mode === 'disabled' ? ['status' => 2] : ['status' => 1];
        $list = $adminNodeModel->getAllList($where, '*', 'sort desc')['data'];

        return dataReturn(0, 'success', makeTree($list->toArray()));
    }

    /**
     * 添加菜单
     * @param array $param
     * @return array
     */
    public function addMenu(array $param): array
    {
        try {
            validate(AdminNodeValidate::class)->check($param);
        } catch (ValidateException $e) {
            return dataReturn(-1, $e->getError());
        }

        $adminNodeModel = new AdminNode();
        $param['create_time'] = now();
        return $adminNodeModel->insertOne($param);
    }

    /**
     * 编辑菜单
     * @param array $param
     * @return array
     */
    public function editMenu(array $param): array
    {
        try {
            validate(AdminNodeValidate::class)->check($param);
        } catch (ValidateException $e) {
            return dataReturn(-1, $e->getError());
        }

        $adminNodeModel = new AdminNode();
        $param['update_time'] = now();
        return $adminNodeModel->updateById($param, $param['id']);
    }

    /**
     * 删除带单
     * @param int $id
     * @return array
     */
    public function delMenu(int $id): array
    {
        $adminNodeModel = new AdminNode();

        $has = $adminNodeModel->findOne(['pid' => $id])['data'];
        if (!empty($has)) {
            return dataReturn(-1, '该菜单下有子菜单，不可删除');
        }

        return $adminNodeModel->delById($id);
    }

    /**
     * 获取菜单节点树
     * @return array
     */
    public function getNodeTree(): array
    {
        $adminNodeModel = new AdminNode();
        $nodeList = $adminNodeModel->getAllList(['status' => 1], 'id,name,pid', 'sort desc')['data'];
        return makeTree($nodeList->toArray());
    }

    /**
     * 获取超管的节点
     * @return array
     */
    public function getSuperAdminNode(): array
    {
        $adminNodeModel = new AdminNode();
        return $adminNodeModel->getAllList([
            'status' => 1,
            'is_menu' => 2
        ], 'id,name,path,pid,icon', 'sort desc')['data']->toArray();
    }
}