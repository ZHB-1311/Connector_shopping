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
namespace addons\chat\service;

use PHPSocketIO\SocketIO;
use Workerman\MySQL\Connection;
use Workerman\Timer;
use Workerman\Worker;

class ChatServer
{
    public static function start()
    {
        if (config('chat.open_ssl')) {
            $context = config('chat.context');
            if (config('chat.is_self_ssl')) {
                $context['ssl']['allow_self_signed'] = true;
            }

            // PHPSocketIO服务
            $io = new SocketIO(config('chat.ws_port'), $context);
        } else {
            // PHPSocketIO服务
            $io = new SocketIO(config('chat.ws_port'));

        }

        $io->on('workerStart', function() use ($io) {

            global $onlineKeFu, $onlineCustomer, $serviceMap;

            $db = new Connection(env('database.hostname'),
                env('database.hostport', 3306), env('database.username'), env('database.password', ''),
                env('database.database', ''), env('database.CHARSET'));

            // 10分钟一次，检测客服是否离线
            Timer::add(10 * 60, function () use ($db, &$onlineKeFu, &$onlineCustomer, &$serviceMap) {
                $list = $db->select('id,code')->from(env('database.prefix') . 'seller_user')
                    ->where('online_status = 1')->query();

                if (!empty($list)) {
                    foreach ($list as $vo) {
                        if (!isset($onlineKeFu[$vo['code']])) {
                            $sql = 'UPDATE `' . env('database.prefix') . 'seller_user` SET `online_status` = 2 WHERE `id` = ' . $vo['id'];
                            $db->query($sql);

                            unset($onlineKeFu[$vo['code']]);
                        }
                    }
                }
            });

            // 5分钟一次，检测访客是否离线
            Timer::add(5 * 60, function () use ($db, &$onlineCustomer, &$serviceMap) {
                $list = $db->select('id,customer_id,start_time')->from(env('database.prefix') . 'chat_service_log')
                    ->where('status = 1 and start_time > "' . date('Y-m-d') . '"')->query();

                if (!empty($list)) {
                    foreach ($list as $vo) {
                        if (!isset($onlineCustomer[$vo['customer_id']])) {
                            $chatTime = time() - strtotime($vo['start_time']);
                            $sql = 'UPDATE `' . env('database.prefix') . 'chat_service_log` SET `status` = 2,`end_time` = "' . date('Y-m-d H:i:s')
                                . '",`chat_time` = ' . $chatTime . ' WHERE `id` = ' . $vo['id'];
                            $db->query($sql);

                            unset($onlineCustomer[$vo['customer_id']]);
                            if (isset($serviceMap[$vo['customer_id']])) {
                                unset($serviceMap[$vo['customer_id']]);
                            }
                        }
                    }
                }
            });

            $io->on('connection', function ($socket) use ($io, $db, &$onlineKeFu, &$onlineCustomer, &$serviceMap) {
                // 客服登录
                // $socket->on('KEFU_LOGIN', function ($msg) use ($socket, $io, $db, &$onlineKeFu) {
                //     $data = json_decode(urldecode($msg), true);

                //     $onlineKeFu[$data['seller_id']][$data['code']] = $data;
                //     $socket->join($data['code']);
                //     $socket->uid = $data['code'];
                //     $socket->seller_id = $data['seller_id'];
                //     $socket->identity = 'KF';

                //     $db->update(env('database.prefix') . 'seller_user')->cols([
                //         'online_status' => 1
                //     ])->where('id=' . $data['id'])->query();

                //     $io->to($socket->uid)->emit('LOGIN_SUCCESS');
                // });
                
               
        $socket->on('KEFU_LOGIN', function ($msg) use ($socket, $io, $db, &$onlineKeFu) {
    $data = json_decode(urldecode($msg), true);
    
    // 查询管理员信息，role_id=1为总管理员
    $adminInfo = $db->select('id,code,nickname as name,avatar,role_id,status')
        ->from(env('database.prefix').'admin_user')
        ->where('id='.$data['id'].' AND role_id=1 AND status=1') // 只允许总管理员且状态正常
        ->row();
        
    if (empty($adminInfo)) {
        return;
    }
    
    // 更新在线状态
    $onlineKeFu['admin'][$adminInfo['code']] = array_merge($adminInfo, [
        'seller_id' => 'admin',
        'online_status' => 1,
        'last_login_time' => date('Y-m-d H:i:s')
    ]);
    
    $socket->join($adminInfo['code']);
    $socket->uid = $adminInfo['code'];
    $socket->seller_id = 'admin';
    $socket->identity = 'KF';
    
    // 更新最后登录时间
    $db->update(env('database.prefix').'admin_user')
       ->cols(['last_login_time' => date('Y-m-d H:i:s')])
       ->where('id='.$adminInfo['id'])
       ->query();
    
    $io->to($socket->uid)->emit('LOGIN_SUCCESS');
});
                // 访客登录
  $socket->on('CUSTOMER_LOGIN', function ($msg) use ($socket, $io, $db, &$onlineKeFu, &$onlineCustomer, &$serviceMap) {
    $data = json_decode(urldecode($msg), true);
    
    // 获取第一个在线的管理员客服
    $nowOnlineKeFu = $onlineKeFu['admin'] ?? [];
    $kefuInfo = reset($nowOnlineKeFu);
    
    
    if (empty($kefuInfo)) {
        // 使用默认客服信息
        $kefuInfo = [
            'id' => 0,
            'code' => 'system_kefu',
            'name' => '系统客服',
            'avatar' => '/statics/images/logo.png',
            'seller_id' => 'admin'
        ];
    }
    
    
       $ip = $socket->conn->remoteAddress;
       if (!empty($ip)) {
      $ip = explode(":", $ip)[0];
      }

 
    $kefuInfo = Events::customerLogin($ip, $db, $data, $socket, $nowOnlineKeFu);
    
    $onlineCustomer[$data['customer_id']] = $data;
    $serviceMap[$data['customer_id']] = $kefuInfo['code'];
    $io->to($socket->uid)->emit('LOGIN_SUCCESS', $kefuInfo);
});

         
                
 



              $socket->on('C2S', function ($msg) use ($socket, $io, $db, &$onlineKeFu) {


//file_put_contents('/www/wwwroot/test.dzyjzj.com/444.txt',json_encode($onlineKeFu));


                    $data = json_decode(urldecode($msg), true);
                    $data['seller_id'] = 1;
                    $data['create_time'] = date('Y-m-d H:i:s');
                    
                    
                   $data['to_id'] = 'system_kefu';
                   $data['to_name'] ='系统客服';
                   $data['to_avatar'] = '/statics/images/logo.png';
                    
                    
                    
                    $db->insert(env('database.prefix') . 'chat_log')->cols($data)->query();

                    if ($data['to_id']) {
                        $data['time'] = date('Y-m-d H:i', strtotime($data['create_time']));
                        $io->to($data['to_id'])->emit('CHAT', $data);
                    }

                    $io->to($socket->uid)->emit('SEND_SUCCESS');
                });


                // 客服向访客发送消息
                $socket->on('S2C', function ($msg) use ($socket, $io, $db, &$onlineCustomer) {

                    $data = json_decode(urldecode($msg), true);
                    if (isset($data['time'])) {
                        unset($data['time']);
                    }

                    $data['seller_id'] =1;
                    $data['create_time'] = date('Y-m-d H:i:s');
           
                    $data['from_name']= '系统客服';
                    $data['from_avatar'] ='/statics/images/logo.png';
                     
                    
                    
                    
                    $db->insert(env('database.prefix') . 'chat_log')->cols($data)->query();
                    
                   
                    $io->to($data['to_id'])->emit('CHAT', $data);

                    $io->to($socket->uid)->emit('SEND_SUCCESS');
                });
                


                // 断开链接
                $socket->on('disconnect', function () use ($socket, $io, $db, &$onlineKeFu, &$onlineCustomer, &$serviceMap) {
                    if (!isset($socket->uid)) {
                        return;
                    }

                    if ($socket->identity = 'KF' && isset($onlineKeFu[$socket->seller_id][$socket->uid])) {

                        $socket->leave($socket->uid);
                        unset($onlineKeFu[$socket->seller_id][$socket->uid]);
                        return ;
                    }

                    $socket->leave($socket->uid);
                    unset($onlineCustomer[$socket->uid]);

                    // 通知客服访客离线
                    if (isset($serviceMap[$socket->uid])) {
                        $kefuCode = $serviceMap[$socket->uid];
                        unset($serviceMap[$socket->uid]);
                        $io->to($kefuCode)->emit('CUSTOMER_OUT', $socket->uid);

                        // 删除当前的服务数据
                        $info = $db->select('id,service_log_id')->from(env('database.prefix') . 'chat_now_service')
                            ->where("customer_id= '" . $socket->uid . "' ")->row();

                        if (!empty($info)) {
                            $db->delete(env('database.prefix') . 'chat_now_service')->where('id=' . $info['id'])->query();

                            // 维护服务日志
                            $logInfo = $db->select('start_time')->from(env('database.prefix') . 'chat_service_log')
                                ->where('`id` = ' . $info['service_log_id'])->row();

                            $db->update(env('database.prefix') . 'chat_service_log')->cols([
                                'end_time' => date('Y-m-d H:i:s'),
                                'chat_time' => time() - strtotime($logInfo['start_time']),
                                'status' => 2
                            ])->where('id=' . $info['service_log_id'])->query();
                        }
                    }

                    // 设置访客离线
                    $db->update(env('database.prefix') . 'chat_customer')->cols([
                        'online_status' => 0
                    ])->where('customer_id="' . $socket->uid . '"')->query();

                });
            });
        });

        Worker::runAll();
    }
    
}