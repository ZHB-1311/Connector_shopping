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
namespace addons\bargain\service;

use addons\bargain\model\BargainActivity;
use addons\bargain\model\BargainActivityGoods;
use addons\bargain\model\BargainOrder;
use addons\bargain\model\BargainOrderDetail;
use app\model\goods\Goods;
use app\model\goods\GoodsContent;
use EasyWeChat\MiniApp\Application;
use think\facade\App;
use think\facade\Db;
use utils\SparkTools;

class BargainService
{
    /**
     * 砍价活动列表
     * @param array $param
     * @return array
     */
    public function getBargainList(array $param) : array
    {
        // 设置过期
        $bargainActivityModel = new BargainActivity();
        $bargainActivityModel->where('end_time', '<', now())->where('status', 1)->update([
            'status' => 2,
            'update_time' => now()
        ]);

        return $bargainActivityModel->getPageList($param['limit'], [
            'status' => 1
        ], 'id,name,image,min_bargain_price,sales');
    }

    /**
     * 获得砍价活动详情
     * @param array $param
     * @param int $type
     * @return array
     */
    public function getBargainDetail(array $param, int $type = 1) : array
    {
        try {

            if (empty($param['bargain_id'])) {
                return dataReturn(-3, '参数错误');
            }
            $id = $param['bargain_id'];
            $orderId = $param['order_id'];

            if ($type == 1) {
                $userInfo  = getUserInfo();
            } else {
                $userInfo = getFrontUserInfo();
            }

            $bargainActivityModel = new BargainActivity();
            // 查询活动详情
            $activityInfo = $bargainActivityModel->field('id,goods_id,name,image,min_bargain_price,end_time,self_cut')
                ->with(['goods'])
                ->where([
                    'id' => $id,
                    'status' => 2,
                    'is_show' => 1,
                    'check_status' => 2
                ])->find();

            if (empty($activityInfo)) {
                return dataReturn(-2, '砍价活动异常');
            }

            $activityInfo['end_time'] = getFormatTime(strtotime($activityInfo['end_time']));

            if ($activityInfo['end_time'] < now()) {
                $bargainActivityModel->updateById([
                    'status' => 3,
                    'is_show' => 2,
                    'update_time' => now()
                ], $id);

                return dataReturn(-3, '活动结束');
            }

            $canBuy = false;
            $helpFlag = false;
            $where = [];
            if (!empty($param['order_id'])) {
                $where[] = ['id', '=', $param['order_id']];
            } else {
                $where[] = ['user_id', '=', $userInfo['id']];
                $where[] = ['status', 'in', [1, 2]];
            }

            // 参与详情
            $searchInfo = $joinInfo = (new BargainOrder())->field('id,already_cut_amount,help_user_num,id,leave_cut_amount,progress,user_id,username,status')
                ->with(['detail'])->where('bargain_id', $id)->where($where)->find();
            if (empty($joinInfo)) {
                $joinInfo = [
                    'progress' => 0,
                    'already_cut_amount' => 0,
                    'leave_cut_amount' => $activityInfo['goods_price'],
                    'help_user_num' => 0,
                    'detail' => []
                ];
            } else {
                $joinInfo['progress'] = $joinInfo['progress'] * 100;
                // 这个订单不是自己的，帮别人砍
                if ($userInfo['id'] != $joinInfo['user_id']) {
                    $helpFlag = true;
                } else {
                    if ($joinInfo['status'] == 2) {
                        $canBuy = true;
                    }
                }
            }

            $canJoin = true;

            // 查看自己是否参与过
            if (!empty($searchInfo)) {
                $canJoin = false;
                $orderId = $searchInfo['id'];
            }
            unset($activityInfo['self_cut']);

            // 商品信息
            $goodsInfo = (new GoodsContent())->findOne([
                'id' => $activityInfo['goods_id']
            ], 'content')['data'];

            return dataReturn(0, 'success', compact('activityInfo', 'joinInfo', 'goodsInfo', 'canJoin', 'orderId', 'helpFlag', 'canBuy'));
        } catch (\Exception $e) {
            return dataReturn(-10, $e->getMessage());
        }
    }

