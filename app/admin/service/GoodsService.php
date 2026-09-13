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
namespace app\admin\service;

use addons\vip\model\VipGoods;
use app\model\goods\Goods;
use app\model\goods\Goods as GoodsModel;
use app\model\goods\GoodsAttr;
use app\model\goods\GoodsAttrTpl;
use app\model\goods\GoodsBrands;
use app\model\goods\GoodsCate;
use app\model\goods\GoodsCateRelation;
use app\model\goods\GoodsContent;
use app\model\goods\GoodsRule;
use app\model\goods\GoodsRuleExtend;
use app\model\goods\GoodsRuleTpl;
use app\model\goods\GoodsRuleItem;
use app\model\goods\GoodsRuleValue;
use app\model\goods\GoodsRuleValues;
use app\model\seller\Seller;
use app\model\system\ShippingTemplates;
use app\model\user\UserLabel;
use Exception;
use PhpOffice\PhpSpreadsheet\Cell\DataType;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Style\NumberFormat;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use think\db\exception\DbException;
use think\facade\Db;
use think\facade\Filesystem;
use think\facade\Log;
use think\Model;
use ZipArchive;
use setasign\Fpdi\Tcpdf\Fpdi;

class GoodsService
{
    /**
     * 商品列表
     * @param array $param
     * @return array
     * @throws DbException
     */
    public function getList(array $param): array
    {
        $limit = $param['limit'];
        $name = trim($param['name']);
        $sku = trim($param['sku']) ?? '';
        $glm = trim($param['glm']) ?? '';
        $sellerName = trim($param['seller_name'] ?? '');
        $cateId = $param['cate_id'];
        $type = $param['tab_type'];
        $isbrand = isset($param['isbrand']) ? $param['isbrand'] : 0;
        $isxian = isset($param['isxian']) ? $param['isxian'] : 0;
        $goodsType = $param['type'] ?? 1;
        $start_time=$param['start_time']??'';
        $end_time=$param['end_time']??'';
        $goodsCateRelation = new goodsCateRelation();

        $sort = $param['sort']??0;

        $where = [];


        if (!empty($name)) {
            $where[] = ['name', 'like', '%' . $name . '%'];
        }
        if (!empty($sku)) {
            $where[] = ['sku', 'like', '%' . $sku . '%'];
        }
        if (!empty($glm)) {
            $where[] = ['glm', 'like', '%' . $glm . '%'];
        }
        // 按商户名称模糊筛选：先查商户 id 集合，再过滤商品
        if (!empty($sellerName)) {
            $sellerIds = (new Seller())->where('name', 'like', '%' . $sellerName . '%')->column('id');
            $where[] = ['seller_id', 'in', empty($sellerIds) ? [-1] : $sellerIds];
        }

        if (!empty($goodsType)) {
            $where[] = ['type', '=', $goodsType];
        }

        if (!empty($param['seller_id'])) {
            $where[] = ['seller_id', '=', $param['seller_id']];
        }
        if ($isbrand == 0) {
            $where[] = ['isbrand', '=', 0];
        } else {
            $where[] = ['isbrand', '=', 1];
        }

        if ($isxian == 0) {
            $where[] = ['isxian', '=', 0];
        } else {
            $where[] = ['isxian', '=', 1];
        }

        // 添加时间范围筛选
        if (!empty($start_time) && !empty($end_time)) {
            // 如果提供了开始时间和结束时间
            $where[] = ['create_time', '>=', $start_time . ' 00:00:00'];
            $where[] = ['create_time', '<=', $end_time . ' 23:59:59'];
        } elseif (!empty($start_time)) {
            // 如果只提供了开始时间
            $where[] = ['create_time', '>=', $start_time . ' 00:00:00'];
        } elseif (!empty($end_time)) {
            // 如果只提供了结束时间
            $where[] = ['create_time', '<=', $end_time . ' 23:59:59'];
        }


        if (!empty($cateId)) {
            $goodsIdsList = $goodsCateRelation->getAllList(['cate_id' => $cateId])['data'];
            if (!empty($goodsIdsList)) {
                $goodsIds = [];
                foreach ($goodsIdsList as $vo) {
                    $goodsIds[] = $vo['goods_id'];
                }

                $where[] = ['id', 'in', array_unique($goodsIds)];
            }
        }

        if ($type == 2) {  // 销售中
            $where[] = ['is_show', '=', 1];
            $where[] = ['is_del', '=', 2];
            $where[] = ['status', '=', 2];
            $where[] = ['is_open', '=', 0];
            $where[] = ['isc', '=', 0];
        } else if ($type == 3) {  // 仓库中
            $where[] = ['is_show', '=', 2];
            $where[] = ['is_del', '=', 2];
            $where[] = ['status', '=', 2];
            $where[] = ['is_open', '=', 0];
        } else if ($type == 4) { //预警
            $where[] = ['is_del', '=', 2];
            $where[] = ['is_show', '=', 1];
            $where[] = ['stock', '<', 10]; // todo 预警动态
            $where[] = ['status', '=', 2];
            $where[] = ['is_open', '=', 0];
        } else if ($type == 5) { //回收站
            $where[] = ['is_del', '=', 1];
            $where[] = ['is_open', '=', 0];
        } else if ($type == 6) { //待审核
            $where[] = ['is_del', '=', 2];
            $where[] = ['status', '=', 1];
            $where[] = ['is_open', '=', 0];
        } else if ($type == 7) {  //审核未通过
            $where[] = ['is_del', '=', 2];
            $where[] = ['status', '=', 3];
            $where[] = ['is_open', '=', 0];
        }else if ($type == 8) {  //曝光
            $where[] = ['is_del', '=', 2];
            $where[] = ['is_open', '=', 1];
        }else if ($type == 9) {  //曝光
            $where[] = ['is_del', '=', 2];
            $where[] = ['isc', '=', 1];
        }else if ($type == 10) {  //批发
            $where[] = ['is_del', '=', 2];
            $where[] = ['is_wholesale', '=', 1];
        }
        
        

  

        $goodsModel = new Goods();
        $goodsCateModel = new goodsCate();
        $goodsBrandsModel = new goodsBrands();
        $hasVip = hasInstalled('vip');
        $sellerModel = new Seller();

        if($sort == 1 ){
            $od =  'id desc';
        }else if($sort == 2 ){
            $od =  'id asc';
        }else{
            $od =  'update_time desc, sort desc,id desc';
        }

        $list = $goodsModel->where($where)->order($od)->paginate($limit)->each(function ($item) use ($goodsCateRelation, $goodsCateModel, $hasVip, $sellerModel, $goodsBrandsModel) {
           $gid =  GoodsRuleValue::where('goods_id',$item->id)->value('id');
            if($gid  > 0){
            $item->fl = 1;
            }else{
            $item->fl=0;
            }
            $cateList = $goodsCateRelation->where('goods_id', $item->id)->select();
            $cateIds = [];
            foreach ($cateList as $vo) {
                $cateIds[] = $vo['cate_id'];
            }

            $cateInfo = $goodsCateModel->whereIn('id', $cateIds)->column('name');
            $pid = $goodsCateModel->whereIn('id', $cateIds)->column('pid');


            $item->cate = implode(',', $cateInfo);
            if(count($cateInfo) < 1  ){
                $item->color =1;
            }else{
                $item->color =0;
            }
            $item->cate = implode(',', $cateInfo);

            // 是否设置了付费会员价
            $item->vip = 2;
            if ($hasVip) {
                $has = (new VipGoods())->where('goods_id', $item->id)->count('id');
                $item->vip = $has > 0 ? 1 : 2;
            }
            if ($item->seller_id === 0) {
                $item->seller_name = '自营';
            } else {
                // 所属商户
                $item->seller_name = @$sellerModel->where('id', $item->seller_id)->find()['name'];

                if ($item->brand_id) {
                    $item->brand = @$goodsBrandsModel->where('id', $item->brand_id)->find()['name'];
                }


                return $item;

            }


        });


        return dataReturn(0, 'success', [
            'list' => $list,
            'goodsNum' => $this->censusNum($goodsModel)
        ]);
    }

