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

namespace app\admin\controller\user;


use app\admin\controller\Base;
use app\admin\service\UserLevelService;
use app\model\user\UserLevel as UserLevelModel;

class UserLevel extends Base
{
    /**
     * 获取列表
     */
    public function index(UserLevelService $userLevelService)
    {
        return json($userLevelService->getList(input('param.')));
    }

    /**
     * 添加
     */
    public function add(UserLevelService $userLevelService)
    {
        if (request()->isPost()) {

            return json($userLevelService->addUserLevel(input('post.')));
        }
    }

    /**
     * 编辑
     */
    public function edit(UserLevelService $userLevelService, UserLevelModel $userLevelModel)
    {
        if (request()->isPost()) {

            return json($userLevelService->editUserLevel(input('post.')));
        }
    }

    /**
     * 删除
     */
    public function del(UserLevelModel $userLevelModel)
    {
        return json($userLevelModel->delById(input('param.id')));
    }
}
