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

namespace app\admin\controller\content;

use app\admin\controller\Base;
use app\model\goods\Poster;
use app\model\system\ComImages;
use app\model\goods\Goods;
use app\model\goods\GoodsCate;
use app\model\goods\GoodsCateRelation;
use app\model\goods\GoodsRule;
use app\model\goods\GoodsRuleTpl;
use Exception;
use think\facade\App;
use think\facade\Filesystem;
use think\response\Json;
use utils\SparkTools;
use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Style\Font;
use think\facade\Db;

class Attachment extends Base
{
    /**
     * 资源管理中的上传图片
     */
    public function upload()
    {
        $file = request()->file('file');
        $cateId = input('param.cate_id', 0);

        // 上传到本地服务器
        try {

            $imageConf = config('images');
            $extMap = explode('|', $imageConf['ext']);
            $mineMap = explode(',', $imageConf['acceptMime']);

            // 检测文件类型
            // $mine = $file->getMime();
            // if (!in_array($mine, $mineMap)) {
            //     return json(['code' => -2, 'data' => [], 'msg' => '上传图片类型有误']);
            // }

            // 检测文件后缀
            $ext = $file->getOriginalExtension();
            if (!in_array($ext, $extMap)) {
                return json(['code' => -3, 'data' => [], 'msg' => '上传图片类型有误']);
            }

            $imageModel = new ComImages();
            $has = $imageModel->checkImageExist($file->hash());
            if ($has['code'] != 0) {
                return json($has);
            }

            // 存到本地
           // $saveName = Filesystem::disk('public')->putFile('local', $file);
           $originalName =$file->getOriginalName();
              $saveName = Filesystem::disk('public')->putFileAs('files'. DS . date('Ymd', time()), $file,  $originalName);
            $url = request()->domain() . DS . 'storage' . DS . $saveName;
            $url = str_replace('\\', '/', $url);
            $storeWay = getConfByType('store')['store_way'];
            if ($storeWay != 'local') {
                $url = SparkTools::storeOSS($storeWay, $file, $saveName);
            }

            // 存储入库
            $sourceId = $imageModel->insertGetId([
                'cate_id' => $cateId,
                'name' => $file->getOriginalName(),
                'sha1' => $file->hash(),
                'url' => $url,
                'path' => app()->getRootPath() . 'public' . DS . 'storage' . DS . $saveName,
                'ext' => $ext,
                'folder' => 'local' . DS . date('Ymd'),
                'type' => $storeWay,
                'create_time' => date('Y-m-d H:i:s')
            ]);

            // 添加水印
            // Image::water(app()->getRootPath() . 'public/storage/' . $saveName);
        } catch (Exception $e) {

            return json(['code' => -1, 'data' => [], 'msg' => $e->getMessage()]);
        }

        return json(['code' => 0, 'data' => ['url' => $url], 'msg' => '上传成功']);
    }

    /**
     * 删除图片
     */
    public function del()
    {
        if (request()->isAjax()) {

            $sourceId = input('param.id');
            $path = input('param.path');

            $imageModel = new ComImages();
            $res = $imageModel->delById($sourceId);

            @unlink($path);

            return json($res);
        }
    }

    /**
     * 上传 商品video
     * TODO 后面扩展成分片上传
     */
    public function uploadFile()
    {
        set_time_limit(0);
        $file = request()->file('file');

        // 上传到本地服务器
        try {

            $extMap = explode('|', config('images.video_ext'));

            // 检测文件后缀
            $ext = $file->getOriginalExtension();
            if (!in_array($ext, $extMap)) {
                return json(['code' => -3, 'data' => [], 'msg' => '上传视频类型有误']);
            }

            // 存到本地
            $saveName = Filesystem::disk('public')->putFile('video', $file);
            $url = request()->domain() . DS . 'storage' . DS . $saveName;
            $storeWay = getConfByType('store')['store_way'];
            if ($storeWay != 'local') {
                $url = SparkTools::storeOSS($storeWay, $file, $saveName);
            }

        } catch (Exception $e) {

            return json(['code' => -1, 'data' => [], 'msg' => $e->getMessage()]);
        }

        return json(['code' => 0, 'data' => ['url' => $url], 'msg' => '上传成功']);
    }

