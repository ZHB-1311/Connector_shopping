<?php
// +----------------------------------------------------------------------
// | 热销品牌（前台公开接口）—— 独立于商品品牌 sp_goods_brands，数据来自 sp_hot_brand
// | 页面：frontend/web/pages/store/type.vue；品牌点击直达 sp_hot_brand.link 外链
// +----------------------------------------------------------------------
namespace app\api\controller;

use think\facade\Db;

class WebHotBrand extends WebBase
{
    /**
     * 初始化：品牌目录 index 为公开只读数据（/store/type 页头统计由 SSR 直接取数），
     * 跳过父类 antiScrape 的 token 校验；其余接口（如 detail）仍走父类保护。
     */
    public function initialize()
    {
        if ($this->request->action() === 'index') {
            // 仅做跨域与 JSON 体合并，不再校验反爬 token，避免线上缺 secret 时全站 403
            crossDomain();
            $this->mergeJsonBody();
            return;
        }
        parent::initialize();
    }

    /**
     * 品牌目录：字母索引 + 按首字母分组的品牌（只给 id/name/link，简介不进列表）
     */
    public function index()
    {
        $rows = Db::name('hot_brand')
            ->field('id,name,code,link,logo')
            ->where('status', 1)
            ->order('code asc, name asc')
            ->select()
            ->toArray();

        $alist = [];
        foreach ($rows as $r) {
            $letter = strtoupper(substr((string) $r['code'], 0, 1));
            $alist[$letter][] = [
                'id'   => intval($r['id']),
                'name' => $r['name'],
                'link' => $r['link'],
                'logo' => $r['logo'],
            ];
        }

        $letters = [];
        foreach (range('A', 'Z') as $l) {
            if (!empty($alist[$l])) {
                $letters[] = $l;
            }
        }
        if (!empty($alist['#'])) {
            $letters[] = '#'; // 数字/中文开头的公司放最后
        }

        // 热门推荐：卡片只展示 logo 图不显示名字，所以只取有图的品牌；90 条 = 3 页 × 30
        $hot = Db::name('hot_brand')
            ->field('id,name,link,logo')
            ->where('status', 1)
            ->where('logo', '<>', '')
            ->order('sort desc, id asc')
            ->limit(90)
            ->select()
            ->toArray();

        return json(dataReturn(0, 'success', [
            'total'   => count($rows),
            'letters' => $letters,
            'alist'   => $alist,
            'hot'     => $hot,
        ]));
    }

    /**
     * 单个品牌的公司简介（列表不含简介，避免首屏多出 ~2MB；将来做悬停卡/弹窗用）
     */
    public function detail()
    {
        $id  = intval($this->param('id', 0));
        $row = Db::name('hot_brand')
            ->field('id,name,code,summary,link,logo')
            ->where('id', $id)
            ->where('status', 1)
            ->find();
        if (!$row) {
            return json(dataReturn(404, '品牌不存在'));
        }
        return json(dataReturn(0, 'success', $row));
    }
}