    private function censusNum(Goods $goodsModel)
    {

        $goodsModel = new Goods();
        // 正在销售的数量

        $where[] = ['is_show', '=', 1];
        $where[] = ['is_del', '=', 2];
        $where[] = ['status', '=', 2];

        $sellNum = $goodsModel->where($where)->count('id');

        // 库存中的数量
        $where = [];

        $where[] = ['is_show', '=', 2];
        $where[] = ['is_del', '=', 2];
        $where[] = ['status', '=', 2];
        $storeNum = $goodsModel->where($where)->count('id');

        // 警告的数量
        $where = [];

        $where[] = ['is_del', '=', 2];
        $where[] = ['is_show', '=', 1];
        $where[] = ['stock', '<', 10]; // todo 预警动态
        $where[] = ['status', '=', 2];
        $warningNum = $goodsModel->where($where)->count('id');

        // 回收站中的数量
        $where = [];

        $where[] = ['is_del', '=', 1];
        $delNum = $goodsModel->where($where)->count('id');

        // 审核中的数量
        $where = [];

        $where[] = ['status', '=', 1];
        $where[] = ['is_del', '=', 2];
        $checkNum = $goodsModel->where($where)->count('id');

        // 审核拒绝的数量
        $where = [];

        $where[] = ['status', '=', 3];
        $where[] = ['is_del', '=', 2];
        $denyNum = $goodsModel->where($where)->count('id');

        //曝光
        $where = [];

        // $where[] = ['status', '=', 2];
        // $where[] = ['is_open', '=', 1];
        // $bgNum = $goodsModel->where($where)->count('id');
        
                     $where[] = ['is_del', '=', 2];
        $where[] = ['is_open', '=', 1];
        $bgNum = $goodsModel->where($where)->count('id');


        $where = [];

        // $where[] = ['status', '=', 2];
        // $where[] = ['isc', '=', 1];
        // $bg1Num = $goodsModel->where($where)->count('id');
        
                      $where[] = ['is_del', '=', 2];
        $where[] = ['isc', '=', 1];
        $bg1Num = $goodsModel->where($where)->count('id');

        $where = [];

        $where[] = ['status', '=', 2];
        $where[] = ['is_wholesale', '=', 1];
        $wNum = $goodsModel->where($where)->count('id');

        return compact('sellNum', 'storeNum', 'warningNum', 'delNum', 'checkNum', 'denyNum','bgNum','bg1Num','wNum');


    }

    /**
     * 添加商品
     * @param array $param
     * @param string $mode
     * @return array
     */
    public function addGoods(array $param, string $mode, $isxian = 0, $isbrand = 0): array
    {
        $res = $this->checkParam($param, $mode);
        if ($res['code'] != 0) {
            return $res;
        }


        Db::startTrans();
        try {

            $res = $this->goodsTemplate($param, $mode, $isxian, $isbrand);


            if ($res['code'] != 0) {
                Db::rollback();
                return $res;
            }

            Db::commit();
        } catch (Exception $e) {

            Db::rollback();
            return dataReturn(-1, $e->getMessage());
        }


        return dataReturn(0, '添加成功');
    }

    /**
     * 检测资源的合法性
     * @param array $param
     * @param string $mode
     * @return array
     */
    private function checkParam(array $param, string $mode): array
    {
        if (empty($param['cate_id'])) {
            return dataReturn(-1, "请选择商品分类", 1);
        }

        if (empty($param['name'])) {
            return dataReturn(-2, "请输入商品名称", 1);
        }


//        if (empty($param['slider_image'])) {
//            return dataReturn(-4, "请选择商品图", 1);
//        }



        if ($param['freight'] == 1 && trim($param['postage']) == '') {
            return dataReturn(-8, "请输入有效的邮费", 4);
        }

        // 商品参数校验
        if (!empty($param['attr_tpl_id']) || (isset($param['attr_item']) && !empty(array_filter($param['attr_item'])))) {

            if (count($param['attr_item']) != count(array_filter($param['attr_item']))) {
                return dataReturn(-9, "商品参数名存在空值，请认真检查", 5);
            }

            if (count($param['attr_value']) != count(array_filter($param['attr_value']))) {
                return dataReturn(-10, "商品参数值存在空值，请认真检查", 5);
            }
        }




        return dataReturn(0);
    }

    /**
     * 处理业务逻辑
     * @param array $param
     * @param string $mode
     * @return array
     */
    private function goodsTemplate(array $param, string $mode, $isxian, $isbrand): array
    {
        $res = $this->dealBase($param, $mode, $isxian, $isbrand);


        if ($res['code'] != 0) {
            return $res;
        }

        if ($mode == 'edit') {
            $param['goods_id'] = $param['id'];
        } else {
            $param['goods_id'] = $res['data'];
        }

        // 处理规格
        $res = $this->dealRule($param, $mode);

        if ($res['code'] != 0) {
            return $res;
        }

        // 处理内容
        $res = $this->dealContent($param, $mode);
        if ($res['code'] != 0) {
            return $res;
        }

        // 处理物流
        $res = $this->dealExpress($param);
        if ($res['code'] != 0) {
            return $res;
        }

        // 处理其他
        $res = $this->dealOther($param, $mode);
        if ($res['code'] != 0) {
            return $res;
        }

        return dataReturn(0, "添加成功");
    }

    /**
     * 处理基础信息
     * @param array $param
     * @param string $mode
     * @return array
     */
    private function dealBase(array $param, string $mode, $isxian, $isbrand): array
    {
        $goodsModel = new Goods();


        if (isset($param['sku'])) {
            $param['code'] = getEnFirstChars($param['sku']);
        } else {
            $param['code'] = '';
        }


        if (isset($param['rsku'])) {
            $rsku = '|' . str_replace("\n", '|', $param['rsku']) . '|';
        } else {
            $rsku = '';
        }


        $baseParam = [
            'type' => $param['type'],
            'name' => $param['name'],
            'sub_name' => $param['sub_name'],
            'sku' => $param['sku'] ?? '',
            'bzfs' => $param['bzfs'] ?? '',
            'caizhi' => $param['caizhi'] ?? '',
            'osku' => $param['osku'] ?? '',
            'cate_id' => 0, // 新版本启用
            'brand_id' => $param['brand_id'],
            'unit' => 'PCS',
            'slider_image' => json_encode($param['slider_image'], JSON_UNESCAPED_SLASHES),
            'img3dlist' => json_encode($param['img3dlist'], JSON_UNESCAPED_SLASHES),
            'video_src' => $param['video_src'],
            'is_show' => $param['is_show'],
            'gid' => isset($param['gid']) ? $param['gid'] : 0,
            'rsku' => $rsku,
            'logoimg' => $param['logoimg'] ?? '',
            'epdf' => $param['epdf'] ?? '',
            'ppdf' => $param['ppdf'] ?? '',
            'img2d' => $param['img2d'] ?? '',
            'img3d' => $param['img3d'] ?? '',
            'sgsimg' => $param['sgsimg'] ?? '',
            'comimg' => $param['comimg'] ?? '',
            'seller_id' => $param['seller_id'] ?? 0,
            'status' => 2,
            'create_time' => now(),
            'listprice' => json_encode($param['listprice'] ?? []),
            'pin' => json_encode($param['pin'] ?? []),
            'isxian' => $isxian ?? 0,
            'price' =>  $param['price'] ?? 0,
            'highest_price' => $param['highest_price'] ?? 0,
            'isbrand' => $isbrand ?? 0,
            'bzs' => $param['bzs'] ?? '',
            'moq' => $param['moq'] ?? '',
            'bzdw' => $param['bzdw'] ?? '',
            'glm' => $param['glm'] ?? '',
            'shudi' => $param['shudi'] ?? 0,
            'zhekou' => $param['zhekou'] ?? 1,
            'stock' => $param['stock']??0,
            'cost_price' => $param['cost_price'],
            'original_price' => $param['original_price'],
            'spu' => $param['spu']??0,
            'weight' => $param['weight']??0,
            'volume' => $param['volume']??0,
            'scmoq' => $param['scmoq']??0,
            'sales' => $param['sales']??0,
            'views' => $param['views']??0,




        ];

        // 处理Logo图片水印
        if (!empty($param['slider_image'][0])) {

            $this->addWatermarkToFile($param['slider_image'][0]);
            $pathInfo = pathinfo($param['slider_image'][0]);
            $newFilePath = $pathInfo['dirname'] . '/' . $pathInfo['filename'] . '_watermark.' . $pathInfo['extension'];


            $baseParam['logoimg'] =   $newFilePath;


        }

        // 专门处理 epdf 文件水印 - 新增这部分
        if ( !empty($param['ppdf'])) {

            $pathInfo = pathinfo($param['ppdf']);
            $newFilePath = $pathInfo['dirname'] . '/' . $pathInfo['filename'] . '_watermark.' . $pathInfo['extension'];


            // 拷贝原图
            copy($this->convertToLocalPath($param['ppdf']), $this->convertToLocalPath($newFilePath));


            $this->addWatermarkToFile($this->convertToLocalPath($newFilePath));




            $baseParam['epdf'] = $newFilePath;

        }


        if ($mode == 'edit') {

        // 前端未提交批量价格时，按全局默认(今日/历史最高价)+商品字段联动重算 listprice
        if (empty($param['listprice'])) {
            $baseParam['listprice'] = json_encode(dataPrice([
                'price' => $baseParam['price'] ?? 0,
                'highest_price' => $baseParam['highest_price'] ?? 0
            ]), JSON_UNESCAPED_UNICODE);
        }
        $baseParam['highest_price'] = $baseParam['highest_price'] ?? 0;

            (new goodsCateRelation())->where('goods_id', $param['id'])->delete();

            unset($baseParam['create_time']);
            $baseParam['update_time'] = now();
            $isCopy =  $goodsModel->where('id',$param['id'])->value('is_copy');
            if($isCopy == 1){
                $baseParam['is_edit'] = 1;
            }
            $res = $goodsModel->updateById($baseParam, $param['id']);
            $goodsId = $param['id'];




        } else {








            $res = $goodsModel->insertOne($baseParam);

            $goodsId = $res['data'];
        }

        // 处理商品关联的分类
        $cateMap = [];
        foreach ($param['cate_id'] as $vo) {

            if (count($vo) < 2) {
                //return dataReturn(-11, '商品必须添加在二级分类下');
                $vo[1] = $vo[0];
                $vo[0] = 0;
            }

            $seller_id = $param['seller_id'] ?? 0;

            $cateMap[] = [
                'goods_id' => $goodsId,
                'cate_id' => $vo[1],
                'cate_pid' => $vo[0],
                'create_time' => now(),
                'seller_id' => $seller_id,
            ];

        }

        (new goodsCateRelation())->insertAll($cateMap);
        return $res;
    }