    /**
     * 上传其他资源
     * @return Json
     */
    public function uploadOtherFile()
    {
        set_time_limit(0);
        $file = request()->file('file');
        // 上传到本地服务器
        try {


            // 存到本地
            $saveName = Filesystem::disk('public')->putFile('other', $file);

        } catch (Exception $e) {

            return json(['code' => -1, 'data' => [], 'msg' => $e->getMessage()]);
        }

        return json(['code' => 0, 'data' => [
            'url' => App::getRootPath() . 'public' . DS . 'storage' . DS . $saveName,
            'name' => rtrim($file->getOriginalName(), '.zip')
        ], 'msg' => '上传成功']);
    }


    /**
     * 资源管理中的上传文件
     */
    public function uploadAllFile()
    {
        $file = request()->file('file');
        // 上传到本地服务器
        try {

            // 存到本地
            $saveName = Filesystem::disk('public')->putFile('files', $file);

            $url = DS . 'storage' . DS . $saveName;

            $url = str_replace('\\', '/', $url);


        } catch (Exception $e) {

            return json(['code' => -1, 'data' => [], 'msg' => $e->getMessage()]);
        }

        return json(['code' => 0, 'data' => ['url' => $url], 'msg' => '上传成功']);
    }
    
    
    /**
     * 资源管理中的上传文件
     */
      public function uploadAllFile1()
    {
        $file = request()->file('file');

        // 上传到本地服务器
        try {
            // 获取原文件名
            $originalName = $file->getOriginalName();

            // 使用原名上传文件
            $saveName = Filesystem::disk('public')->putFileAs('files'. DS . date('Ymd', time()), $file,  $originalName);



            $url = DS . 'storage' . DS . $saveName;
            $url = str_replace('\\', '/', $url);

        } catch (Exception $e) {
            return json(['code' => -1, 'data' => [], 'msg' => $e->getMessage()]);
        }

        return json(['code' => 0, 'data' => ['url' => $url], 'msg' => '上传成功']);
    }


    public function uploadPoster()
    {
        $file = request()->file('file');
        // 上传到本地服务器
        try {
            $imageConf = config('images');
            $mineMap = explode(',', $imageConf['acceptMime']);
            // 检测文件类型
            $mine = $file->getMime();
            if (!in_array($mine, $mineMap)) {
                return json(['code' => -2, 'data' => [], 'msg' => '上传图片类型有误']);
            }


            // 存到本地
            $saveName = Filesystem::disk('public')->putFile('poster', $file);

            $url = DS . 'storage' . DS . $saveName;

            $url = str_replace('\\', '/', $url);


        } catch (Exception $e) {

            return json(['code' => -1, 'data' => [], 'msg' => $e->getMessage()]);
        }

        return json(['code' => 0, 'data' => ['url' => $url], 'msg' => '上传成功']);
    }


