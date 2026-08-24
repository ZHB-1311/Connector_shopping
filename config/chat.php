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

return [

    // 端口
    'ws_port' => 9172,

    // 是否开启ssl
    'open_ssl' => true,

    // 是否开启自签名 自签名证书需要开启此处
    'is_self_ssl' => true,

    // ssl配置文件
    'context' => [
        'ssl' => [
            'local_cert'  => '/www/server/panel/vhost/cert/test.dzyjzj.com/fullchain.pem',
            'local_pk'    => '/www/server/panel/vhost/cert/test.dzyjzj.com/privkey.pem',
            'verify_peer' => false,
        ]
    ]
];