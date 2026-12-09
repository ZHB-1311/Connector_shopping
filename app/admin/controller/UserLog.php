<?php
// +----------------------------------------------------------------------
// | 用户日志：只读查询购物车 / 下载记录 / 浏览足迹（nshop_tp8_v2）
// +----------------------------------------------------------------------

namespace app\admin\controller;

use think\facade\Db;

class UserLog extends Base
{
    /**
     * index：按 type 返回三类用户行为日志的统一分页入口；只查询、不写入
     * 参数：type=cart|down|footprint，user_id/keyword/goods_id/time[0]/time[1] 可选
     */
    public function index()
    {
        // 从 query/form 读取全部参数（后台 POST 走表单编码）
        $param = input('param.');
        // 取日志类型，非法值兜底为购物车
        $type = (string)($param['type'] ?? 'cart');
        // 只允许三种已知类型，避免拼出未知表
        if (!in_array($type, ['cart', 'down', 'footprint'], true)) {
            // 类型不合法就按购物车处理
            $type = 'cart';
        }
        // 每页条数兜底 20
        $limit = intval($param['limit'] ?? 20);
        // 非正数用默认值，上限 100 防止一次拉太多
        $limit = $limit > 0 ? min($limit, 100) : 20;
        // 当前页兜底 1
        $page = max(1, intval($param['page'] ?? 1));

        // 按类型组装查询对象（含联表、筛选、排序）
        $query = $this->buildQuery($type, $param);
        // 执行分页查询
        $pager = $query->paginate(['list_rows' => $limit, 'page' => $page]);

        // 返回给页面的字段一律放 data 里（request 拦截器只透传 data）
        return jsonReturn(0, 'success', [
            // 当前页数据行
            'list' => $pager->items(),
            // 总条数
            'total' => $pager->total()
        ]);
    }

    /**
     * buildQuery：按日志类型选主表并联用户/商品表，再统一套用筛选条件
     * 三张表的用户字段与时间字段不同，在这里归一化；必须由 index 调用
     */
    private function buildQuery(string $type, array $param)
    {
        // 先按类型分支设置主表、别名、时间表达式与商品ID字段
        if ($type === 'cart') {
            // 购物车主表 sp_cart，用户字段是 user_id，商品自带 title/images/price
            $query = Db::name('cart')->alias('c')
                // 带出用户昵称/手机号/用户名，便于运营识别是谁
                ->field('c.*, u.nickname, u.phone, u.username');
            // 联用户表
            $query->leftJoin('user u', 'u.id = c.user_id');
            // 时间筛选按加购时间
            $timeField = 'c.create_time';
            // 商品ID字段
            $goodsField = 'c.goods_id';
            // 用户ID字段
            $userField = 'c.user_id';
            // 排序主键
            $idField = 'c.id';
        } elseif ($type === 'down') {
            // 下载记录主表 sp_down：用户字段是 uid，且 create_time 存的是 Unix 时间戳字符串
            $downTime = "IF(d.create_time REGEXP '^[0-9]+$', FROM_UNIXTIME(CAST(d.create_time AS UNSIGNED)), d.create_time)";
            // 查询时把时间戳转成可读时间，同时带出用户与商品名称
            $query = Db::name('down')->alias('d')
                ->field("d.*, d.uid AS user_id, {$downTime} AS time_text, u.nickname, u.phone, u.username, g.name AS goods_name")
                // 联用户表
                ->leftJoin('user u', 'u.id = d.uid')
                // 联商品表，pid 就是商品ID
                ->leftJoin('goods g', 'g.id = d.pid');
            // 时间筛选走转换后的表达式（别名不能用于 WHERE）
            $timeField = $downTime;
            // 商品ID字段
            $goodsField = 'd.pid';
            // 用户ID字段
            $userField = 'd.uid';
            // 排序主键
            $idField = 'd.id';
        } else {
            // 浏览历史主表 sp_user_pv：商品详情浏览事件写这里，sp_user_footprint 无调用方故为空表
            $query = Db::name('user_pv')->alias('pv')
                // 带出用户身份、商品名/价格/轮播图，前端取第一张做缩略图
                ->field('pv.*, u.nickname, u.phone, u.username, g.name AS goods_name, g.price AS goods_price, g.slider_image AS goods_image')
                // 联用户表
                ->leftJoin('user u', 'u.id = pv.user_id')
                // 联商品表
                ->leftJoin('goods g', 'g.id = pv.goods_id');
            // 时间筛选按创建时间
            $timeField = 'pv.create_time';
            // 商品ID字段
            $goodsField = 'pv.goods_id';
            // 用户ID字段
            $userField = 'pv.user_id';
            // 排序主键
            $idField = 'pv.id';
        }

        // 传了用户ID才加条件，强转整数避免空串与非数字
        if (!empty($param['user_id'])) {
            // 精确匹配该用户
            $query->where($userField, intval($param['user_id']));
        }

        // 用户关键词：模糊匹配昵称/手机号/用户名三者之一
        if (!empty($param['keyword'])) {
            // 去掉首尾空格，全空格就没必要查
            $kw = trim((string)$param['keyword']);
            // 非空才加条件
            if ($kw !== '') {
                // 必须用闭包包住三个 OR，否则会和外层的 user_id/goods_id 条件串成一大串 OR
                $query->where(function ($q) use ($kw) {
                    // TP8 里 whereOr 传数组会被渲染成 AND，这里必须用标量三参写法
                    $q->where('u.nickname', 'like', '%' . $kw . '%')
                        // 手机号也参与模糊匹配
                        ->whereOr('u.phone', 'like', '%' . $kw . '%')
                        // 用户名也参与模糊匹配
                        ->whereOr('u.username', 'like', '%' . $kw . '%');
                });
            }
        }

        // 传了商品ID才加条件，强转整数
        if (!empty($param['goods_id'])) {
            // 精确匹配该商品
            $query->where($goodsField, intval($param['goods_id']));
        }

        // 时间范围：前端传 time[0] / time[1]
        if (!empty($param['time']) && is_array($param['time']) && count($param['time']) === 2) {
            // 起点时间
            $start = (string)$param['time'][0];
            // 结束时间
            $end = (string)$param['time'][1];
            // 两端都非空才加条件
            if ($start !== '' && $end !== '') {
                // sp_down 的时间是表达式，只能用 whereRaw；其余用普通 between
                if ($type === 'down') {
                    // 参数化绑定，不拼字符串进 SQL
                    $query->whereRaw($timeField . ' BETWEEN ? AND ?', [$start, $end]);
                } else {
                    // 普通 datetime 字段
                    $query->where($timeField, 'between', [$start, $end]);
                }
            }
        }

        // 统一按主键倒序，最新的在前
        $query->order($idField, 'desc');
        // 交回 index 做分页
        return $query;
    }
}