    /**
     * 处理规则数据
     * @param array $param
     * @param string $mode
     * @return array
     */
    // private function dealRule(array $param, string $mode): array
    // {
    //     $value = new GoodsRuleValue();
    //     $values = new GoodsRuleValues();
    //     $items = new GoodsRuleItem();
    //     $tpl = new GoodsRuleTpl();

    //     $ids = $param['rule_ids'];
    //     $goodsId = $param['goods_id'] ?? $param['id'];

    //     if (!empty($ids)) {
    //         // 获取所有val_id对应的rule_tpl_id
    //         $valIds = array_column($ids, 'id');
    //         $valInfos = $values->field('id, rule_tpl_id, rule_item_id')
    //             ->whereIn('id', $valIds)
    //             ->select()
    //             ->toArray();



    //         $valInfoMap = array_column($valInfos, null, 'id');

    //         // 准备要插入的数据
    //         $addData = [];
    //         $newItemIds = []; // 记录新的item_id集合
    //         foreach ($ids as $v) {


    //             if (isset($valInfoMap[$v['id']])) {
    //                 $val = $valInfoMap[$v['id']];
    //                 $cid =  $tpl->where('id',$val['rule_tpl_id'])->value('cid');

    //                 $addData[] = [
    //                     'seller_id' => $param['seller_id']??0,
    //                     'brand_id' => $param['brand_id'],
    //                     'category_id' => $cid?$cid:$param['cate_id'][0][0],
    //                     'goods_id' => $goodsId,
    //                     'tpl_id' => $val['rule_tpl_id'],
    //                     'item_id' => $val['rule_item_id'],
    //                     'val_id' => $v['id'],
    //                     'val_name' => $v['name']
    //                 ];

    //                 // 记录新的item_id
    //                 $newItemIds[] = $val['rule_item_id'];
    //             }
    //         }

    //         if ($mode == 'add') {
    //             // 初次添加，直接插入所有数据
    //             if (!empty($addData)) {
    //                 $res = $value->insertAll($addData);
    //             }
    //         } elseif ($mode == 'edit') {
    //             // 编辑模式，先删除再插入
    //             // 获取当前商品已有的所有记录
    //             $existingRecords = $value->where(['goods_id' => $goodsId])->select()->toArray();
    //             $existingValIds = array_column($existingRecords, 'val_id');
    //             $existingItemIds = array_column($existingRecords, 'item_id');

    //             $newValIds = array_column($ids, 'id');
    //             $tplid = $value->where(['goods_id' => $goodsId])->value('tpl_id');

    //             if($tplid !== $param['gid']) {
    //                 $value->where(['goods_id' => $goodsId, 'tpl_id' => $tplid])->delete();
    //             }

    //             // 删除不再需要的数据：根据val_id删除
    //             $valIdsToDelete = array_diff($existingValIds, $newValIds);
    //             if (!empty($valIdsToDelete)) {
    //                 $value->where(['goods_id' => $goodsId])
    //                     ->whereIn('val_id', $valIdsToDelete)
    //                     ->delete();
    //             }

    //             // 删除不再需要的数据：根据item_id删除（item里id找不到的）
    //             $itemIdsToDelete = array_diff($existingItemIds, $newItemIds);
    //             if (!empty($itemIdsToDelete)) {
    //                 $value->where(['goods_id' => $goodsId])
    //                     ->whereIn('item_id', $itemIdsToDelete)
    //                     ->delete();
    //             }

    //             // 插入新数据（只插入不存在的）
    //             if (!empty($addData)) {
    //                 // 重新获取删除后的现有记录
    //                 $existingValIds = $value->where(['goods_id' => $goodsId])->column('val_id');
    //                 $filteredAddData = array_filter($addData, function($item) use ($existingValIds) {
    //                     return !in_array($item['val_id'], $existingValIds);
    //                 });

    //                 if (!empty($filteredAddData)) {
    //                     $value->insertAll($filteredAddData);
    //                 }
    //             }
    //         }
    //     }

    //     return dataReturn(0);
    // }
    
    
    private function dealRule(array $param, string $mode): array
{
    $value = new GoodsRuleValue();
    $values = new GoodsRuleValues();
    $items = new GoodsRuleItem();
    $tpl = new GoodsRuleTpl();

    $ids = $param['rule_ids'];
    $goodsId = $param['goods_id'] ?? $param['id'];

    if ($mode == 'add') {
        // 初次添加模式
        if (!empty($ids)) {
            $valIds = array_column($ids, 'id');
            $valInfos = $values->field('id, rule_tpl_id, rule_item_id')
                ->whereIn('id', $valIds)
                ->select()
                ->toArray();

            $valInfoMap = array_column($valInfos, null, 'id');

            $addData = [];
            foreach ($ids as $v) {
                if (isset($valInfoMap[$v['id']])) {
                    $val = $valInfoMap[$v['id']];
                    $cid = $tpl->where('id', $val['rule_tpl_id'])->value('cid');

                    $addData[] = [
                        'seller_id' => $param['seller_id'] ?? 0,
                        'brand_id' => $param['brand_id'],
                        'category_id' => $cid ? $cid : $param['cate_id'][0][0],
                        'goods_id' => $goodsId,
                        'tpl_id' => $val['rule_tpl_id'],
                        'item_id' => $val['rule_item_id'],
                        'val_id' => $v['id'],
                        'val_name' => $v['name']
                    ];
                }
            }

            if (!empty($addData)) {
                $value->insertAll($addData);
            }
        }
    } elseif ($mode == 'edit') {
        // 编辑模式
        // 获取当前商品已有的所有记录
        $existingRecords = $value->where(['goods_id' => $goodsId])->select()->toArray();
        $existingValIds = array_column($existingRecords, 'val_id');
        $existingItemIds = array_column($existingRecords, 'item_id');

        $newValIds = array_column($ids, 'id');
        $tplid = $value->where(['goods_id' => $goodsId])->value('tpl_id');

        // 如果模板ID变更，删除旧模板数据
        if ($tplid !== $param['gid']) {
            $value->where(['goods_id' => $goodsId, 'tpl_id' => $tplid])->delete();
        }

        if (!empty($ids)) {
            // 有选择：正常处理删除和插入
            // 获取所有val_id对应的rule_tpl_id
            $valIds = array_column($ids, 'id');
            $valInfos = $values->field('id, rule_tpl_id, rule_item_id')
                ->whereIn('id', $valIds)
                ->select()
                ->toArray();

            $valInfoMap = array_column($valInfos, null, 'id');

            $addData = [];
            $newItemIds = [];
            foreach ($ids as $v) {
                if (isset($valInfoMap[$v['id']])) {
                    $val = $valInfoMap[$v['id']];
                    $cid = $tpl->where('id', $val['rule_tpl_id'])->value('cid');

                    $addData[] = [
                        'seller_id' => $param['seller_id'] ?? 0,
                        'brand_id' => $param['brand_id'],
                        'category_id' => $cid ? $cid : $param['cate_id'][0][0],
                        'goods_id' => $goodsId,
                        'tpl_id' => $val['rule_tpl_id'],
                        'item_id' => $val['rule_item_id'],
                        'val_id' => $v['id'],
                        'val_name' => $v['name']
                    ];

                    $newItemIds[] = $val['rule_item_id'];
                }
            }

            // 删除不再需要的val_id
            $valIdsToDelete = array_diff($existingValIds, $newValIds);
            if (!empty($valIdsToDelete)) {
                $value->where(['goods_id' => $goodsId])
                    ->whereIn('val_id', $valIdsToDelete)
                    ->delete();
            }

            // 删除不再需要的item_id
            $itemIdsToDelete = array_diff($existingItemIds, $newItemIds);
            if (!empty($itemIdsToDelete)) {
                $value->where(['goods_id' => $goodsId])
                    ->whereIn('item_id', $itemIdsToDelete)
                    ->delete();
            }

            // 插入新数据
            if (!empty($addData)) {
                $existingValIds = $value->where(['goods_id' => $goodsId])->column('val_id');
                $filteredAddData = array_filter($addData, function ($item) use ($existingValIds) {
                    return !in_array($item['val_id'], $existingValIds);
                });

                if (!empty($filteredAddData)) {
                    $value->insertAll($filteredAddData);
                }
            }
        } else {
            // 全不选：全部删除
            $value->where(['goods_id' => $goodsId])->delete();
        }
    }

    return dataReturn(0);
}
    /**
     * 处理商品详情
     * @param array $param
     * @param string $mode
     * @return array
     */
    private function dealContent(array $param, string $mode): array
    {
        $contentMap = [
            'goods_id' => $param['goods_id'],
            'content' => $param['content']
        ];


        $goodsContentModel = new GoodsContent();

        if ($mode == 'edit') {

            $has = $goodsContentModel->findOne(['goods_id' => $param['goods_id']], 'id')['data'];

            if (empty($has)) {
                $res = $goodsContentModel->insertOne($contentMap);
            } else {
                $res = $goodsContentModel->updateById($contentMap, $param['id'], 'goods_id');

            }


        } else {
            $res = $goodsContentModel->insertOne($contentMap);
        }

        if ($res['code'] != 0) {
            return $res;
        }

        return dataReturn(0);
    }

