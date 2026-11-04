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


    // setSearch：把一次搜索写入 sp_user_search；由 PC 前台搜索触发，$hasResult=1有结果/0无结果
    public function setSearch($word, int $hasResult = 0)
    {
        $search = new UserSearch();
        $data = [
            'word'        => (string)$word,
            'user_id'     => session('home_user_id') ?? 0,
            'has_result'  => $hasResult === 1 ? 1 : 0,
            'create_time' => now()
        ];
        $search->insert($data);
    }

    // judgeHasResult：判断 searchGoods 返回里是否有商品，有=1 无=0，供 has_result 落库
    public static function judgeHasResult($searchData): int
    {
        if (is_int($searchData)) {
            return $searchData > 0 ? 1 : 0;
        }
        if (!is_array($searchData)) {
            return 0;
        }
        $payload = $searchData['data'] ?? [];
        if (!is_array($payload)) {
            return 0;
        }
        if (isset($payload['goods_id'])) {
            return 1;
        }
        $goodsList = $payload['goods_list'] ?? [];
        if (is_object($goodsList) && method_exists($goodsList, 'toArray')) {
            $goodsList = $goodsList->toArray();
        }
        if (!is_array($goodsList)) {
            return 0;
        }
        if (array_key_exists('total', $goodsList)) {
            return (int)$goodsList['total'] > 0 ? 1 : 0;
        }
        if (isset($goodsList['data'])) {
            return count((array)$goodsList['data']) > 0 ? 1 : 0;
        }
        return count($goodsList) > 0 ? 1 : 0;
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