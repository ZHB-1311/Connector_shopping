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

namespace app\admin\controller\content;


use app\admin\controller\Base;
use app\admin\service\MarketIntelligenceService;
use app\model\system\MarketIntelligence as MarketIntelligenceModel;


class MarketIntelligence extends Base
{
    /**
     * 获取市场情报列表
     */
    public function index(MarketIntelligenceService $marketService)
    {
        return json($marketService->getList(input('param.')));
    }

    /**
     * 添加市场情报
     */
    public function add(MarketIntelligenceService $marketService)
    {
        if (request()->isPost()) {
            return json($marketService->addMarketIntelligence(input('post.')));
        }

        return jsonReturn(0, 'SUCCESS');
    }

    /**
     * 编辑市场情报
     */
    public function edit(MarketIntelligenceService $marketService, MarketIntelligenceModel $marketModel)
    {
        if (request()->isPost()) {
            return json($marketService->editMarketIntelligence(input('post.')));
        }

        $id = input('param.id');
        return jsonReturn(0, 'SUCCESS', [
            'info' => $marketModel->find([
                'id' => $id
            ])
        ]);
    }

    /**
     * 删除市场情报
     */
    public function del(MarketIntelligenceModel $marketModel)
    {
        return json($marketModel->delById(input('param.id')));
    }

    /**
     * 获取类型选项
     */
    public function getTypes()
    {
        $types = [
            ['value' => 'general', 'label' => '通用'],
            ['value' => 'price', 'label' => '价格'],
            ['value' => 'supply', 'label' => '供应'],
            ['value' => 'tech', 'label' => '技术'],
            ['value' => 'policy', 'label' => '政策'],
        ];
        return jsonReturn(0, 'SUCCESS', $types);
    }

    /**
     * 获取优先级选项
     */
    public function getPriorities()
    {
        $priorities = [
            ['value' => 'high', 'label' => '高'],
            ['value' => 'medium', 'label' => '中'],
            ['value' => 'low', 'label' => '低'],
        ];
        return jsonReturn(0, 'SUCCESS', $priorities);
    }
}