<?php

namespace app\service;

use app\model\user\Invoice;

class InvoiceService
{
    /**
     * 开票资料列表
     * @param array $param  type: 1普通 2专用；size
     * @param int $uid
     * @return array
     */
    public function getInvoiceList(array $param, int $uid): array
    {
        $type = intval($param['type'] ?? 1);
        $size = intval($param['size'] ?? 10);
        $list = (new Invoice())->where(['uid' => $uid, 'type' => $type])
            ->order('id desc')
            ->paginate($size);
        foreach ($list as $k => $v) {
            $v['ctime'] = date('Y/m/d H:i:s', intval($v['ctime']));
            $list[$k] = $v;
        }
        return dataReturn(0, 'success', $list);
    }

    /**
     * 新增/修改开票资料
     * @param array $param
     * @param int $uid
     * @return array
     */
    public function saveInvoice(array $param, int $uid): array
    {
        $inv = new Invoice();
        $array['uid'] = $uid;

        if (intval($param['stype']) == 1) { // 普通发票
            $array['type'] = 1;
            if (($param['type'] ?? 'enterprise') == 'personal') { // 个人
                $array['vtype'] = 1;
                $array['taitou'] = '个人';
                $array['email'] = $param['email'] ?? '';
            } else { // 企业
                $array['vtype'] = 2;
                $array['taitou'] = $param['title'] ?? '';
                $array['code'] = $param['code'] ?? '';
                $array['email'] = $param['email'] ?? '';
            }
        } else { // 专用发票
            $array['type'] = 2;
            $array['vtype'] = 0;
            $array['taitou'] = $param['title'] ?? '';
            $array['code'] = $param['code'] ?? '';
            $array['address'] = $param['address'] ?? '';
            $array['tel'] = $param['phone'] ?? '';
            $array['bank'] = $param['bank'] ?? '';
            $array['bankno'] = $param['bankAccount'] ?? '';
            $array['email'] = $param['email'] ?? '';
        }

        $id = intval($param['id'] ?? 0);
        if ($id > 0) {
            $inv->updateById($array, $id);
            return dataReturn(0, '修改成功');
        }
        $array['ctime'] = time();
        $inv->insertOne($array);
        return dataReturn(0, '添加成功');
    }

    /**
     * 删除开票资料
     * @param int $id
     * @param int $uid
     * @return array
     */
    public function delInvoice(int $id, int $uid): array
    {
        return (new Invoice())->delByWhere(['id' => $id, 'uid' => $uid]);
    }
}
