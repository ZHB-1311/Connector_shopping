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
use think\facade\Db;

class Log extends Base
{
    /**
     * 操作日志（商家/后台操作留痕）
     * GET/POST 参数：page, limit, keyword
     */
    public function index()
    {
        $param = input('param.', []);
        $page = intval($param['page'] ?? 1);
        $limit = intval($param['limit'] ?? 15);
        $keyword = trim($param['keyword'] ?? '');

        $where = [];
        if ($keyword !== '') {
            $where[] = ['content', 'like', '%' . $keyword . '%'];
        }

        $total = Db::table('sp_seller_log')->where($where)->count();
        $list = Db::table('sp_seller_log')
            ->where($where)
            ->order('id', 'desc')
            ->page($page, $limit)
            ->select()
            ->toArray();

        return jsonReturn(0, 'success', [
            'total' => $total,
            'rows' => $list,
            'page' => $page,
            'limit' => $limit,
        ]);
    }
}