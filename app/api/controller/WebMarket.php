<?php
// +----------------------------------------------------------------------
// | 二手市场入口页聚合数据
// | 契约见 docs/prd/二手市场-PRD.md 4.9
// +----------------------------------------------------------------------
namespace app\api\controller;

use app\service\ClearanceService;
use app\service\PurchaseService;
use think\facade\Db;

class WebMarket extends WebBase
{
    /**
     * 入口页聚合：求购数 / 今日新增 / 清仓数 / 最低折扣
     */
    public function summary(PurchaseService $purchaseService)
    {
        $cacheKey = 'market_summary_v1';
        $cached = cache($cacheKey);
        if (is_array($cached)) {
            return json($cached);
        }

        $openCount = 0;
        $todayCount = 0;
        try {
            $openCount = Db::name('purchase')->where('status', PurchaseService::ST_OPEN)->count();
            $start = strtotime(date('Y-m-d'));
            $todayCount = Db::name('purchase')
                ->where('status', PurchaseService::ST_OPEN)
                ->where('creat_time', '>=', (string) $start)
                ->count();
        } catch (\Throwable $e) {
            // 表结构未迁移时降级
        }

        $clearanceCount = 0;
        $lowestRate = 0;
        try {
            $clearanceCount = Db::name('clearance')->alias('c')
                ->join('goods g', 'g.id = c.goods_id')
                ->whereNull('c.deleted_at')
                ->where('c.is_enabled', 1)
                ->where('c.is_show', 1)
                ->where('g.is_del', 2)
                ->where('g.is_show', 1)
                ->where('g.status', 2)
                ->count();
            $lowestRate = (float) Db::name('clearance')->alias('c')
                ->join('goods g', 'g.id = c.goods_id')
                ->whereNull('c.deleted_at')
                ->where('c.is_enabled', 1)
                ->where('c.is_show', 1)
                ->where('g.is_del', 2)
                ->where('g.is_show', 1)
                ->where('g.status', 2)
                ->min('c.discount_rate');
        } catch (\Throwable $e) {
            $clearanceCount = 0;
        }

        $out = dataReturn(0, 'success', [
            'purchase_open' => $openCount,
            'purchase_today' => $todayCount,
            'clearance_count' => $clearanceCount,
            'lowest_rate' => $lowestRate > 0 ? number_format($lowestRate, 4, '.', '') : '',
            'lowest_discount_text' => $lowestRate > 0 ? ClearanceService::discountText($lowestRate) : '',
            'card_fields' => $purchaseService->cardFields(),
            'logged_in' => $this->uid > 0,
        ]);

        cache($cacheKey, $out, 60);
        return json($out);
    }
}
