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
namespace addons\groupon;

use app\model\system\AdminNode;
use plugins\Addons;
use utils\SqlTool;

class Plugin extends Addons
{
    // 事件注册
    public static function hooks()
    {
        return [
            'groupon' => [
                '\addons\groupon\subscribe\GrouponSubscribe'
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
            $pid = $adminNodeModel->insertOne(makeMenuItem($vo['pid'], 'groupon', $vo['name'], $vo['path'], $vo['icon'], $vo['is_menu'], $vo['sort']))['data'];
            if (isset($vo['child']) && !empty($vo['child'])) {

                foreach ($vo['child'] as $vo1) {
                    $pid2 = $adminNodeModel->insertOne(makeMenuItem($pid, 'groupon', $vo1['name'], $vo1['path'], $vo1['icon'], $vo1['is_menu'], $vo1['sort']))['data'];
                    if (isset($vo1['child']) && !empty($vo1['child'])) {

                        foreach ($vo1['child'] as $vo2) {
                            $adminNodeModel->insertOne(makeMenuItem($pid2, 'groupon', $vo2['name'], $vo2['path'], $vo2['icon'], $vo2['is_menu'], $vo2['sort']))['data'];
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
            'name' => 'groupon',
            'title' => '拼团',
            'icon' => 'el-icon-s-goods',
            'description' => '拼团',
            'author' => 'NickBai',
            'home_page' => 'https://sparkshop.cn',
            'version' => '1.0.1'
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
                "name" => "拼团活动",
                "path" => "#",
                "icon" => "el-icon-s-goods",
                "is_menu" => 2,
                "sort" => 96,
                "child" => [
                    [
                        "name" => "拼团商品",
                        "path" => "addons/groupon/admin.goods/index",
                        "icon" => "",
                        "is_menu" => 2,
                        "sort" => 98,
                        "child" => [
                            [
                                "name" => "添加",
                                "path" => "addons/groupon/admin.goods/add",
                                "icon" => "",
                                "is_menu" => 1,
                                "sort" => 0
                            ],
                            [
                                "name" => "编辑",
                                "path" => "addons/groupon/admin.goods/edit",
                                "icon" => "",
                                "is_menu" => 1,
                                "sort" => 0
                            ],
                            [
                                "name" => "删除",
                                "path" => "addons/groupon/admin.goods/del",
                                "icon" => "",
                                "is_menu" => 1,
                                "sort" => 0
                            ]
                        ]
                    ],
                    [
                        "name" => "拼团列表",
                        "path" => "addons/groupon/admin.order/index",
                        "icon" => "",
                        "is_menu" => 2,
                        "sort" => 90,
                        "child" => [
                            [
                                "name" => "拼团详情",
                                "path" => "addons/groupon/admin.order/detail",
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