    public function uploadImg()
    {

        $modelFile = app()->getRootPath() . 'public' . DS . 'storage' . DS . 'poster';
        $base64String = input('param.canvasData', '');
        $type = input('param.type', 1);
        $id = input('param.id', 1);
        $pname = input('param.name', '');
        $note = input('param.note', '');

        $ofile = $modelFile . DS . 'poster.jpg';
        $name = md5(microtime(true));

        $nfile = $modelFile . DS . 'files' . DS . date('Ymd', time());

        if (!is_dir($nfile)) {
            mk_dir($nfile);
        }

        $saveName = $nfile . DS . $name . '.jpg';

        copy($ofile, $saveName);
        $dname = DS . 'storage' . DS . 'poster' . DS . 'files' . DS . date('Ymd', time()) . DS . $name . '.jpg';

        list($t, $data) = explode(';', $base64String);
        list(, $data) = explode(',', $data);
        $data = base64_decode($data);

        file_put_contents($saveName, $data);


        if ($type == 1) {
            $cate_id = $id;

        }

        if ($type == 2) {
            $seller_id = $id;
        }
        $poster = new Poster();
        $pams = [
            'name' => $pname,
            'cate_id' => isset($cate_id) ? $cate_id : 0,
            'desc1' => $name,
            'pic' => $dname,
            'create_time' => now(),
            'update_time' => now(),
            'seller_id' => isset($seller_id) ? $seller_id : 0,
            'seo_title' => $pname,
            'seo_desc' => $pname,
            'seo_keywords' => $pname,
            'ord' => 1,
            'sha1' => sha1($saveName),
            'is_recommend' => 1,
            'note' => $note,
            'status' => 1,
            'type' => $type,
            'sid' => 0,
        ];


        $poster->insertOne($pams);

        $comi = [
            'seller_id' => 0,
            'cate_id' => 14,
            'name' => $pname,
            'sha1' => sha1($saveName),
            'url' => request()->domain() . $dname,
            'path' => $saveName,
            'ext' => 'jpeg',
            'folder' => 'poster' . DS . 'files' . DS . date('Ymd', time()),
            'type' => 'poster',
            'create_time' => now(),
        ];
        $comImages = new ComImages();
        $comImages->insertOne($comi);


    }
/*
    public function uploadAllExcel()
    {
        $modelFile = app()->getRootPath() . 'public' . DS;
        $file = request()->file('file');
        $saveName = Filesystem::disk('public')->putFile('excel', $file);
        $url = $modelFile . DS . 'storage' . DS . $saveName;
        // echo  $url =$modelFile. str_replace('\\', '/', $url);
        $reader = IOFactory::createReaderForFile($url);
        $PHPExcel = $reader->load($url);
        $sheet = $PHPExcel->getActiveSheet();
        $array = [];


        $goodsCate = new GoodsCate();
        $data = [];

        foreach ($sheet->getRowIterator() as $row) {
            $cellIterator = $row->getCellIterator();
            $cellIterator->setIterateOnlyExistingCells(false);
            foreach ($cellIterator as $k => $cell) {
                if ($cell->getRow() > 1) {
                    if ($cell->getRow() == 2) {
                        $data[$k] = trim($cell->getValue());
                    }


                    //   if ($k == 'D') {
                    $array[$data[$k]][] = $cell->getValue();
                    //   print_r($cell->getValue());
                    //   }
                }

            }
        }

        $keys = array_keys($array);
        $rows = array_map(null, ...array_values($array));
        array_shift($rows); // 移除首行（如需保留标题行则删除此行）

        $result = array_map(
            function ($row) use ($keys) {
                // 将 null 转换为空字符串
                $processedRow = array_map(
                    fn($value) => $value ?? '',
                    $row
                );
                return array_combine($keys, $processedRow);
            },
            $rows
        );
        foreach ($result as $k => $v) {
            $goods = new Goods();
            $rule = new GoodsRule();


            $isid = $goods->where(['sku' => $v['sku']])->find();

            if ($isid) { //更新
                //  $goods->where( ['sku'=>$v['sku'] ] )->save($v);
            } else { //新增
              //   $img = $v['slider_image'];
                $catid = $v['cate_id'];
                $ca = explode('|', $catid);
                if (!isset($ca[1])) {
                    $ca[1] = 0;
                }

                unset($v['cate_id']);
                $v['cat_id'] = $ca[0];

               $goods->save($v);

                 $goods_id =  $goods->id;
                 $goodsCateRelation = new GoodsCateRelation();
                 $catearray['goods_id'] = $goods_id;
                 $catearray['cate_id'] = $ca[0];
                 $catearray['cate_pid'] = $ca[1];
                 $catearray['create_time'] =  date('Y-m-d H:i:s');
                 $catearray['seller_id'] = $v['seller_id'];
                 $goodsCateRelation->save($catearray);

//              if($ca[1]>0){
//                     $catearray1['goods_id'] = $goods_id;
//                     $catearray1['cate_id'] = $ca[0];
//                     $catearray1['cate_pid'] = 0;
//                     $catearray1['create_time'] =  date('Y-m-d H:i:s');
//                     $catearray1['seller_id'] = $v['seller_id'];
//                     $goodsCateRelation->save($catearray1);
//                }




                $ruela['seller_id'] = $v['seller_id'];
                $ruela['cid'] = $ca[0];
                $ruela['brand_id']=$v['brand_is'];
                $ruela['goods_id']=$goods_id;
                $rule->save($ruela);


            }

        }


        @unlink($url);
        return json(['code' => 0, 'msg' => '添加成功']);

    }  */

