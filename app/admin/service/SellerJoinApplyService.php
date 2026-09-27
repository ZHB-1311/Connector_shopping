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

use app\model\seller\SellerCate;
use app\model\seller\SellerJoinApply;
use app\model\seller\SellerType;
use app\model\system\ComImagesCate;
use app\model\system\SellerRole;
use app\model\system\SellerUser;
use app\model\system\ShippingTemplates;
use app\model\user\User;
use think\facade\Db;
use utils\SparkTools;
use app\model\info\CompanyLicense;
use app\service\TempService;

class SellerJoinApplyService
{
    public $sellerJoinApplyModel;

    public function __construct()
    {
        $this->sellerJoinApplyModel = new SellerJoinApply();
    }

    /**
     * 商户申请列表
     * @param array $param
     * @return array
     */
    public function getApplyList(array $param): array
    {
        $where[] = ['is_del', '=', 1];
        if (!empty($param['status'])) {
            $where[] = ['status', '=', $param['status']];
        }

        if (!empty($param['time'])) {
            $where[] = ['create_time', '>=', $param['time'][0]];
            $where[] = ['create_time', '<=', $param['time'][1]];
        }

        if (!empty($param['cate_id'])) {
            $where[] = ['cate_id', '=', $param['cate_id']];
        }

        if (!empty($param['type_id'])) {
            $where[] = ['type_id', '=', $param['type_id']];
        }

        if (!empty($param['name'])) {
            $where[] = ['seller_name', 'like', '%' . $param['name'] . '%'];
        }

        $list = $this->sellerJoinApplyModel->with(['cate', 'type'])->where($where)->order('id desc')->paginate($param['limit']);

        return dataReturn(0, 'success', [
            'list' => $list,
            'cate' => (new SellerCate())->getAllList([], 'id,name')['data'],
            'type' => (new SellerType())->getAllList([], 'id,name')['data'],
            'prePass' => $this->sellerJoinApplyModel->where(['status'=>1,'is_del'=>1])->count('id')
        ]);
    }

