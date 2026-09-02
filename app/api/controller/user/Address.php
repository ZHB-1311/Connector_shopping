<?php

namespace app\api\controller\user;

use app\admin\service\CityService;
use app\api\controller\Base;
use app\service\AddressService;

class Address extends Base
{
    // 地址列表
    public function index()
    {
        $service = new AddressService();
        return json($service->getUserAddressList($this->user['id']));
    }

    // 默认地址
    public function getDefault()
    {
        $service = new AddressService();
        return json($service->getDefaultAddress($this->user['id']));
    }

    // 新增/编辑地址
    public function detail()
    {
        $post = input('post.');
        $post['user_id'] = $this->user['id'];
        $service = new AddressService();
        if (empty($post['id'])) {
            return json($service->addUserAddress($post, $this->user['id']));
        }
        return json($service->editUserAddress($post, $this->user['id']));
    }

    // 删除地址
    public function del()
    {
        $service = new AddressService();
        return json($service->delUserAddress(input('param.id'), $this->user['id']));
    }

    // 设为默认
    public function setDefault()
    {
        $service = new AddressService();
        return json($service->setDefault(input('param.id'), $this->user['id']));
    }

    // 地区数据
    public function areaList()
    {
        $service = new CityService();
        return json($service->getAreaTree());
    }
}