    public function uploadAllExcel()
    {
        try {
            $file = request()->file('file');
            if (!$file) {
                throw new \Exception('请选择上传文件');
            }

            // 保存文件
            $saveName = Filesystem::disk('public')->putFile('excel', $file);
            $filePath = app()->getRootPath() . 'public/storage/' . $saveName;

            $reader = IOFactory::createReaderForFile($filePath);
            $spreadsheet = $reader->load($filePath);
            $sheet = $spreadsheet->getActiveSheet();

            Db::startTrans();

            // 获取有效字段名（第二行）
            $fieldNames = [];
            foreach ($sheet->getRowIterator(2) as $row) { // 从第二行开始
                foreach ($row->getCellIterator() as $cell) {
                    $fieldNames[] = trim($cell->getValue());
                }
                break; // 只取第二行字段名
            }

            // 验证必要字段是否存在
            $requiredFields = ['sku', 'seller_id'];
            foreach ($requiredFields as $field) {
                if (!in_array($field, $fieldNames)) {
                    throw new \Exception("缺少必要字段: {$field}");
                }
            }

            // 处理数据行（从第三行开始）
            foreach ($sheet->getRowIterator(3) as $row) {

                $rowData = [];
                $cellIndex = 0; // 显式追踪列索引

                foreach ($row->getCellIterator() as $cell) {
                    $fieldName = $fieldNames[$cellIndex] ?? null;
                    if ($fieldName) {
                        $rowData[$fieldName] = $cell->getFormattedValue();
                    }
                    $cellIndex++;
                }

                // 关键检查：确保sku存在
//                if (!isset($rowData['sku']) || empty($rowData['sku'])) {
//                    throw new \Exception("第{$row->getRowIndex()}行缺少sku值");
//                }




                $cellIterator = $row->getCellIterator();
                $cellIterator->setIterateOnlyExistingCells(false);

                // 构建数据字典
                foreach ($cellIterator as $index => $cell) {
                    $fieldName = $fieldNames[$index] ?? null;
                    if ($fieldName) {
                        $rowData[$fieldName] = $cell->getFormattedValue();
                    }
                }

                // 基础数据清洗
                $dbData = $this->processBaseData($rowData);

                // === 商品主表操作 ===
                $goods = Goods::where('sku', $dbData['sku'])->find();

                if ($goods) {
                    // 存在则更新
                    $goods->save($dbData);
                } else {
                    // 不存在则创建
                    $goods = new Goods();
                    $goods->save($dbData);
                }





                // === 处理分类关联 ===
                $this->processCategoryRelation(
                    $goods->id,
                    $dbData['seller_id'],
                    $this->parseCategory($dbData['cate_id'] ?? '')
                );

                // === 处理商品规则 ===
                $cateInfo = $this->parseCategory($dbData['cate_id'] ?? '');
                $this->processGoodsRule(
                    $goods->id,
                    $dbData['seller_id'],
                    $cateInfo['main'], // 从分类信息中获取主分类ID
                    $dbData['brand_id'] ?? 0
                );
            }

            Db::commit();
            return json(['code' => 0, 'msg' => '导入成功']);
        } catch (\Exception $e) {
            Db::rollback();
            return json(['code' => 500, 'msg' => '导入失败: '.$e->getMessage()]);
        } finally {
            @unlink($filePath);
        }
    }



