<?php
// +----------------------------------------------------------------------
// | 宣传栏（新款商品）前台数据
// +----------------------------------------------------------------------

namespace app\service;

use think\facade\Db;

class PromoService
{
    /** 列表缓存秒数 */
    public const CACHE_TTL = 300;

    /**
     * 新款商品列表
     * 口径：只按 sp_goods.is_new = 1，不叠加其它上下架/删除条件
     */
    public static function newGoods(array $param = []): array
    {
        $page = max(1, intval($param['page'] ?? 1));
        $limit = intval($param['limit'] ?? 60);
        if ($limit <= 0) {
            $limit = 60;
        }
        if ($limit > 100) {
            $limit = 100;
        }

        $viewer = goods_viewer_is_staff() ? 's' : 'n';
        $cacheKey = 'promo_new_' . cateCacheVer() . '_' . $page . '_' . $limit . '_' . $viewer;
        $cached = cache($cacheKey);
        if (is_array($cached)) {
            return $cached;
        }

        $total = (int) Db::name('goods')->where('is_new', 1)->count();
        $rows = Db::name('goods')
            ->where('is_new', 1)
            ->order('id', 'desc')
            ->page($page, $limit)
            ->field('id,name,sku,logoimg,slider_image,price,listprice,bzs,bzdw,brand_id')
            ->select()
            ->toArray();

        $out = dataReturn(0, 'success', [
            'total' => $total,
            'page' => $page,
            'limit' => $limit,
            'has_more' => $page * $limit < $total,
            'list' => self::formatList($rows),
        ]);
        cache($cacheKey, $out, self::CACHE_TTL);

        return $out;
    }

    /**
     * 商品行 → 卡片数据
     */
    private static function formatList(array $rows): array
    {
        if (!$rows) {
            return [];
        }

        $base = getConfByType('base');
        $rate = floatval($base['price10000'] ?? 0);
        if ($rate <= 0) {
            $rate = 1;
        }

        $brandIds = [];
        foreach ($rows as $row) {
            $bid = intval($row['brand_id'] ?? 0);
            if ($bid > 0) {
                $brandIds[$bid] = $bid;
            }
        }
        $brandMap = $brandIds
            ? Db::name('goods_brands')->whereIn('id', array_values($brandIds))->column('name', 'id')
            : [];

        $list = [];
        foreach ($rows as $row) {
            $price = self::cardPrice($row, $rate);
            $bzs = intval($row['bzs'] ?? 0);
            $bzdw = trim((string) ($row['bzdw'] ?? ''));
            $pack = ($bzs > 0 && $bzdw !== '' && $bzdw !== '--' && $bzdw !== '-')
                ? $bzs . '个/' . $bzdw
                : '';
            $brandId = intval($row['brand_id'] ?? 0);

            $list[] = [
                'id' => intval($row['id']),
                'name' => (string) $row['name'],
                'sku' => (string) ($row['sku'] ?? ''),
                'pic' => goods_display_img($row['logoimg'] ?? '', $row['slider_image'] ?? ''),
                'price' => $price['price'],
                'price_text' => $price['price_text'],
                'bzs' => $bzs,
                'bzdw' => $bzdw,
                'pack_text' => $pack,
                'brand_id' => $brandId,
                'brand_name' => (string) ($brandMap[$brandId] ?? ''),
                'is_new' => 1,
                'href' => '/goods/' . intval($row['id']),
            ];
        }

        return $list;
    }

    /**
     * 卡片价：梯度里最后一个有价档，否则 售价 × price10000；都为 0 视为面议
     */
    private static function cardPrice(array $row, float $rate): array
    {
        $highest = 0.0;
        $listprice = $row['listprice'] ?? '';
        if (is_string($listprice)) {
            $listprice = json_decode($listprice, true);
        }
        if (is_array($listprice)) {
            foreach ($listprice as $tier) {
                $p = floatval($tier['price'] ?? 0);
                if ($p > 0) {
                    $highest = $p;
                }
            }
        }
        if ($highest <= 0) {
            $highest = floatval($row['price'] ?? 0) * $rate;
        }
        if ($highest <= 0) {
            return ['price' => 0, 'price_text' => '面议'];
        }

        $text = rtrim(rtrim(sprintf('%.3f', $highest), '0'), '.');

        return ['price' => $text, 'price_text' => $text];
    }
}
