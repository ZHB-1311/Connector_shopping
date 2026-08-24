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
namespace addons\bargain;

use app\model\system\AdminNode;
use plugins\Addons;
use utils\SqlTool;

class Plugin extends Addons
{
    // 事件注册
    public static function hooks()
    {
        return [
            'bargain' => [
                '\addons\bargain\subscribe\BargainSubscribe'
            ]
        ];
    }

    /**
     * 插件安装方法
     * @return array
     */
    public static function install() : array
    {
        // 写菜单
        $adminNodeModel = new AdminNode();
        $menu = self::getMenu();

        // 菜单最多三级
        foreach ($menu as $vo) {
            $pid = $adminNodeModel->insertOne(makeMenuItem($vo['pid'], 'bargain', $vo['name'], $vo['path'], $vo['icon'], $vo['is_menu'], $vo['sort']))['data'];
            if (isset($vo['child']) && !empty($vo['child'])) {

                foreach ($vo['child'] as $vo1) {
                    $pid2 = $adminNodeModel->insertOne(makeMenuItem($pid, 'bargain', $vo1['name'], $vo1['path'], $vo1['icon'], $vo1['is_menu'], $vo1['sort']))['data'];
                    if (isset($vo1['child']) && !empty($vo1['child'])) {

                        foreach ($vo1['child'] as $vo2) {
                            $adminNodeModel->insertOne(makeMenuItem($pid2, 'bargain', $vo2['name'], $vo2['path'], $vo2['icon'], $vo2['is_menu'], $vo2['sort']))['data'];
                        }
                    }
                }
            }
        }

        return SqlTool::query(__DIR__ . DS . 'data' . DS . 'install.sql');
    }

    /**
     * 插件卸载方法
     * @return array
     */
    public static function uninstall() : array
    {
        return SqlTool::query(__DIR__ . DS . 'data' . DS . 'uninstall.sql');
    }

    /**
     * 插件升级方法
     * @return array
     */
    public static function update() : array
    {
        return SqlTool::query(__DIR__ . DS . 'data' . DS . 'update.sql');
    }

    /**
     * 获取插件名称
     * @return array
     */
    public static function getInfo() : array
    {
        return [
            'name' => 'bargain',
            'title' => '砍价',
            'icon' => 'el-icon-scissors',
            'description' => '砍价管理',
            'author' => 'SparkShop',
            'home_page' => 'https://sparkshop.cn',
            'version' => '1.0.0'
        ];
    }

    /**
     * 获取菜单
     * @return array
     */
    private static function getMenu() : array
    {
        return [
            [
                "pid" => 105,
                "name" => "砍价活动",
                "path" => "#",
                "icon" => "el-icon-scissors",
                "is_menu" => 2,
                "sort" => 89,
                "child" => [
                    [
                        "name" => "砍价商品",
                        "path" => "addons/bargain/admin.goods/index",
                        "icon" => "",
                        "is_menu" => 2,
                        "sort" => 98,
                        "child" => [
                            [
                                "name" => "添加",
                                "path" => "addons/bargain/admin.goods/add",
                                "icon" => "",
                                "is_menu" => 1,
                                "sort" => 0
                            ],
                            [
                                "name" => "编辑",
                                "path" => "addons/bargain/admin.goods/edit",
                                "icon" => "",
                                "is_menu" => 1,
                                "sort" => 0
                            ],
                            [
                                "name" => "删除",
                                "path" => "addons/bargain/admin.goods/del",
                                "icon" => "",
                                "is_menu" => 1,
                                "sort" => 0
                            ]
                        ]
                    ],
                    [
                        "name" => "砍价订单",
                        "path" => "addons/bargain/admin.order/index",
                        "icon" => "",
                        "is_menu" => 2,
                        "sort" => 90,
                        "child" => [
                            [
                                "name" => "详情",
                                "path" => "addons/bargain/admin.order/detail",
                                "icon" => "",
                                "is_menu" => 1,
                                "sort" => 0
                            ]
                        ]
                    ]
                ]
            ]
        ];
    }
}