    /**
     * 商户审核
     * @param array $param
     * @return array
     */
    public function pass(array $param): array
    {
        Db::startTrans();
        try {

            $info = $this->sellerJoinApplyModel->where('id', $param['id'])->where('is_del', 1)->find();
            if (empty($info)) {
                throw new \Exception('申请信息有误');
            }

            if ($info['status'] != 1 && $info['status'] != 4) {
                throw new \Exception('申请信息状态有误');
            }

            if ($info['is_ensure'] == 1 && empty($param['payment_pic']) && $param['status'] == 2) {
                throw new \Exception('请上传打款凭据');
            }

            if ($param['status'] == 3 && empty($param['remark'])) {
                throw new \Exception('审核备注中请填写拒绝理由');
            }

            // 生成商户
            if ($param['makeSeller'] == 1 && $param['status'] == 2) {


                if (empty($param['account']) || empty($param['password'])) {
                    throw new \Exception('账号密码不能为空');
                }


                // 检测账号是否可用
                $sellerUserModel = new SellerUser();
                $has = $sellerUserModel->where('account', $param['account'])->find();


                if (!empty($has)) {
                    throw new \Exception('商户账号已经存在，请手动修改');
                }

                $pwd = $param['password'];
                $com=  new CompanyLicense();
                $com->where('user_id',$info['user_id'])->save(['status'=>1]);
                //   $rate = (new SellerCate())->where('id', $info['cate_id'])->find()->rate;
                $sellerData = [
                    'apply_id' => $info['id'], // 关联的申请的id
                    'cate_id' => $info['cate_id'],
                    'type_id' => $info['type_id'],
                    'name' => $info['seller_name'],
                    'shop_logo' => request()->domain() . '/statics/images/store.png',
                    'contacts' => $info['contacts'],
                    'phone' => $info['phone'],
                    'apply_type' => $info['apply_type'],
                    'id_card_no' => $info['id_card_no'],
                    'id_card_front' => $info['id_card_front'],
                    'id_card_back' => $info['id_card_back'],
                    'business_pic' => $info['business_pic'],
                    'status' => 1,
                    // 'rate' => $rate
                ];


                $res = (new SellerService())->addSeller($sellerData);

                if ($res['code'] != 0) {
                    throw new \Exception($res['msg']);
                }

                // 写初始化角色
                $roleId = (new SellerRole())->insertGetId([
                    'seller_id' => $res['data'],
                    'name' => '超级管理员',
                    'role_node' => '*',
                    'status' => 1,
                    'create_time' => now()
                ]);

                (new User())->updateById([ 'seller_id' => $res['data']],$info['user_id']);

                // 写初始化账号
                $salt = uniqid();
                $sellerUserModel->insert([
                    'seller_id' => $res['data'],
                    'code' => uniqid(),
                    'role_id' => $roleId,
                    'nickname' => $info['seller_name'],
                    'account' => $param['account'],
                    'password' => makePassword($param['password'], $salt),
                    'salt' => $salt,
                    'status' => 1,
                    'is_super' => 1,
                    'create_time' => now()
                ]);

                // 记录初始密码
                $this->sellerJoinApplyModel->where('id', $info['id'])->update([
                    'init_account' => $param['account'],
                    'init_pwd' => $pwd,
                    'payment_pic' => $param['payment_pic'],
                    'status' => $param['status'],
                    'remark' => $param['remark'],
                    'update_time' => now()
                ]);

                // 写入默认商品分类
                (new ComImagesCate())->insert([
                    'seller_id' => $res['data'],
                    'pid' => 0,
                    'name' => '默认分类',
                    'create_time' => now()
                ]);

                // 写入默认的运费模板（区域价格合并为 regions JSON）
                (new ShippingTemplates())->insertOne([
                    'seller_id' => $res['data'],
                    'name' => '通用模板',
                    'type' => 1,
                    'sort' => 0,
                    'is_del' => 1,
                    'regions' => json_encode([
                        [
                            'province_id' => 0,
                            'city_id' => 0,
                            'first' => 3,
                            'first_price' => 6,
                            'continue' => 1,
                            'continue_price' => 2,
                            'type' => 1,
                            'uniqid' => uniqid()
                        ]
                    ], JSON_UNESCAPED_UNICODE),
                    'create_time' => now()
                ]);
            }

            // 待打款维护状态
            if ($param['status'] == 4) {
                $this->sellerJoinApplyModel->where('id', $info['id'])->update([
                    'status' => $param['status'],
                    'update_time' => now()
                ]);
            }

            // 审核拒绝维护状态
            if ($param['status'] == 3) {
                $this->sellerJoinApplyModel->where('id', $info['id'])->update([
                    'status' => $param['status'],
                    'remark' => $param['remark'],
                    'update_time' => now()
                ]);
            }

            // 发送审核短信
            if ($param['status'] == 2 || $param['status'] == 3) {
                $base = getConfByType('base');
                // 开启了短信通知，则通知
                if ($base['join_sms'] == 1) {
                    $sms = getConfByType('sms');
                    if ($param['status'] == 2) {
                        $tpl =  'join_pass_code' ;
                    } else {
                        $tpl =  'join_reject_code' ;
                    }
                   SparkTools::sendSms(['phone' => $info['phone'], 'type' => $tpl ]);
                   
//                    SparkTools::sentNoticeSms($tpl, [
//                        'phone' => $info['phone'],
//                        'data' => json_encode([
//                            'time' => date('m月d日', time()),
//                            'name' => $info['seller_name']
//                        ])
//                    ], $sms);
                }
            }
            
          

            // 发送站内信
            $temp = new TempService();
            $html = $temp->getHtml(2);
            $content = $html['content'];
            $title = $html['title'];

            if ($param['status'] == 2) {
                $txt = '通过';
                $notetxt = '审核通过';
            } elseif ($param['status'] == 3) {
                $txt = '不通过';
                $notetxt = $param['remark'] ?? '';
            }

            // Send messages to all users

            $uid = $info['user_id'];
            $temp::sendMessage($uid, $content, [
                'audit_type' => '供应商审核',
                'audit_result' => $txt,
                'audit_remark' => $notetxt,
                'audit_time' => date('Y-m-d H:i:s'),
                'site_name' => getConfByType('base')['website_title'],
            ], $title);


            Db::commit();
        } catch (\Exception $e) {
            Db::rollback();
            return dataReturn(-10, $e->getMessage());
        }

        return dataReturn(0, '操作成功');
    }

    /**
     * 删除申请
     * @param int $id
     * @return array
     */
    public function delApply(int $id): array
    {
        return $this->sellerJoinApplyModel->updateById(['is_del' => 2], $id);
    }
}