    /**
     * 处理物流信息
     * @param array $param
     * @return array
     */
    private function dealExpress(array $param): array
    {
        $freightMap = [
            'freight' => $param['freight'],
            'postage' => $param['postage'],
            'shipping_tpl_id' => $param['shipping_tpl_id']
        ];

        $goodsModel = new Goods();
        $res = $goodsModel->updateById($freightMap, $param['goods_id']);
        if ($res['code'] != 0) {
            return $res;
        }

        return dataReturn(0);
    }

    /**
     * 处理其他数据
     * @param array $param
     * @param string $mode
     * @return array
     */
    private function dealOther(array $param, string $mode): array
    {
        $otherMap = [
            'seo_title' => $param['seo_title'],
            'seo_keywords' => $param['seo_keywords'],
            'seo_desc' => $param['seo_desc'],
            'is_hot' => $param['is_hot'],
            'is_recommend' => $param['is_recommend'],
            'is_new' => $param['is_new'],
            'is_free' => $param['is_free'],
            'is_discount' => $param['is_discount'],
            'user_label' => $param['label_id']
        ];

        $goodsModel = new Goods();
        $res = $goodsModel->updateById($otherMap, $param['goods_id']);
        if ($res['code'] != 0) {
            return $res;
        }
        $goodsAttrModel = new GoodsAttr();
        if (!empty($param['attr_tpl_id']) || (isset($param['attr_item']) && !empty(array_filter($param['attr_item'])))) {


            $attrMap = [];

            foreach ($param['attr_item'] as $key => $vo) {
                $attrMap[] = [
                    'goods_id' => $param['goods_id'],
                    'name' => $vo,
                    'value' => $param['attr_value'][$key],
                    'create_time' => now()
                ];
            }

            if ($mode == 'edit') {
                $goodsAttrModel->delById($param['id'], 'goods_id');
            }

            $res = $goodsAttrModel->insertBatch($attrMap);
            if ($res['code'] != 0) {
                return $res;
            }
        }else{
            $goodsAttrModel->delById($param['goods_id'], 'goods_id');
        }

        return dataReturn(0);
    }

    /**
     * 编辑商品
     * @param array $param
     * @param string $mode
     * @return array
     */
    public function editGoods(array $param, string $mode, $isxian = 0, $isbrand = 0): array
    {


        $res = $this->checkParam($param, $mode);


        if ($res['code'] != 0) {
            return $res;
        }

        Db::startTrans();
        try {


            $res = $this->goodsTemplate($param, $mode, $isxian, $isbrand);


            if ($res['code'] != 0) {
                Db::rollback();
                return $res;
            }


            Db::commit();


        } catch (Exception $e) {

            Db::rollback();
            return dataReturn(-1, $e->getMessage());
        }

        return dataReturn(0, '编辑成功');
    }

    /**
     * 返回编辑参数
     * @param int $id
     * @return array
     */
    public function getEditParam(int $id): array
    {
        $goodsModel = new GoodsModel();
        $goodsRuleModel = new GoodsRule();
        $goodsRuleTplModel = new GoodsRuleTpl();
        $goodsContentModel = new GoodsContent();
        $goodsAttrModel = new GoodsAttr();
        $value = new GoodsRuleValue();
        $values =  $value->where('goods_id',$id)->select()->toArray();
 
        $array = [];
        $ids =[];
        foreach ($values as $k=> $v){
            $array[$v['item_id']][] = $v['val_name'];
            $ids[$k]['id'] = $v['val_id'];
            $ids[$k]['name'] = $v['val_name'];
        }
        
        
        
        $goodsCateList = (new goodsCateRelation())->getAllList(['goods_id' => $id])['data'];
        $goodsCate = [];
        $cate_id=0;
        $xcate_id=0;
        foreach ($goodsCateList as $vo) {

            if ($vo['cate_pid'] == 0) {  //同类目
                $goodsCate[] = [$vo['cate_id']];
                $cate_id = $vo['cate_id']??0;
            } else {
                $goodsCate[] = [$vo['cate_pid'], $vo['cate_id']];
                $xcate_id = $vo['cate_id']??0;

            }
        }


        $info = $goodsModel->findOne([
            'id' => $id
        ])['data'];
        $unk = $info['rsku'];


        if (substr_count($unk, '|') >= 2) {
            $unk = substr($unk, 1);
            $unk = substr($unk, 0, -1);
            $info['rsku'] = str_replace('|', "\n", $unk);
        }

        $ruleData = $goodsRuleModel->findOne([
            'goods_id' => $id
        ])['data'];


        $gid = 0;
        if($info['gid']>0){
            $gid = $info['gid'];
        }else{
            if($cate_id>0)
                $gid =  $goodsRuleTplModel->where('cid',$cate_id)->value('id');
        }




        $info['gid']=$gid;



        $ruleTpl = GoodsRuleTpl::where('id',$gid)->find();


        if ($ruleTpl) {
            // 获取规格项和规格值
            $items = GoodsRuleItem::with(['values' => function($query) {
                $query->order('sort_order asc, id asc');
            }])
                ->where('rule_tpl_id',  $ruleTpl['id'])
                ->order('sort_order asc, id asc')
                ->select();

            // 格式化数据
            $ruleData = $ruleTpl->toArray();
            $ruleData['items'] = $items->toArray();
            $ruleData['cid_arr'] = json_decode($ruleData['cid'], true) ?? [];
        }else{
            $ruleData = [];
        }


        if($xcate_id>0){


            $ruleTpl1 =  GoodsRuleTpl::where('cid',$xcate_id)->find();   // 子类参数



            if ($ruleTpl1) {
                // 获取规格项和规格值
                $items1 = GoodsRuleItem::with(['values' => function($query) {
                    $query->order('sort_order asc, id asc');
                }])
                    ->where('rule_tpl_id', $ruleTpl1['id'])
                    ->order('sort_order asc, id asc')
                    ->select();

                // 格式化数据
                $ruleData1 = $ruleTpl1->toArray();
                $ruleData1['items'] = $items1->toArray();
                // $ruleData1['cid_arr'] = json_decode($ruleData['cid'], true) ?? [];
            }else{
                $ruleData1 = [];
            }
        }








        $base = [
            'info' => $info,
            'ruleData' => $ruleData??[],
            'ruleData1' => $ruleData1??[],
            'checkarray'=>$array,
            'ids'=>$ids,
            'pid'=>$cate_id??0,
            'xid'=>$xcate_id??0,
            'content' => $goodsContentModel->findOne([
                'goods_id' => $id
            ])['data'],
            'attrData' => $goodsAttrModel->getAllList([
                'goods_id' => $id
            ], '*', 'id asc')['data'],
            'goods_cate' => $goodsCate,

        ];

        $return = array_merge($base, $this->getBaseParam());

        return dataReturn(0, 'success', $return);
    }