    /**
     * 开始砍价
     * @param array $param
     * @param int $type
     * @return array
     */
    public function startBargain(array $param, int $type = 1) : array
    {
        if (empty($param['bargain_id']) || !is_numeric($param['order_id']) || $param['order_id'] < 0) {
            return dataReturn(-2, '砍价信息异常');
        }

        Db::startTrans();
        try {

            if ($type == 1) {
                $userInfo = getUserInfo();
            } else {
                $userInfo = getFrontUserInfo();
            }

            $bargainModel = new BargainActivity();
            $bargainGoodsModel = new BargainActivityGoods();
            $bargainOrderModel = new BargainOrder();
            $bargainOrderDetailModel = new BargainOrderDetail();

            $info = $bargainModel->with(['goods'])->where('id', $param['bargain_id'])->where('is_show', 1)->where('check_status', 2)
                ->where('status', 2)->find();
            if (empty($info)) {
                throw new \Exception('砍价信息错误');
            }

            if ($info['end_time'] < now()) {
                $bargainModel->updateById([
                    'status' => 3,
                    'is_show' => 2,
                    'update_time' => now()
                ], $info['id']);

                throw new \Exception('活动结束');
            }

            // 检测发起次数
            if ($param['order_id'] == 0) {
                $hasJoin = $bargainOrderModel->where('bargain_id', $param['bargain_id'])->where('user_id', $userInfo['id'])
                    ->where('status', '<>', 3)->count('id');
                if (!empty($hasJoin)) {
                    throw new \Exception('您还有尚未完成的砍价订单，不可以重新开启');
                }

                $joinNum = $bargainOrderModel->where('bargain_id', $param['bargain_id'])->where('user_id', $userInfo['id'])->count('id');
                if ($joinNum > $info['one_person_buy_limit']) {
                    throw new \Exception('一个人最多参与' . $info['one_person_buy_limit'] . '次');
                }
            }

            // 自己砍价
            if ($param['order_id'] == 0) {

                $detailInfo = $bargainGoodsModel->where('activity_id', $param['bargain_id'])->find();
                if (empty($detailInfo)) {
                    throw new \Exception('砍价商品设置错误');
                }

                // 可以帮砍的价格是 商品总价 - 手刀价格 - 底价
                $price = $info['goods_price'] - $detailInfo['first_cut_price'] - $detailInfo['min_price'];
                $num = $info['join_num'] - 1;
                // 每刀固定金额
                if ($info['one_cut_amount'] == 1) {
                    $cutAmountArr = SparkTools::getAverageMoney($num, $price);
                } else { // 每刀任意金额
                    $remainSize = $num;
                    $remainMoney = $price;
                    $cutAmountArr = [];
                    while ($remainSize) {
                        $money = SparkTools::getRandomMoney($remainSize, $remainMoney);
                        $remainMoney -= $money;
                        $cutAmountArr[] = $money;
                        $remainSize -= 1;
                    }
                }

                // 如果不允许自己砍价，则只创建空订单
                $orderParam = [
                    'seller_id' => $info['seller_id'],
                    'bargain_id' => $param['bargain_id'],
                    'user_id' => $userInfo['id'],
                    'username' => $userInfo['name'],
                    'progress' => 0,
                    'already_cut_amount' => 0,
                    'leave_cut_amount' => $info['goods_price'],
                    'help_user_num' => 0,
                    'status' => 1,
                    'cut_amount_arr' => json_encode($cutAmountArr),
                    'create_time' => now()
                ];

                if ($info['self_cut'] == 2) {
                    $orderId = $bargainOrderModel->insertGetId($orderParam);
                    Db::commit();
                    return dataReturn(0, 'success', $orderId);
                }

                // 判断砍价金额
                $orderParam['progress'] = round(1 / $info['join_num'], 2);

                $leaveAmount = $info['goods_price'] - $detailInfo['first_cut_price'];
                if ($leaveAmount < $detailInfo['min_price']) {
                    $leaveAmount = $detailInfo['min_price'];
                }

                $orderParam['already_cut_amount'] = $detailInfo['first_cut_price'];
                $orderParam['leave_cut_amount'] = $leaveAmount;
                $orderParam['help_user_num'] = 1;
                // 任意金额可购买
                if ($info['buy_way'] == 1) {
                    $orderParam['status'] = 2;
                } else if ($info['buy_way'] == 2 && $leaveAmount == $detailInfo['min_price']) { // 最低金额可购买
                    $orderParam['status'] = 2;
                }
                $orderId = $bargainOrderModel->insertGetId($orderParam);

                // 记录砍价详情
                $bargainOrderDetailModel->insert([
                    'seller_id' => $info['seller_id'],
                    'bargain_order_id' => $orderId,
                    'user_id' => $userInfo['id'],
                    'username' => $userInfo['name'],
                    'avatar' => $userInfo['avatar'],
                    'cut_amount' => $detailInfo['first_cut_price'],
                    'create_time' => now()
                ]);

                // 更新活动信息
                $bargainModel->where('id', $param['bargain_id'])->inc('total_num')->update();

                Db::commit();
                return dataReturn(0, '砍价成功', ['cutAmount' => $detailInfo['first_cut_price'], 'orderId' => $orderId]);
            }

            // 帮别人砍价
            $orderInfo = $bargainOrderModel->where('id', $param['order_id'])->where('status', '<>', 3)->find();
            if (empty($orderInfo)) {
                throw new \Exception('砍价订单异常');
            }

            if ($orderInfo['user_id'] == $userInfo['id']) {
                throw new \Exception('您已经给自己砍过价了');
            }

            // 检测是否砍过
            $hasCut = $bargainOrderDetailModel->field('id')->where('user_id', $userInfo['id'])
                ->where('bargain_order_id', $param['order_id'])->find();
            if (!empty($hasCut)) {
                throw new \Exception('您已帮砍过不可以再次参与');
            }

            // 是否允许自己砍价
            if ($info['self_cut'] == 1) {
                $index = $orderInfo['help_user_num'] - 1;
            } else {
                $index = $orderInfo['help_user_num'];
            }

            $cutAmountArr = json_decode($orderInfo['cut_amount_arr'], true);
            if (!isset($cutAmountArr[$index])) {
                throw new \Exception('当前已经达到最低砍价金额，无法继续砍价');
            }

            if ($orderInfo['leave_cut_amount'] == $info['min_bargain_price']) {
                throw new \Exception('当前已经达到最低砍价金额，无法继续砍价');
            }
            $cutAmount = $cutAmountArr[$index];

            $leaveAmount = round($orderInfo['leave_cut_amount'] - $cutAmount, 2);
            $bargainOrderInfo = [
                'progress' => round(($orderInfo['help_user_num'] + 1) / $info['join_num'], 2),
                'already_cut_amount' => round($orderInfo['already_cut_amount'] + $cutAmount, 2), // 已经砍的价格
                'leave_cut_amount' => $leaveAmount, // 剩余的金额
                'help_user_num' => $orderInfo['help_user_num'] + 1, // 帮砍人数
                'update_time' => now()
            ];

            // 进行中,任意金额可购买
            if ($orderInfo['status'] == 1 && $info['buy_way'] == 1) {
                $bargainOrderInfo['status'] = 2;
            } else if ($info['buy_way'] == 2 && $leaveAmount == $info['min_bargain_price']) { // 最低金额可购买
                $bargainOrderInfo['status'] = 2;
            }

            $bargainOrderModel->where('id', $param['order_id'])->update($bargainOrderInfo);

            // 记录砍价详情
            $bargainOrderDetailModel->insert([
                'seller_id' => $info['seller_id'],
                'bargain_order_id' => $param['order_id'],
                'user_id' => $userInfo['id'],
                'username' => $userInfo['name'],
                'avatar' => $userInfo['avatar'],
                'cut_amount' => $cutAmount,
                'create_time' => now()
            ]);

            Db::commit();
        } catch (\Exception $e) {
            Db::rollback();
            return dataReturn(-5, $e->getMessage());
        }

        return dataReturn(0, '砍价成功', $cutAmount);
    }

