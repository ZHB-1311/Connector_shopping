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

namespace app\admin\controller\system;


use app\admin\controller\Base;
use app\admin\service\SystemService;
use app\model\user\UserAgreement;
use app\model\system\Temp;
use strategy\sms\SmsProvider;

class System extends Base
{
    /**
     * 基础配置
     */
    public function index(SystemService $systemService)
    {
        if (request()->isPost()) {

            $systemService->saveSystem(input('post.'));
            return jsonReturn(0, '保存成功');
        }

        return jsonReturn(0, 'success', [
            'base' => getConfByType('base'),
            'shop_base' => getConfByType('shop_base'),
            'shop_user_level' => getConfByType('shop_user_level'),
            'shop_refund' => getConfByType('shop_refund')
        ]);
    }

    /**
     * 短信配置
     */
    public function sms(SystemService $systemService)
    {
        if (request()->isPost()) {

            $systemService->saveSystem(input('post.'));
            return jsonReturn(0, '保存成功');
        }

        return jsonReturn(0, 'success', getConfByType('sms'));
    }

    /**
     * 海报配置
     */
    public function poster(SystemService $systemService)
    {
        if (request()->isPost()) {

            $param = input('post.');
            if (isset($param['file'])) {
                unset($param['file']);
            }

            $systemService->saveSystem($param);
            return jsonReturn(0, '保存成功');
        }

        return jsonReturn(0, 'success', [
            'poster' => getConfByType('poster'),

        ]);
    }

    /**
     * 支付配置
     */
    public function pay(SystemService $systemService)
    {
        if (request()->isPost()) {

            $param = input('post.');
            if (isset($param['file'])) {
                unset($param['file']);
            }

            $systemService->saveSystem($param);
            return jsonReturn(0, '保存成功');
        }

        return jsonReturn(0, 'success', [
            'alipay' => getConfByType('alipay'),
            'wechat' => getConfByType('wechat_pay'),
            'balance' => getConfByType('balance_pay')
        ]);
    }

    /**
     * 物流配置
     */
    public function express(SystemService $systemService)
    {
        if (request()->isPost()) {

            $systemService->saveSystem(input('post.'));
            return jsonReturn(0, '保存成功');
        }

        return jsonReturn(0, 'success', getConfByType('express'));
    }

    /**
     * 协议配置
     */
    public function agreement(UserAgreement $userAgreementModel)
    {
        if (request()->isPost()) {

            $param = input('post.');

            $has = $userAgreementModel->findOne([
                'type' => $param['type']
            ], 'id')['data'];

            if (!empty($has)) {
                $userAgreementModel->updateById([
                    'content' => $param['content'],
                    'update_time' => now()
                ], $has['id']);
            } else {
                $userAgreementModel->insertOne([
                    'type' => $param['type'],
                    'content' => $param['content'],
                    'create_time' => now()
                ]);
            }

            return jsonReturn(0 ,'保存成功');
        }

        $agreementList = $userAgreementModel->getAllList()['data'];

        $agreementMap = [
            1 => '',
            2 => '',
            3 => ''
        ];

        if (!empty($agreementList)) {
            foreach ($agreementList as $vo) {
                $agreementMap[$vo['type']] = $vo['content'];
            }
        }

        return jsonReturn(0, 'success', $agreementMap);
    }

    /**
     * 三方存储配置
     */
    public function store(SystemService $systemService)
    {
        if (request()->isPost()) {

            $systemService->saveSystem(input('post.'));
            return jsonReturn(0, '保存成功');
        }

        return jsonReturn(0, 'success', [
            'store' => getConfByType('store'),
            'aliyun' => getConfByType('store_oss'),
            'qiniu' => getConfByType('store_qiniu'),
            'qcloud' => getConfByType('store_tencent'),
        ]);
    }

    public function miniapp(SystemService $systemService)
    {
        if (request()->isPost()) {

            $systemService->saveSystem(input('post.'));
            return jsonReturn(0, '保存成功');
        }

        return jsonReturn(0, 'success', getConfByType('miniapp'));
    }


    /**
     * 站内信模板
     */
    public function temp(Temp  $userAgreementModel)
    {
        if (request()->isPost()) {

            $param = input('post.');

            $has = $userAgreementModel->findOne([
                'type' => $param['type']
            ], 'id')['data'];

            if (!empty($has)) {
                $userAgreementModel->updateById([
                    'title' => $param['title'],
                    'content' => $param['content'],
                    'update_time' => now()
                ], $has['id']);
            } else {
                $userAgreementModel->insertOne([
                    'title' => $param['title'],
                    'type' => $param['type'],
                    'content' => $param['content'],
                    'create_time' => now()
                ]);
            }

            return jsonReturn(0 ,'保存成功');
        }

        $agreementList = $userAgreementModel->getAllList()['data'];



        $agreementMap = [
            1 =>[],
            2 =>[],
            3 =>[],
            4 =>[],
            5 =>[],
            6 =>[],
            7=>[],
        ];

        if (!empty($agreementList)) {
            foreach ($agreementList as $vo) {
                $agreementMap[$vo['type']]['content'] = $vo['content'];
                $agreementMap[$vo['type']]['title'] = $vo['title'];
            }
        }

        return jsonReturn(0, 'success', $agreementMap);
    }

    // 在短信相关控制器中添加测试发送方法
    public function testSms()
    {
        $params = input('post.');

        // 验证参数
        if (empty($params['phone']) || empty($params['code']) || empty($params['template'])) {
            return json(['code' => -1, 'msg' => '参数不完整']);
        }

        // 获取配置
        $smsConfig = getConfByType('sms');
     

        // 根据模板选择对应的模板CODE
        $templateFieldMap = [
            'com' => 'com_sms_code',
            'login' => 'login_sms_code',
            'reg' => 'reg_sms_code',
            'forget' => 'forget_sms_code',
            'bind' => 'bind_sms_code',
            'join_pass' => 'join_pass_code',
            'join_reject' => 'join_reject_code'
        ];

        if (!isset($templateFieldMap[$params['template']])) {
            return json(['code' => -1, 'msg' => '无效的模板类型']);
        }

        $templateCode = $smsConfig[$templateFieldMap[$params['template']]] ?? '';
        if (!$templateCode) {
            return json(['code' => -1, 'msg' => '该模板CODE未配置']);
        }

        // 构建发送参数
        $sendParams = [
            'phone' => $params['phone'],
            'code' => $params['code'],
            'templateCode' => $templateCode,
            'signName' => $smsConfig['sign_name'],
            'provider' => $params['provider'] ?? $smsConfig['sms_provider'] ?? 'ali'
        ];

        // 根据服务商添加不同的密钥
        if ($sendParams['provider'] === 'ali') {
            $sendParams['accessKeyId'] = $smsConfig['access_key_id'] ?? '';
            $sendParams['accessKeySecret'] = $smsConfig['access_key_secret'] ?? '';
        } else if ($sendParams['provider'] === 'tencent') {
            $sendParams['secretId'] = $smsConfig['tencent_secret_id'] ?? '';
            $sendParams['secretKey'] = $smsConfig['tencent_secret_key'] ?? '';
            $sendParams['smsSdkAppId'] = $smsConfig['tencent_sms_app_id'] ?? '';
            $sendParams['region'] = $smsConfig['tencent_region'] ?? 'ap-guangzhou';
        }
 
        // 发送短信
        $smsProvider = new SmsProvider($sendParams['provider']);
        $smsService = $smsProvider->getStrategy();

        $result = $smsService->send($sendParams);
        return json($result);
    }




}