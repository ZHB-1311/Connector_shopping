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
use app\admin\service\NoticeService;

class Notice extends Base
{
    /**
     * 平台后台「待办提醒」聚合
     */
    public function index(NoticeService $service)
    {
        return json($service->getNotice());
    }
}
