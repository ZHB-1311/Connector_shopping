<?php
// +----------------------------------------------------------------------
// | Logo墙管理服务：四块展示位(热门店铺/热门推荐/品牌专区/首页轮播)统一 CRUD
// +----------------------------------------------------------------------
namespace app\admin\service;

use app\admin\validate\DecorationValidate;
use app\model\system\Decoration;
use think\exception\ValidateException;

class DecorationService
{
    /**
     * 列表：按 position 必选过滤；支持按名称模糊搜；按 sort desc 分页
     */
    public function getList(array $param): array
    {
        $limit    = (int) ($param['limit'] ?? 20);
        $position = (int) ($param['position'] ?? 0);
        $name     = $param['name'] ?? '';

        $where = [];
        if ($position > 0) {
            $where[] = ['position', '=', $position];
        }
        if ($name !== '') {
            $where[] = ['name', 'like', '%' . $name . '%'];
        }

        $model = new Decoration();
        $list  = $model->where($where)->order('sort desc, id desc')->paginate($limit);
        return dataReturn(0, 'success', $list);
    }

    /**
     * 新增一条装修块
     */
    public function addItem(array $param): array
    {
        try {
            validate(DecorationValidate::class)->check($param);
        } catch (ValidateException $e) {
            return dataReturn(-1, $e->getError());
        }

        $data = $this->pick($param);
        $data['create_time'] = time();
        $data['update_time'] = time();
        return (new Decoration())->insertOne($data);
    }

    /**
     * 编辑一条装修块
     */
    public function editItem(array $param): array
    {
        try {
            validate(DecorationValidate::class)->check($param);
        } catch (ValidateException $e) {
            return dataReturn(-1, $e->getError());
        }
        if (empty($param['id'])) {
            return dataReturn(-1, '缺少主键');
        }

        $data = $this->pick($param);
        $data['update_time'] = time();
        return (new Decoration())->updateById($data, (int) $param['id']);
    }

    /**
     * 删除（软硬都行，这里是物理删，量小无妨）
     */
    public function delById($id): array
    {
        return (new Decoration())->delById((int) $id);
    }

    /**
     * 拖拽保存排序：传入 id 顺序数组，下标越小排越前（sort 越大越靠前）
     */
    public function saveSort(array $ids): array
    {
        $model = new Decoration();
        $n = count($ids);
        foreach ($ids as $i => $id) {
            // 越靠前的元素 sort 越大，保证“拖到前面=排前面”
            $model->where('id', (int) $id)->update(['sort' => $n - $i, 'update_time' => time()]);
        }
        return dataReturn(0, '排序已保存');
    }

    /**
     * 从入参抽取可写字段，过滤掉无关键
     */
    private function pick(array $param): array
    {
        return [
            'position'     => (int) ($param['position'] ?? 1),
            'sub_position' => (int) ($param['sub_position'] ?? 2),
            'name'         => (string) ($param['name'] ?? ''),
            'pic_url'      => (string) ($param['pic_url'] ?? ''),
            'target_url'   => (string) ($param['target_url'] ?? ''),
            'sort'         => (int) ($param['sort'] ?? 0),
            'status'       => (int) ($param['status'] ?? 1),
        ];
    }
}
