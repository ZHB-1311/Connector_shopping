<?php

return [
    'server' => [
        'host' => '0.0.0.0',
        'port' => 9501,
        'mode' => defined('SWOOLE_PROCESS') ? SWOOLE_PROCESS : 3,
        'sock_type' => defined('SWOOLE_SOCK_TCP') ? SWOOLE_SOCK_TCP : 1,
        'options' => [
            'pid_file' => runtime_path() . 'swoole.pid',
            'log_file' => runtime_path() . 'swoole.log',
            'daemonize' => false,
            'worker_num' => function_exists('swoole_cpu_num') ? swoole_cpu_num() / 2 : 2,
            'task_worker_num' => 0,
            'enable_coroutine' => true,
            'task_enable_coroutine' => true,
            'max_request' => 1000,
            'heartbeat_check_interval' => 60,
            'heartbeat_idle_time' => 600,
            'open_http_protocol' => true,
            'open_websocket_protocol' => false,
            'package_max_length' => 20 * 1024 * 1024,
            'buffer_output_size' => 10 * 1024 * 1024,
        ],
    ],
    
    'events' => [
   
        'start' => [app\admin\service\TaskHandler::class, 'onStart'],
        'worker_start' => [app\admin\service\TaskHandler::class, 'onWorkerStart'],
        'task' => [app\admin\service\TaskHandler::class, 'onTask'],
        'finish' => [app\admin\service\TaskHandler::class, 'onFinish'],
        'worker_error' => [app\admin\service\TaskHandler::class, 'onWorkerError'],
         'Request'     => [app\admin\service\SwooleServer::class, 'onRequest'], // 添加这行
    ],
];