    /**
     * 构建基础信息
     * @return array
     */
    public function getBaseParam($isxian = 0): array
    {
        $goodsRuleModel = new GoodsRuleTpl();
        $rule = $goodsRuleModel->getAllList([], '*', 'cid asc, id asc')['data'];
        foreach ($rule as $vo) {
            $vo->value = json_decode($vo->value, true);
        }

        $goodsBrandsModel = new goodsBrands();
        $brands = $goodsBrandsModel->getAllList([
            'status' => 1,

        ], 'id,name,enname', 'isz desc,id asc', '1000')['data']->toArray();


        $goodsCateModel = new goodsCate();
        $wh = [
            'status' => 1,
        ];
        if ($isxian == 1) {

            $wh = [
                'status' => 1,
                'id' => 144
            ];

            $un = [
                'pid' => 144
            ];

            $cate = $goodsCateModel
                ->field('id,pid,name')
                ->where($wh)
                ->whereOr($un)
                ->select()
                ->toArray();

        } else {
            $cate = $goodsCateModel->getAllList($wh, 'id,pid,name', 'sort asc, id asc')['data']->toArray();
        }


        //

        $goodsAttrModel = new GoodsAttrTpl();
        $attr = $goodsAttrModel->getAllList([], '*', 'id asc')['data'];
        foreach ($attr as $vo) {
            $vo->value = json_decode($vo->value, true);
        }

        $labelModel = new UserLabel();
        $labelList = $labelModel->getAllList([], 'id value,name', 'id asc')['data'];

        $shippingTemplatesModel = new ShippingTemplates();
        $list = $shippingTemplatesModel->getAllList([
            'is_del' => 1
        ], 'id,name', 'id asc')['data'];
        $base =  getConfByType('base');
        $price1 = $base['price1'];
        $price100 = $base['price100'];
        $price1000 = $base['price1000'];
        $price10000 = $base['price10000'];
        return [
            'rule' => $rule,
            'cate' => makeTree($cate),
            'brands' => $brands,
            'attr' => $attr,
            'label' => $labelList,
            'tpl' => $list,
            'price1'=>$price1,
            'price100'=>$price100,
            'price1000'=>$price1000,
            'price10000'=>$price10000,

        ];
    }

    /**
     * 审核商品
     * @param array $param
     * @return array
     */
    public function examine(array $param): array
    {
        if ($param['type'] == 2 && empty($param['remark'])) {
            return dataReturn(-2, '请输入审核意见');
        }

        // 审核通过
        if ($param['type'] == 1) {
            $data['status'] = 2;
            $data['update_time'] = now();
            $data['is_show'] = 1;
        } else {
            $data['status'] = 3;
            $data['update_time'] = now();
            $data['remark'] = $param['remark'];
        }

        return (new Goods())->updateByIds($data, $param['id']);
    }

    /**
     * 删除商品
     * @param string $id
     * @return array
     */
    public function delGoods(string $id): array
    {
        $goodsModel = new GoodsModel();
        $res = $goodsModel->updateByWhere([
            'is_show' => 2,
            'is_del' => 1
        ], [

            ['id', 'in', $id]
        ]);

        $res['msg'] = '操作成功';
        return $res;
    }

    /**
     * 彻底删除商品
     * @param string $id
     * @return array
     */
    public function delRealGoods($id): array
    {

        $goodsModel = new GoodsModel();
        $rl = new GoodsCateRelation();
        $val = new GoodsRuleValue();
        // 删除文件字段
        $goodsInfo = $goodsModel->where('id', $id)->find();
        if ($goodsInfo) {
            $this->deleteGoodsFiles($goodsInfo);
        }

        $res = $goodsModel->delById($id);
        $rl->delByWhere(['goods_id'=>$id]);
        $val->delByWhere(['goods_id'=>$id]);


        $res['msg'] = '操作成功';
        return $res;
    }

    public function clearGoods($id){

        $rl = new GoodsCateRelation();
        $val = new GoodsRuleValue();
        $goodsModel = new GoodsModel();
        $where[] = ['is_del','=',1];
        // $where[] = ['is_del','=',1];
        $fg = $goodsModel->where($where)->select();

        foreach ($fg as $k=>$v){
            // 删除文件字段
            $this->deleteGoodsFiles($v);
            $res = $goodsModel->delById($v['id']);
            $rl->delByWhere(['goods_id'=>$v['id']]);
            $val->delByWhere(['goods_id'=>$v['id']]);
        }





        //    $res = $goodsModel->delByWhere($where);

        $res['msg'] = '操作成功';
        return $res;

    }

    /**
     * 恢复商品
     * @param string $id
     * @return array
     */
    public function recover(string $id): array
    {
        $goodsModel = new GoodsModel();
        $res = $goodsModel->updateByWhere([
            'is_del' => 2
        ], [

            ['id', 'in', $id]
        ]);

        $res['msg'] = '操作成功';
        return $res;
    }

    /**
     * 重新提审商品
     * @param int $id
     * @return array
     */
    public function submitGoods(int $id): array
    {
        $goodsModel = new GoodsModel();
        $res = $goodsModel->updateByWhere([
            'is_del' => 2
        ], [

            ['id', 'in', $id]
        ]);

        $res['msg'] = '操作成功';
        return $res;
    }

    /**
     * 选择产品生成海报
     * @param $id
     */
    public function getPoster($id)
    {


        $goodsModel = new Goods();
        $str = implode(',', $id);

        $goodslist = $goodsModel->whereIn('id', $str)->order('id desc')->limit(63)->select()->each(function ($item) {
            $item->slider_image = json_decode($item->slider_image, true)['0'];
            //  $item->listprice = json_decode($item->listprice, true);
        });
        $poster = getConfByType('poster');
        return dataReturn(0, 'success', [
            'list' => $goodslist->toArray(),
            'poster' => $poster
        ]);

    }

    /**
     * @param $param
     * 导出商品
     */
    public function exportExcel($param)
    {

        try {


            // 参数验证
            if (empty($param['id'])) {

                return json(['code' => 400, 'msg' => '参数错误']);
            }

            // 创建临时目录
            $tempDir = Filesystem::disk('public')->path('temp/' . uniqid());
            if (!is_dir($tempDir)) {
                mkdir($tempDir, 0755, true);
            }

            // 生成Excel文件
            $excelFile = $this->generateExcel($param, $tempDir);

            // 收集需要打包的文件
            $files = $this->collectFiles($param['id'], $tempDir);

            // 创建ZIP压缩包
            $zipFile = $this->createZip($tempDir, $files, $excelFile);

            // 返回下载地址
            return dataReturn(200, 'success', [
                'url' => config('filesystem.disks.public.url') . '/temp/' . basename($tempDir) . '.zip'
            ]);

        } catch (Exception $e) {

            // 清理临时文件
            if (isset($tempDir)) {
                $this->deleteDirectory($tempDir);
            }
            return json(['code' => 500, 'msg' => '导出失败: ' . $e->getMessage()]);
        }
    }

