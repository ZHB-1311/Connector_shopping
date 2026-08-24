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

use app\admin\validate\MarketIntelligenceValidate;
use app\model\system\MarketIntelligence;
use think\db\exception\DbException;
use think\exception\ValidateException;

class MarketIntelligenceService
{
    /**
     * 获取市场情报列表
     * @param array $param
     * @return array
     * @throws DbException
     */
    public function getList(array $param): array
    {
        $limit = $param['limit'] ?? 15;
        $title = $param['title'] ?? '';
        $type = $param['type'] ?? '';
        $priority = $param['priority'] ?? '';
        $status = isset($param['status']) && $param['status'] !== '' ? $param['status'] : null;

        $where = [];

        if (!empty($title)) {
            $where[] = ['title', 'like', '%' . $title . '%'];
        }

        if (!empty($type) && $type !== 'all') {
            $where[] = ['type', '=', $type];
        }

        if (!empty($priority) && $priority !== 'all') {
            $where[] = ['priority', '=', $priority];
        }

        if ($status !== null) {
            $where[] = ['status', '=', $status];
        }

        $marketModel = new MarketIntelligence();
        $list = $marketModel->where($where)
            ->order('priority asc, publish_time desc, id desc')
            ->paginate($limit);


        return dataReturn(0, 'success', $list);
    }

    public function getTypeTextAttr($value, $data)
    {
        $types = [
            'general' => '通用',
            'price' => '价格',
            'supply' => '供应',
            'tech' => '技术',
            'policy' => '政策',
        ];
        return $types[$data['type']] ?? '未知';
    }

    /**
     * 添加市场情报
     * @param array $param
     * @return array
     */
    public function addMarketIntelligence(array $param): array
    {
        // 检验完整性
        try {
            validate(MarketIntelligenceValidate::class)->check($param);
        } catch (ValidateException $e) {
            return dataReturn(-1, $e->getError());
        }

        $marketModel = new MarketIntelligence();

        // 检查标题是否重复
        $has = $marketModel->checkUnique([
            'title' => $param['title']
        ])['data'];

        if (!empty($has)) {
            return dataReturn(-2, '市场情报标题已经存在');
        }

        $param['create_time'] = now();
        $param['update_time'] = now();

        // 设置默认值
        $param['type'] = $param['type'] ?? 'general';
        $param['priority'] = $param['priority'] ?? 'medium';
        $param['status'] = $param['status'] ?? 1;

        return $marketModel->insertOne($param);
    }

    /**
     * 编辑市场情报
     * @param array $param
     * @return array
     */
    public function editMarketIntelligence(array $param): array
    {
        // 检验完整性
        try {
            validate(MarketIntelligenceValidate::class)->check($param);
        } catch (ValidateException $e) {
            return dataReturn(-1, $e->getError());
        }

        $marketModel = new MarketIntelligence();

        // 检查标题是否重复（排除当前ID）
        $where[] = ['id', '<>', $param['id']];

        $has = $marketModel->checkUnique($where)['data'];

        if (!empty($has)) {
            return dataReturn(-2, '市场情报标题已经存在');
        }

        $param['update_time'] = now();
        unset($param['expire_time_text']);
        unset($param['is_expired']);
        unset($param['priority_text']);
        unset($param['publish_time']);
        unset($param['publish_time_text']);
        unset($param['type_text']);




        return $marketModel->updateById($param, $param['id']);
    }

    /**
     * 批量更新状态
     * @param array $ids
     * @param int $status
     * @return array
     */
    public function batchUpdateStatus(array $ids, int $status): array
    {
        $marketModel = new MarketIntelligence();
        return $marketModel->updateBatch($ids, ['status' => $status, 'update_time' => now()]);
    }

    /**
     * 获取统计信息
     * @return array
     */
    public function getStatistics(): array
    {
        $marketModel = new MarketIntelligence();

        $total = $marketModel->count();
        $active = $marketModel->where('status', 1)->count();
        $expired = $marketModel->where('expire_time', '<', now())->where('status', 1)->count();

        // 按类型统计
        $typeStats = $marketModel->field('type, count(*) as count')
            ->group('type')
            ->select();

        // 按优先级统计
        $priorityStats = $marketModel->field('priority, count(*) as count')
            ->group('priority')
            ->select();

        return dataReturn(0, 'success', [
            'total' => $total,
            'active' => $active,
            'expired' => $expired,
            'type_stats' => $typeStats,
            'priority_stats' => $priorityStats
        ]);
    }
}