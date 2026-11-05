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


    // setSearch：把一次搜索写入 sp_user_search；由旧 PC 前台搜索触发，内部统一走 record
    public function setSearch($word, int $hasResult = 0)
    {
        self::record($word, $hasResult);
    }

    // record：把一次搜索写入 sp_user_search；PC/小程序/H5 各搜索入口调用，$hasResult=1有结果/0无结果；写失败只记日志，绝不影响搜索接口
    public static function record($word, int $hasResult = 0, $userId = null): void
    {
        $word = trim((string)$word);
        if ($word === '') {
            return;
        }
        try {
            \think\facade\Db::name('user_search')->strict(false)->insert([
                'word'        => $word,
                'user_id'     => (int)($userId ?? self::currentUserId()),
                'has_result'  => $hasResult === 1 ? 1 : 0,
                'create_time' => date('Y-m-d H:i:s')
            ]);
        } catch (\Throwable $e) {
            error_log('user_search record failed: ' . $e->getMessage());
        }
    }

    // currentUserId：兼容前台/API 的 JWT 与 PC session 三种登录态取用户 id，未登录返回 0
    public static function currentUserId(): int
    {
        try {
            if (function_exists('getFrontUserInfo')) {
                $front = getFrontUserInfo();
                if (!empty($front['id'])) {
                    return (int)$front['id'];
                }
            }
        } catch (\Throwable $e) {
        }
        try {
            $sessionUid = session('home_user_id');
            if (!empty($sessionUid)) {
                return (int)$sessionUid;
            }
        } catch (\Throwable $e) {
        }
        try {
            if (function_exists('getUserInfo')) {
                $apiUser = getUserInfo();
                if (!empty($apiUser['id'])) {
                    return (int)$apiUser['id'];
                }
            }
        } catch (\Throwable $e) {
        }
        return 0;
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
        if (isset($payload['goods_id']) || isset($payload['seller_id'])) {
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