    private function generateExcel($param, $tempDir)
    {
        // 原导出Excel逻辑（路径改为临时目录）
        $filename = 'goods_export_' . date('YmdHis') . '.xlsx';
        $filePath = $tempDir . '/' . $filename;

        // 2. 查询数据（包含完整字段）
        $data = Db::name('goods')
            ->field('*')
            ->whereIn('id', $param['id'])
            ->order('id', 'desc')
            ->select()
            ->toArray();


        if (empty($data)) {
            return json(['code' => 404, 'msg' => '没有可导出的数据']);
        }

        // 3. 创建 Spreadsheet 对象
        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();

        // 4. 设置标题行（严格对应模板）
        $headers = [
            'SKU 唯一(一定要唯一)', '供应商ID', '产品名', '商品副标题', '产品原料号',
            '分类ID(格式 大类|子类)', '单位', '产品多图', '销量', '点击量', '收藏数',
            '基本价', '产量', '交期', '生产周期', '库存', '最小起订量', '重量 KG',
            '体积 m³', '是否上架 1:是 2:否 3:违规下架', '是否热门 1:是 2:否',
            '是否推荐 1:是 2:否', '是否新品 1:是 2:否', '是否删除 1:是 2:否',
            'seo标题', 'seo关键词', 'seo描述', '状态 1:待审核 2:审核通过 3:审核拒绝',
            '创建时间 格式 2024/12/16 10:07:00', '更新时间', '品牌ID', '绑定的属性id',
            '产品logo', 'PDF工程图', 'PDF产品图', '2D图', '3D图', 'SGS图', '承诺书',
            '价格区间', '替代料 名称用||间隔 如|sku0001|sku00002|', '备注',
            '包装方式', '材质', '是否品牌', '是否线材', '多PIN'
        ];
        $sheet->fromArray($headers, null, 'A1');

        // 5. 填充数据
        $row = 2;
        foreach ($data as $item) {
            // 特殊字段处理
            $processed = [
                $item['sku'],
                $item['seller_id'],
                $item['name'],
                $item['sub_name'],
                $item['osku'],
                $this->formatCategory($item['cate_id']),
                $item['unit'],
                $this->formatImages($item['slider_image']),
                $item['sales'],
                $item['views'],
                $item['collects'],
                $this->formatPrice($item['price']),
                $item['cost_price'],
                $item['original_price'],
                $item['spu'],
                $item['stock'],
                $item['moq'],
                $item['weight'],
                $item['volume'],
                $item['is_show'],
                $item['is_hot'],
                $item['is_recommend'],
                $item['is_new'],
                $item['is_del'],
                $item['seo_title'],
                $item['seo_keywords'],
                $item['seo_desc'],
                $item['status'],
                $this->formatDateTime($item['create_time']),
                $this->formatDateTime($item['update_time']),
                $item['brand_id'],
                $item['gid'],
                $this->formatFileUrl($item['logoimg']),
                $this->formatFileUrl($item['epdf']),
                $this->formatFileUrl($item['ppdf']),
                $this->formatFileUrl($item['img2d']),
                $this->formatFileUrl($item['img3d']),
                $this->formatFileUrl($item['sgsimg']),
                $this->formatFileUrl($item['comimg']),
                $this->formatPriceRange($item['listprice']),
                $this->formatRsku($item['rsku']),
                $item['beizhu'],
                $item['bzfs'],
                $item['caizhi'],
                $item['isbrand'],
                $item['isxian'],
                $this->formatPin($item['pin'])
            ];

            // 逐列处理保证格式
            $col = 'A';
            foreach ($processed as $value) {
                $sheet->setCellValueExplicit($col . $row, $value, DataType::TYPE_STRING);
                $col++;
            }
            $row++;
        }


        // 6. 设置列格式
        $this->setColumnFormats($sheet, $row);

        // 7. 保存文件
        $writer = new Xlsx($spreadsheet);
        $writer->save($filePath);

        return $filename;
    }

    private function formatCategory($cateId)
    {
        $relation = Db::name('goods_cate_relation')
            ->where('goods_id', $cateId)
            ->find();
        return $relation ? "{$relation['cate_id']}|{$relation['cate_pid']}" : '';
    }

    private function formatImages($json)
    {
        $images = json_decode($json, true) ?: [];
        return '["' . implode('","', $images) . '"]'; // 保持数组格式
    }

    private function formatPrice($value)
    {
        return number_format($value, 2, '.', '');
    }

    private function formatDateTime($value)
    {
        return date('Y/m/d H:i:s', strtotime($value));
    }

    private function formatFileUrl($path)
    {
        return $path ? $path : '';
    }

    private function formatPriceRange($json)
    {
        $data = json_decode($json, true) ?: [];
        $result = [];
        foreach ($data as $item) {
            $result[] = "{$item['num']}:{$item['price']}";
        }
        return implode(';', $result);
    }

    private function formatRsku($json)
    {
        $data = json_decode($json, true) ?: [];
        return '|' . implode('|', $data) . '|';
    }

    private function formatPin($json)
    {
        $data = json_decode($json, true) ?: [];
        $result = [];
        foreach ($data as $item) {
            $attrs = [];
            foreach ($item['attr'] as $attr) {
                $attrs[] = "{$attr['num']}={$attr['price']}";
            }
            $result[] = "{$item['name']}:{$item['no']}(" . implode(',', $attrs) . ")";
        }
        return implode(';', $result);
    }

    private function setColumnFormats($sheet, $row)
    {
        // 设置日期列格式
        $sheet->getStyle('Y2:Z' . ($row - 1))
            ->getNumberFormat()
            ->setFormatCode('yyyy/mm/dd hh:mm:ss');

        // 设置数值列格式
        $sheet->getStyle('L2:L' . ($row - 1))
            ->getNumberFormat()
            ->setFormatCode(NumberFormat::FORMAT_NUMBER_00);

        // 设置自动列宽
        foreach (range('A', 'AZ') as $col) {
            $sheet->getColumnDimension($col)
                ->setAutoSize(true);
        }


    }

    private function collectFiles($goodsIds, $tempDir)
    {
        $files = [];
        $goodsList = Db::name('goods')
            ->whereIn('id', $goodsIds)
            ->field('id,logoimg,epdf,ppdf,img2d,img3d,sgsimg,comimg,slider_image')
            ->select();

        foreach ($goodsList as $goods) {
            foreach ([
                         'logoimg', 'epdf', 'ppdf',
                         'img2d', 'img3d', 'sgsimg', 'comimg'
                     ] as $field) {
                if (empty($goods[$field])) continue;

                // 获取原始相对路径（示例：files/20250314/filename.jpg）
                $relativePath = ltrim(str_replace('/storage/', '', $goods[$field]), '/');

                // 构建完整源路径
                $sourcePath = Filesystem::disk('public')->path($relativePath);

                if (!file_exists($sourcePath)) {
                    Log::error("文件不存在: {$sourcePath}");
                    continue;
                }

                // 在临时目录创建相同目录结构
                $destPath = $tempDir . '/' . $relativePath;
                $destDir = dirname($destPath);

                if (!is_dir($destDir)) {
                    mkdir($destDir, 0755, true); // 递归创建目录
                }

                if (!copy($sourcePath, $destPath)) {
                    Log::error("文件复制失败: {$sourcePath} => {$destPath}");
                    continue;
                }
                // 记录相对路径用于ZIP打包
                $files[] = [
                    'local_path' => $destPath,
                    'zip_path' => $relativePath // 保持原始目录结构
                ];

                if (!empty($goods['slider_image'])) {
                    $sliderImages = json_decode($goods['slider_image'], true);
                    foreach ($sliderImages as $index => $imageUrl) {
                        $this->processSliderImage($imageUrl, $tempDir, $files, $index + 1);
                    }
                }


            }
        }


        return $files;
    }

    private function processSliderImage($imageUrl, $tempDir, &$files)
    {
        try {
            // 解析URL路径（示例：http://www.qd.com/storage/local/20241120/xxx.jpg）
            $parsedUrl = parse_url($imageUrl);
            $urlPath = ltrim($parsedUrl['path'], '/');

            // 转换URL路径为存储路径（去除/storage前缀）
            $relativePath = preg_replace('/^storage\//', '', $urlPath);

            $sourcePath = Filesystem::disk('public')->path($relativePath);
            $destPath = $tempDir . '/slider_images/' . $relativePath;

            $destDir = dirname($destPath);
            if (!is_dir($destDir)) {
                mkdir($destDir, 0755, true);
            }

            $fileInfo = [
                'source' => $sourcePath,
                'dest' => $destPath,
                'zip_path' => str_replace($tempDir . '/', '', $destPath),

            ];

            if (copy($sourcePath, $destPath)) {

                $files[] = $fileInfo;

            }

            return $files;

        } catch (Exception $e) {
            Log::error("处理轮播图失败：{$imageUrl}，错误：" . $e->getMessage());
        }
    }

    private function createZip($tempDir, $files, $excelFile)
    {


        $zip = new ZipArchive();
        $zipPath = $tempDir . '.zip';

        if ($zip->open($zipPath, ZipArchive::CREATE) !== true) {
            throw new Exception('无法创建ZIP文件');
        }


        foreach ($files as $file) {
            // 按原始目录结构添加到ZIP
            if (isset($file['dest'])) {
                $zip->addFile($file['dest'], $file['zip_path']);
            } else {
                $zip->addFile($file['local_path'], $file['zip_path']);
            }
        }

        $zip->addFile($tempDir . '/' . $excelFile, $excelFile);

        // 添加目录空文件夹（可选）
        $this->addEmptyDirs($zip, $tempDir);

        $zip->close();
        return $zipPath;
    }

    private function addEmptyDirs($zip, $path, $parent = '')
    {
        $dirs = array_filter(glob($path . '/*'), 'is_dir');
        foreach ($dirs as $dir) {
            $dirName = $parent . basename($dir) . '/';
            $zip->addEmptyDir($dirName);
            $this->addEmptyDirs($zip, $dir, $dirName);
        }
    }

    private function deleteDirectory($dir)
    {
        if (!file_exists($dir)) return;

        $files = array_diff(scandir($dir), ['.', '..']);
        foreach ($files as $file) {
            (is_dir("$dir/$file")) ? $this->deleteDirectory("$dir/$file") : unlink("$dir/$file");
        }
        rmdir($dir);
    }


