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

use app\model\user\UserSearch;

class UserSearchService
{
    public $userSearchModel;

    public function __construct()
    {
        $this->userSearchModel = new UserSearch();
    }

    /**
     * 获取搜索记录
     * @param int $limit
     * @param int $type
     * @return array
     */
    public function getSearchLog(int $limit, int $type = 1): array
    {
        if ($type == 1) {
            $userInfo = getUserInfo();
        } else {
            $userInfo = getFrontUserInfo();
        }

        if (empty($userInfo)) {
            return dataReturn(0);
        }

        return $this->userSearchModel->getLimitList([
            'user_id' => $userInfo['id'],
        ], $limit, 'id,word');
    }


    public function setSearch($word){
        $search = new UserSearch();
        $data['word']=$word;
        $data['user_id']=session('home_user_id')??0;
        $data['create_time']=now();
        $data['update_time']=now();
        $search->insert($data);

    }

    /**
     * 清理搜索记录
     * @param int $type
     * @return array
     */
    public function clearSearchLog(int $type = 1): array
    {
        if ($type == 1) {
            $userInfo = getUserInfo();
        } else {
            $userInfo = getFrontUserInfo();
        }

        return $this->userSearchModel->delByWhere(['user_id' => $userInfo['id']]);
    }
}