    /**
     * 获取小程序二维码
     * @param array $param
     * @return array
     */
    public function getQrcode(array $param): array
    {
        $appConfig = getConfByType('miniapp');
        $config = [
            'app_id' => $appConfig['miniapp_app_id'],
            'secret' => $appConfig['miniapp_app_secret']
        ];

        $app = new Application($config);

        $scene = $param['bargain_id'] . ',' . $param['order_id'];
        $response = $app->createClient()->postJson('wxa/getwxacodeunlimit', [
            'scene' => $scene,
            'width' => 140,
            'page'  => 'pages/bargain/product'
        ]);

        // 保存小程序码到文件
        $qrcodeSrc = App::getRootPath() . 'public' . DS . 'qrcode';
        $fileName = md5($scene) . '.png';
        $content = $response->getBody()->getContents();
        $json = json_decode($content, true);
        if (isset($json['errcode']) && $json['errcode'] != 0) {
            return dataReturn(-5, '生成海报错误，请确认小程序是否发布');
        }

        file_put_contents($qrcodeSrc . DS . $fileName, $content);
        return dataReturn(0, 'success', request()->domain() . '/qrcode/' . $fileName);
    }

    /**
     * 获取商品信息
     * @param $orderId
     * @return array
     */
    public function getGoodsInfo($orderId) : array
    {
        crossDomain();
        $info = (new BargainOrder())->findOne(['id' => $orderId])['data'];
        if (empty($info)) {
            return dataReturn(-2, '海报信息错误');
        }

        // 订单商品
        $orderGoods = (new BargainActivityGoods())->findOne(['activity_id' => $info['bargain_id']])['data'];
        $orderInfo = (new Goods())->findOne(['id' => $orderGoods['goods_id']], 'name')['data'];

        return dataReturn(0, 'success', [
            'name' => $orderInfo['name'],
            'image' => $orderGoods['image'],
            'price' => $info['leave_cut_amount'],
            'leave_cut_amount' => round($info['leave_cut_amount'] - $orderGoods['min_price'], 2)
        ]);
    }
}