    public function sortUpdate($array){
        $goods = new Goods();

        $goods->updateById(['sort'=>$array['sort']],$array['id']);

        return jsonReturn(0 ,'排序成功');
    }
    
        public function sordUpdate($array){
        $goods = new Goods();

        $goods->updateById(['sord'=>$array['sord']],$array['id']);

        return jsonReturn(0 ,'排序成功');
    }


    public function baoguangUpdate($array)
    {
        $goods = new Goods();

        if ($array['type'] == 2) {
            return (new Goods())->updateByIds(['is_open' => $array['type'], 'isc' => 0], $array['id']);
        } else {
            return (new Goods())->updateByIds(['is_open' => $array['type'], 'isc' => 1], $array['id']);
        }
    }

    /**
     * 为文件添加水印 - 参考批量导入的简单实现
     * @param string $filePath 文件路径
     * @return string 加水印后的文件路径
     */
    private function addWatermarkToFile(string $filePath): string
    {
        // 直接使用批量导入中的路径处理方式
        $absolutePath = $this->convertToLocalPath($filePath);

        if (!file_exists($absolutePath)) {
            return $filePath; // 文件不存在，返回原路径
        }

        $extension = strtolower(pathinfo($absolutePath, PATHINFO_EXTENSION));

        try {
            if (in_array($extension, ['jpg', 'jpeg', 'png', 'gif'])) {
                // 图片水印
                $this->addImageWatermark($absolutePath);
            } elseif ($extension === 'pdf') {
                // PDF水印
                $watermarkedPath = $this->addPdfWatermark($absolutePath);
                if ($watermarkedPath !== $absolutePath) {
                    copy($watermarkedPath, $absolutePath);
                    unlink($watermarkedPath);
                }
            }
        } catch (Exception $e) {
            // 静默失败
        }

        return $filePath;
    }


    private function convertToLocalPath(string $filePath): string
    {
        // 如果是URL，提取路径部分
        if (filter_var($filePath, FILTER_VALIDATE_URL)) {
            $parsedUrl = parse_url($filePath);
            $urlPath = ltrim($parsedUrl['path'], '/');

            // 去掉storage前缀，得到相对路径
            $relativePath = preg_replace('/^storage\//', '', $urlPath);
            return Filesystem::disk('public')->path($relativePath);
        }

        // 如果是/storage/开头的相对路径
        if (strpos($filePath, '/storage/') === 0) {
            $relativePath = ltrim($filePath, '/storage/');
            return Filesystem::disk('public')->path($relativePath);
        }

        // 其他情况直接返回
        return $filePath;
    }




    /**
     * 图片水印 - 直接使用批量导入中的逻辑
     */
    private function addImageWatermark(string $filePath)
    {

        // 先拷贝原图到新文件
        $pathInfo = pathinfo($filePath);
        $newFilePath = $pathInfo['dirname'] . '/' . $pathInfo['filename'] . '_watermark.' . $pathInfo['extension'];


        // 拷贝原图
        copy($filePath, $newFilePath);

        // 对新文件添加水印
        $image = \think\Image::open($newFilePath);
        $image->water('/www/wwwroot/test.dzyjzj.com/public/statics/home/default/image/shuiyin.png')->save($newFilePath);


    }

    /**
     * PDF水印 - 直接使用批量导入中的逻辑
     */
    private function addPdfWatermark(string $sourcePath): string
    {
        $outputPath = tempnam(sys_get_temp_dir(), 'watermark_');




        try {
            $pdf = new Fpdi();
            $pdf->setPrintHeader(false);
            $pdf->setPrintFooter(false);

            $pageCount = $pdf->setSourceFile($sourcePath);

            for ($pageNo = 1; $pageNo <= $pageCount; $pageNo++) {
                $templateId = $pdf->importPage($pageNo);
                $size = $pdf->getTemplateSize($templateId);

                $orientation = $size['width'] > $size['height'] ? 'L' : 'P';
                $pdf->AddPage($orientation, [$size['width'], $size['height']]);

                $pdf->useTemplate($templateId, 0, 0, $size['width'], $size['height'], true);

                // 设置水印 - 使用批量导入中的水印文字
                $pdf->SetFont('stsongstdlight', 'B', 60);
                $pdf->SetTextColor(200, 200, 200);
                $pdf->SetAlpha(0.3);

                $x = $size['width'] / 2;
                $y = $size['height'] / 2;

                $pdf->Rotate(45, $x, $y);
                $pdf->Text(0, $y, 'WWW.DZYJZJ.COM  WWW.DZYJZJ.COM');
                $pdf->Rotate(0);
            }

            $pdf->Output($outputPath, 'F');
            return $outputPath;

        } catch (Exception $e) {
            if (file_exists($outputPath)) {
                unlink($outputPath);
            }
            return $sourcePath; // 失败时返回原文件
        }
    }


    /**
     * 获取商家操作日志列表
     * @param array $params
     * @return array
     */
    public function listlog(array $params): array
    {
        try {
            // 构建查询条件
            $query = Db::name('seller_log')
                ->alias('sl')
                ->field('sl.*, s.name as seller_name, g.name as goods_name, g.sku as nsku')
                ->leftJoin('seller s', 'sl.seller_id = s.id')
                ->leftJoin('goods g', 'sl.goods_id = g.id')
                ->order('sl.ctime', 'desc');

            // 筛选条件
            if (!empty($params['type'])) {
                $query->where('sl.type', $params['type']);
            }

            if (!empty($params['goods_sku'])) {
                $query->where('g.sku', $params['goods_sku']);
            }

            if (!empty($params['seller_id'])) {
                $query->where('sl.seller_id', $params['seller_id']);
            }

            // 分页参数
            $page = isset($params['page']) ? max(1, intval($params['page'])) : 1;
            $limit = isset($params['limit']) ? max(1, intval($params['limit'])) : 20;
            $offset = ($page - 1) * $limit;

            // 获取总数
            $total = $query->count();

            // 获取分页数据
            $list = $query->limit($offset, $limit)->select()->toArray();

            // 处理每个日志项
            foreach ($list as $k => &$v) {
                // 安全地处理sku查找
                $searchSku = $v['nsku'] ?: $v['sku'];

                if (!empty($searchSku)) {
                    $unk = Db::name('goods')
                        ->field('id, sku')
                        ->where('osku', $searchSku)
                        ->find();
                } else {
                    $unk = null;
                }

                // 安全地分配值
                $v['yid'] = $unk['id'] ?? null;
                $v['ysku'] = $unk['sku'] ?? null;
                $v['sku'] = $searchSku; // 直接使用搜索的sku

                // 如果需要保持原逻辑，可以这样写：
                // $v['sku'] = !empty($v['nsku']) ? $v['nsku'] : $v['sku'];
            }
            unset($v); // 解除引用

            // 获取未读消息数量
            $unreadCount = Db::name('seller_log')
                ->where('is_new', 1)
                ->count();

            return [
                'list' => $list,
                'total' => $total,
                'unread_count' => $unreadCount
            ];

        } catch (\Exception $e) {
            throw new \Exception('获取操作日志失败：' . $e->getMessage());
        }
    }

    /**
     * 获取未读消息数量
     * @param array $params
     * @return array
     */
    public function unreadCount(array $params): array
    {
        try {
            $query = Db::name('seller_log')->where('is_new', 1);



            // 如果有商户ID参数，则只统计该商户的未读消息
            if (!empty($params['seller_id'])) {
                $query->where('seller_id', $params['seller_id']);
            }

            $count = $query->count();


            return ['count' => $count];

        } catch (\Exception $e) {
            throw new \Exception('获取未读消息数量失败：' . $e->getMessage());
        }
    }

    /**
     * 标记单条消息为已读
     * @param array $params
     * @return bool
     */
    public function markAsRead(array $params): bool
    {
        try {
            if (empty($params['id'])) {
                throw new \Exception('消息ID不能为空');
            }

            $result = Db::name('seller_log')
                ->where('id', $params['id'])
                ->update([
                    'is_new' => 0,
                    'update_time' => date('Y-m-d H:i:s')
                ]);

            if ($result === false) {
                throw new \Exception('标记已读失败');
            }

            return true;

        } catch (\Exception $e) {
            throw new \Exception('标记已读失败：' . $e->getMessage());
        }
    }

    /**
     * 标记所有消息为已读
     * @param array $params
     * @return bool
     */
    public function markAllAsRead(array $params): bool
    {
        try {
            $updateData = [
                'is_new' => 0,
                'update_time' => date('Y-m-d H:i:s')
            ];

            // 如果有商户ID参数，则只标记该商户的消息
            if (!empty($params['seller_id'])) {
                $result = Db::name('seller_log')
                    ->where('seller_id', $params['seller_id'])
                    ->where('is_new', 1)
                    ->update($updateData);
            } else {
                // 标记所有消息为已读
                $result = Db::name('seller_log')
                    ->where('is_new', 1)
                    ->update($updateData);
            }

            if ($result === false) {
                throw new \Exception('标记全部已读失败');
            }

            return true;

        } catch (\Exception $e) {
            throw new \Exception('标记全部已读失败：' . $e->getMessage());
        }
    }


