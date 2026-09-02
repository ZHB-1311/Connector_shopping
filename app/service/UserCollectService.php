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

use app\api\validate\UserCollectionValidate;
use app\model\user\UserCollection;
use think\exception\ValidateException;


class UserCollectService
{
    /**
     * 获取我的收藏
     * @param array $param
     * @return array
     */
    public function getMyCollect(array $param): array
    {
        $userCollectModel = new UserCollection();
        $uid = $param['uid']??0;

        if( $uid > 0  ){
            return $userCollectModel->getPageList($param['limit'], [
                'user_id' =>$uid
            ]);
        }else{
            $userInfo = getUserInfo();
            if(!$userInfo){
                $userInfo = getFrontUserInfo();
            }

            return $userCollectModel->getPageList($param['limit'], [
                'user_id' =>$userInfo['id']
            ]);
        }

    }

    /**
     * 添加/取消收藏
     * @param array $param
     * @return array
     */
    public function addCollect(array $param): array
    {

        try {

            validate(UserCollectionValidate::class)->check($param);
        } catch (ValidateException $e) {
            return dataReturn(-1, is_array($e->getError()) ? implode('；', $e->getError()) : $e->getError());
        }




        $userInfo = getUserInfo();
        if(!$userInfo){
            $userInfo = getFrontUserInfo();
        }


        $userCollectModel = new UserCollection();
        $has = $userCollectModel->findOne([
            'goods_id' => $param['goods_id'],
            'user_id' => $userInfo['id']
        ])['data'];
        if (!empty($has)) {
            return dataReturn(0, '收藏成功');
        }

        $param['user_id'] = $userInfo['id'];
        $param['create_time'] = now();
        $res = $userCollectModel->insertOne($param);
        if ($res['code'] != 0) {
            return $res;
        }

        // 处理统计
        if (hasInstalled('census')) {
            event('GoodsCollect', $param);
        }

        return dataReturn(0, '收藏成功');
    }

    /**
     * 移除收藏
     * @param int $id
     * @return array
     */
    public function removeCollect(int $id): array
    {
        $userCollectModel = new UserCollection();
        $userInfo = getUserInfo();
        if (!$userInfo) {
            $userInfo = getFrontUserInfo();
        }

        // 必须有返回值：控制器直接 json() 该结果，返回 null 会让前端 JSON 解析失败
        $res = $userCollectModel->delByWhere([
            'user_id' => $userInfo['id'],
            'id'      => $id,
        ]);

        if (($res['code'] ?? -1) == 0) {
            $res['msg'] = '取消收藏成功';
        }

        return $res;
    }

    /**
     * 移除收藏
     * @param int $goodsId
     * @return array
     */
    public function removeCollectByGoodsId(int $goodsId): array
    {
        $userCollectModel = new UserCollection();
        return $userCollectModel->delByWhere([
            'user_id' => getUserInfo()['id'],
            'goods_id' => $goodsId
        ]);
    }
}