    /**
     * 处理基础数据
     */
    private function processBaseData(array $rowData): array
    {
        // 处理JSON字段
        $jsonFields = ['slider_image', 'listprice', 'pin', 'rsku'];
        foreach ($jsonFields as $field) {
            if (!empty($rowData[$field])) {
                $rowData[$field] = $this->parseJsonField($rowData[$field], $field);
            }
        }

        // 处理数值类型
        $intFields = ['seller_id', 'sales', 'views', 'collects', 'stock', 'moq',
            'is_show', 'is_hot', 'is_recommend', 'is_new', 'is_del',
            'status', 'brand_id', 'gid', 'isbrand', 'isxian'];
        foreach ($intFields as $field) {
            $rowData[$field] = intval($rowData[$field] ?? 0);
        }

        // 处理浮点类型
        $floatFields = ['price', 'weight', 'volume'];
        foreach ($floatFields as $field) {
            $rowData[$field] = floatval($rowData[$field] ?? 0);
        }

        // 处理日期字段
        foreach (['create_time', 'update_time'] as $field) {
            if (!empty($rowData[$field])) {
                $rowData[$field] = $this->parseExcelDate($rowData[$field]);
            }
        }

        return $rowData;
    }

    /**
     * 解析分类信息（格式：主分类ID|子分类ID）
     */
    private function parseCategory(string $cateStr): array
    {
        $parts = explode('|', $cateStr);
        return [
            'main' => intval($parts[0] ?? 0),
            'sub'  => intval($parts[1] ?? 0)
        ];
    }

    /**
     * 处理分类关联关系
     */
    private function processCategoryRelation(int $goodsId, int $sellerId, array $cateInfo): void
    {
        // 删除旧关联
        GoodsCateRelation::where('goods_id', $goodsId)->delete();

        $relations = [];
        if ($cateInfo['main'] > 0) {
            $relations[] = [
                'goods_id'    => $goodsId,
                'seller_id'   => $sellerId,
                'cate_id'     => $cateInfo['main'],
                'cate_pid'    => $cateInfo['sub'],
                'create_time' => date('Y-m-d H:i:s')
            ];
        }

        if ($cateInfo['sub'] > 0) {
            $relations[] = [
                'goods_id'    => $goodsId,
                'seller_id'   => $sellerId,
                'cate_id'     => $cateInfo['sub'],
                'cate_pid'    => $cateInfo['main'],
                'create_time' => date('Y-m-d H:i:s')
            ];
        }

        if (!empty($relations)) {
            (new GoodsCateRelation())->saveAll($relations);
        }
    }

    /**
     * 处理商品规格规则
     */
    private function processGoodsRule(int $goodsId, int $sellerId, int $cateId, int $brandId): void
    {
        $ruleData = [
            'seller_id' => $sellerId,
            'cid'       => $cateId,
            'brand_id'  => $brandId,
            'goods_id'=>$goodsId,
         //   'rules'     => $this->getRuleTemplate($cateId)
        ];





        try {
            // 查询是否已存在该 SKU 的商品
           $goodsRule = new GoodsRule();
            $goodsRule->save($ruleData);
//            if ($goodsRule) {
//                // 存在则更新
//                $goods->save($dbData);
//            } else {
//                // 不存在则创建
//                $goods = new Goods();
//                $goods->save($dbData);
//            }
//            $goodsId = $goods->id;
        } catch (\Exception $e) {
            throw new \Exception("商品保存失败: " . $e->getMessage());
        }





    }

    /**
     * 获取分类对应的规则模板
     */
    private function getRuleTemplate(int $cateId): string
    {
        $template = GoodsRuleTpl::whereRaw("FIND_IN_SET(?, REPLACE(cid, '*', ''))", [$cateId])
            ->find();

        return $template ? json_encode($template->toArray()) : '[]';
    }

    /**
     * 解析JSON字段
     */
    private function parseJsonField(string $value, string $fieldName): string
    {
        try {
            $data = json_decode($value, true);

            // 特殊处理slider_image字段
            if ($fieldName === 'slider_image') {
                return json_encode(array_map(function($item) {
                    return str_replace('\\', '/', trim($item));
                }, $data));
            }

            return json_encode($data, JSON_UNESCAPED_UNICODE);
        } catch (\Exception $e) {
            return json_encode([]);
        }
    }

    /**
     * 解析Excel日期
     */
    private function parseExcelDate($value): string
    {
        if (is_numeric($value)) {
            try {
                return Date::excelToDateTimeObject($value)->format('Y-m-d H:i:s');
            } catch (\Exception $e) {
                return date('Y-m-d H:i:s');
            }
        }
        return date('Y-m-d H:i:s', strtotime($value));
    }



}