    /**
     * 获取sku
     * @param array $params
     * @return array
     */
    public function getBySku(array $params): array
    {
        try {
            $sku = isset($params['sku']) ? trim((string) $params['sku']) : '';
            if ($sku === '') {
                return [];
            }

            $list = Db::name('goods')
                ->alias('g')
                ->field('g.id,g.name,g.sku,g.is_open,s.name as seller_name')
                ->leftJoin('seller s', 'g.seller_id = s.id ')
                ->where('g.sku', $sku)
                ->where('g.is_show', 1)
                ->order('g.id', 'desc')
                ->select()->toArray();

            return isset($list[0]) ? $list[0] : [];

        } catch (\Exception $e) {
            throw new \Exception($e->getMessage());
        }
    }

    /**
     * 标记单条消息为已读
     * @param array $params
     * @return bool
     */
    public function setExposure(array $params): bool
    {
        try {
            if (empty($params['id'])) {
                throw new \Exception('ID不能为空');
            }

            if($params['is_open'] == 0){
                $isc = 1;
            }else{
                $isc = 0;
            }

            $result = Db::name('goods')
                ->where('id', $params['id'])
                ->update([
                    'is_open' => $params['is_open'],
                    'isc'=>$isc

                ]);

            if ($result === false) {
                throw new \Exception('标记已读失败');
            }

            return true;

        } catch (\Exception $e) {
            throw new \Exception('标记已读失败：' . $e->getMessage());
        }
    }



    /**
     * 批量删除消息
     * @param array $params
     * @return array
     */
    public function batchDeleteMessages($params)
    {
        try {
            $ids = $params['ids'] ?? [];

            // 如果是全部清空
            if ($ids === 'all') {
                $result = Db::name('seller_log')->where('1=1')->delete();
                return [
                    'deleted_count' => $result,
                    'type' => 'all'
                ];
            }



            // 如果是批量删除选中的消息
            if (is_array($ids) && !empty($ids)) {
                $result = Db::name('seller_log')
                    ->where('id', 'in', $ids)
                    ->delete();

                return [
                    'deleted_count' => $result,
                    'type' => 'batch',
                    'ids' => $ids
                ];
            }

            return [
                'deleted_count' => 0,
                'type' => 'none'
            ];

        } catch (\Exception $e) {
            throw new \Exception('删除消息失败: ' . $e->getMessage());
        }
    }

    /**
     * 按时间删除消息
     * @param array $params
     * @return array
     */
    public function deleteMessagesByTimeSimple($params)
    {
        try {
            $timeRange = $params['time_range'] ?? '';

            $days = 0;
            switch ($timeRange) {
                case '1':
                    $days = 30;
                    break;
                case '3':
                    $days = 90;
                    break;
                case '6':
                    $days = 180;
                    break;
                default:
                    return [
                        'deleted_count' => 0,
                        'time_range' => $timeRange,
                        'message' => '无效的时间范围'
                    ];
            }

            if ($days > 0) {
                $date = date('Y-m-d H:i:s', time() - ($days * 24 * 60 * 60));

                // 直接使用 where 条件
                $result = Db::name('seller_log')
                    ->where('ctime', '<', $date)
                    ->delete();

                return [
                    'deleted_count' => $result,
                    'time_range' => $timeRange,
                    'condition_date' => $date
                ];
            }

            return [
                'deleted_count' => 0,
                'time_range' => $timeRange
            ];

        } catch (\Exception $e) {
            throw new \Exception('按时间删除消息失败: ' . $e->getMessage());
        }
    }



    /**
     * 删除商品相关的文件字段
     * @param array $goodsInfo
     */
    private function deleteGoodsFiles($goodsInfo)
    {
        $fileFields = ['slider_image', 'logoimg', 'epdf', 'ppdf', 'img2d', 'img3d', 'sgsimg', 'comimg'];

        foreach ($fileFields as $field) {
            if (!empty($goodsInfo[$field])) {
                try {
                    // 处理多图字段 slider_image
                    if ($field === 'slider_image') {
                        $images = json_decode($goodsInfo[$field], true);
                        if (is_array($images)) {
                            foreach ($images as $imagePath) {
                                $this->deletePhysicalFile($imagePath);
                            }
                        }
                    } else {
                        // 处理单文件字段
                        $this->deletePhysicalFile($goodsInfo[$field]);
                    }

                    // 删除数据库字段值
                    Db::name('goods')->where('id', $goodsInfo['id'])->update([$field => '']);

                } catch (Exception $e) {
                    Log::error("删除商品文件失败：商品ID {$goodsInfo['id']}, 字段 {$field}, 错误：" . $e->getMessage());
                }
            }
        }
    }

    /**
     * 删除物理文件
     * @param string $filePath
     */
    private function deletePhysicalFile($filePath)
    {
        if (empty($filePath)) {
            return;
        }

        $localPath = $this->convertToLocalPath($filePath);
        if (file_exists($localPath)) {
            unlink($localPath);
        }

        // 同时删除水印文件（如果存在）
        $pathInfo = pathinfo($localPath);
        $watermarkPath = $pathInfo['dirname'] . '/' . $pathInfo['filename'] . '_watermark.' . $pathInfo['extension'];
        if (file_exists($watermarkPath)) {
            unlink($watermarkPath);
        }
    }


    /**
     * 获取商品批发价信息
     */
    public function getWholesaleInfo($params)
    {
        $id = $params['id'] ?? 0;
        if (!$id) {
            return [];
        }

        // 查询商品批发价信息
        $goods = Db::name('goods')
            ->where('id', $id)
            ->field('id, is_wholesale, min_quantity, wprice, promotion_dtime, promotion_ctime, wholesale_note')
            ->find();

        if (!$goods) {
            return [];
        }

        return $goods;
    }

    /**
     * 设置商品批发价
     */
    public function setWholesalePrice($params)
    {
        $id = $params['id'] ?? 0;
        if (!$id) {
            return false;
        }

        // 构建更新数据
        $updateData = [
            'is_wholesale' => isset($params['is_wholesale']) ? intval($params['is_wholesale']) : 1,
            'min_quantity' => $params['min_quantity'] ?? 0,
            'wprice' => $params['wprice'] ?? 0,
            'promotion_dtime' => $params['promotion_dtime'] ?? '',
            'promotion_ctime' => $params['promotion_ctime'] ?? '',
            'wholesale_note' => $params['wholesale_note'] ?? '',
            'update_time' => now()
        ];

        // 如果是清除操作，设置相应字段
        if (isset($params['is_wholesale']) && $params['is_wholesale'] == 0) {
            $updateData['min_quantity'] = 0;
            $updateData['wprice'] = 0;
            $updateData['promotion_dtime'] = '';
            $updateData['promotion_ctime'] = '';
            $updateData['wholesale_note'] = '';
        }

        // 更新数据库
        $result = Db::name('goods')
            ->where('id', $id)
            ->update($updateData);

        return $result !== false;
    }

    public function batchSetPrivilege($params){
        try {
            // 参数验证
            if (empty($params['ids'])) {
                return ['code' => 1, 'msg' => '请选择商品'];
            }

            if (empty($params['type'])) {
                return ['code' => 1, 'msg' => '请选择权限类型'];
            }

            // 处理商品ID
            $goodsIds = is_array($params['ids']) ? $params['ids'] : explode(',', (string)$params['ids']);

            // 去除空值和重复值
            $goodsIds = array_filter(array_unique($goodsIds));
            if (empty($goodsIds)) {
                return ['code' => 1, 'msg' => '商品ID不能为空'];
            }

            // 验证状态
            $status = isset($params['status']) ? (int)$params['status'] : 1;
            if (!in_array($status, [2, 1])) {
                $status = 2; // 默认开启
            }



            $field =  trim($params['type']) ;

            // 批量更新
            $updateData = [
                $field => $status,
                'update_time' => now()
            ];

            $result = Goods::whereIn('id', $goodsIds)
                ->update($updateData);

            if ($result === false) {
                return ['code' => 1, 'msg' => '权限设置失败'];
            }



            return [
                'code' => 0,
                'msg' => '设置成功',
                'data' => [
                    'affected_rows' => $result,
                    'goods_ids' => $goodsIds
                ]
            ];

        } catch (\Exception $e) {

            return ['code' => 1, 'msg' => '系统错误，请重试'];
        }
    }



}