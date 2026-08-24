<?php
namespace app\merchant\service;


use think\facade\Db;
use think\facade\Filesystem;
use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\Shared\Date;
use app\model\goods\Goods;
use app\model\seller\Seller;
use app\model\ImportTask;
use app\model\goods\GoodsCateRelation;
use app\model\goods\GoodsRule;
use think\Exception;
use ZipArchive;
use TCPDF;
use setasign\Fpdi\Tcpdf\Fpdi;

class ImportService
{
    protected $sellerBase = [];



    protected $createdCount = 0;
    protected $updatedCount = 0;
    // 列映射配置
    protected $columnMap = [
        'sku' => 'A',          // A列: SKU 唯一(一定要一定要唯一)
        'seller_id' => 'B',     // B列: 供应商ID
        'name' => 'C',          // C列: 产品名
        'cate_str' => 'D',      // F列: 分类ID(格式 大类|子类)
        'price' => 'E',         // L列: 基本价
        'original_price' => 'F', // N列: 交期
        'stock' => 'G',        // P列: 库存
        'moq' => 'H',          // Q列: 最小起订量
        'bzs'=>'I',             //包装数
        'bzdw'=>'J',           //包装单位
        'glm'=>'K',           //盖楼码
        'shudi'=>'L',           //属地
        'cost_price'=>'M',      //产能
        'scmoq'=>'N',          //生产起订量
        'weight'=>'O',         //产品重量
    ];

    protected $fieldNameMap = [
        'logoimg' => '产品LOGO',
        'slider_image' => '轮播图',
        'epdf' => '工程PDF',
        'ppdf' => '产品PDF',
        'img2d' => '2D图纸',
        'img3d' => '3D模型',
        'sgsimg' => 'SGS证书',
        'comimg' => '质量承诺书'
    ];


    // 需要处理的文件字段

    protected $fileFields = [
        'logoimg', 'epdf', 'ppdf', 'img2d', 'img3d', 'sgsimg', 'comimg',
        'slider_image' // 新增slider_image字段
    ];


    public function __construct()
    {
        $this->sellerBase = getUserInfo(config('shop.jwt_mer_key'));



    }

    // 必传文件字段
    public function getFieldNameMap(): array
    {
        return $this->fieldNameMap;
    }

    /**
     * 处理Excel导入
     * @param string $filePath Excel文件路径
     * @param int $userId 用户ID
     * @return array
     * @throws Exception
     */
    public function processExcelImport(string $filePath, int $userId): array
    {
        ini_set('memory_limit', '2108M');

        // 重置计数器
        $this->createdCount = 0;
        $this->updatedCount = 0;
        Db::startTrans();
        try {

            // 读取Excel文件
            $reader = IOFactory::createReaderForFile($filePath);
            $spreadsheet = $reader->load($filePath);
            $sheet = $spreadsheet->getActiveSheet();

            $importId = uniqid();
            $pendingFiles = [];
            $successCount = 0;
            $failedCount = 0;

            // 创建导入任务
            $task = ImportTask::createTask([
                'user_id' => $userId,
                'task_name' => '商品导入-' . date('YmdHis'),
                'import_id' => $importId
            ]);



            // 定义需要读取的列（例如只读取M列）
            $requiredColumns = ['A','B','C','D','E','F','G','H','I','J','K','L','M','N','O']; // 这里可以根据需要添加其他列
            $columnMap = $this->columnMap; // 获取列映射关系

            // 遍历每一行数据
            foreach ($sheet->getRowIterator(2) as $row) {
                $rowIndex = $row->getRowIndex();
                $rowData = [];
                $isEmptyRow = true;

                // 只读取需要的列
                foreach ($requiredColumns as $col) {
                    $cell = $sheet->getCell($col . $rowIndex);
                    $value = $cell->getFormattedValue();
                    $rowData[$col] = $value;

                    if (!empty($value)) {
                        $isEmptyRow = false;
                    }
                }

                // 跳过空行
                if ($isEmptyRow) {
                    continue;
                }




                // 验证SKU
                if (empty($rowData[$this->columnMap['sku']])) {
                    throw new Exception("第{$rowIndex}行缺少SKU值");
                }

                // 处理商品数据
                $goodsData = $this->processGoodsData($rowData, $rowIndex);

                $open = Seller::where('id',$this->sellerBase['seller_id'])->value('is_con');

                if($open == 0 ){         //半控制
                    $goodsData['is_open'] =1;
                    // 保存商品
                    $goods = $this->saveGoods($goodsData,1);
                    // 处理分类关联
                    $this->processCategoryRelation($goods, $goodsData);
                    // 处理商品规则
                    $this->processGoodsRule($goods, $goodsData);


                    $copyGoodsData = $goodsData;
                    // $copyGoodsData['sku'] = $goodsData['sku'] . '_COPY'; // 必须修改SKU避免冲突
                    $copyGoodsData['is_open'] = 0;
                    $copyGoodsData['is_copy'] = 1;
                    $copyGoodsData['is_edit'] = 0;
                    $copyGoodsData['is_show'] = 2;

                    $copyGoodsData['osku'] =trim($goodsData['sku']); // 记录原始SKU

                    $copyGoods = $this->saveGoods($copyGoodsData,2);
                    $this->processCategoryRelation($copyGoods, $copyGoodsData);
                    $this->processGoodsRule($copyGoods, $copyGoodsData);



                }else{
                    // 保存商品
                    $goods = $this->saveGoods($goodsData);
                    // 处理分类关联
                    $this->processCategoryRelation($goods, $goodsData);
                    // 处理商品规则
                    $this->processGoodsRule($goods, $goodsData);
                }






                // 收集需要上传的文件
                $this->collectPendingFiles(
                    $importId,
                    $goods,
                    $rowData,
                    $pendingFiles
                );

                $successCount++;
            }


            // 更新任务信息
            $task->total_count = $successCount + $failedCount;
            $task->created_count =  $this->createdCount;
            $task->updated_count = $this->updatedCount;
            $task->success_count = $successCount;
            $task->failed_count = $failedCount;
            $task->pending_files = $pendingFiles;


            $task->updateStatus(ImportTask::STATUS_PROCESSING);



            Db::commit();

            return [
                'import_id' => $importId,
                'success_count' => $successCount,
                'pending_files' => $pendingFiles,
                'created_count' => $this->createdCount,
                'updated_count' => $this->updatedCount,
                'task_id' => $task->id
            ];

        } catch (Exception $e) {
            Db::rollback();
            throw $e;
        } finally {
            @unlink($filePath);
        }
    }

    /**
     * 处理商品数据
     * @param array $rowData 行数据
     * @param int $rowIndex 行号
     * @return array
     */
    protected function processGoodsData(array $rowData, int $rowIndex): array
    {

        $seller = new Seller();
        $data = [];


        foreach ($this->fileFields as $field) {
            $column = $this->columnMap[$field] ?? null;
            $value = $column && isset($rowData[$column]) ? trim($rowData[$column], '[]"') : '';

            if ($field === 'slider_image') {
                $data[$field] = !empty($value) ? $this->parseImages($value) : json_encode([]);
            } else {
                $data[$field] = $value;
            }
        }

        // 修改slider_image处理逻辑


        $data['slider_image'] = '';
        $data['sales']=0;
        $data['isxian']=0;
        $data['isbrand']=0;
        $data['gid']=0;
        $data['brand_id']=0;
        $data['status']=2;
        $data['is_del']=2;
        $data['is_new']=2;
        $data['is_recommend']=2;
        $data['is_show']=1;

        $data['collects']=0;
        $data['views']=0;
        $data['create_time']=now();
        $data['update_time']=now();
        $data['unit']='PCS';




        // 处理基本字段
        foreach ($this->columnMap as $field => $column) {

            if (!isset($rowData[$column])) {
                continue;
            }

            $value = $rowData[$column];

            switch ($field) {
                case 'seller_id':
                    $data['seller_id']=$this->sellerBase['seller_id'];
                    break;

                case 'stock':
                    $data['stock']=$value;
                    break;
                case 'moq':
                    $data['moq']=$value;
                    break;

                case 'price':
                    $data['price']=$value;
                    break;

                case 'original_price':
                    $data['original_price']=$value;
                    break;
                case 'cate_str':
                    $cateInfo = $this->parseCategory($value);
                    $data['cate_id'] = $cateInfo['main'];
                    $data['cate_pid'] = $cateInfo['sub'];
                    break;

                default:
                    $data[$field] = $value;
            }
        }


        return $data;
    }

    /**
     * 保存商品
     * @param array $data 商品数据
     * @return Goods
     * @throws Exception
     */
    protected function saveGoods(array $data, $type = 1)
    {
        if ($type == 1) {
            $goods = Goods::where(['sku' => $data['sku'], 'seller_id' => $this->sellerBase['seller_id']])->find();
        } else {
            $goods = Goods::where(['osku' => $data['sku'], 'seller_id' => $this->sellerBase['seller_id']])->find();
        }

        if ($goods) {
            // 对比数据变动
            $changes = $this->compareGoodsChanges($goods->toArray(), $data);
            $goods->save($data);
            $this->updatedCount++;

            // 记录变更日志（只记录更新）
            if (!empty($changes)) {
                $this->recordBatchChangeLog($goods->id, $goods->sku, $changes);
            }
        } else {
            $goods = new Goods();
            $goods->save($data);
            $this->createdCount++;
            // 新增商品不记录日志
        }

        return $goods;
    }

    /**
     * 处理分类关联
     * @param Goods $goods 商品对象
     * @param array $data 商品数据
     */
    protected function processCategoryRelation(Goods $goods, array $data)
    {
        GoodsCateRelation::where('goods_id', $goods->id)->delete();

        $relations = [];

        if ($data['cate_id'] > 0) {
            $relations[] = [
                'goods_id' => $goods->id,
                'seller_id' => $data['seller_id'],
                'cate_id' => $data['cate_pid'],
                'cate_pid' => $data['cate_id'],
                'create_time' => date('Y-m-d H:i:s')
            ];
        }


        if($data['cate_id'] == 0){


            $relations[] = [
                'goods_id' => $goods->id,
                'seller_id' => $data['seller_id'],
                'cate_id' => $data['cate_pid'],
                'cate_pid' => 0,
                'create_time' => date('Y-m-d H:i:s')
            ];


        }else{
            if ($data['cate_pid'] > 0) {
                $relations[] = [
                    'goods_id' => $goods->id,
                    'seller_id' => $data['seller_id'],
                    'cate_id' => $data['cate_id'],
                    'cate_pid' => 0,
                    'create_time' => date('Y-m-d H:i:s')
                ];
            }

        }






        if (!empty($relations)) {
            (new GoodsCateRelation())->saveAll($relations);
        }
    }

    /**
     * 处理商品规则
     * @param Goods $goods 商品对象
     * @param array $data 商品数据
     */
    protected function processGoodsRule(Goods $goods, array $data)
    {
        $rule = GoodsRule::where('goods_id', $goods->id)->find();

        $ruleData = [
            'seller_id' => $data['seller_id'],
            'cid' => $data['cate_id'],
            'brand_id' => $data['brand_id'],
            'goods_id' => $goods->id
        ];

        if ($rule) {
            $rule->save($ruleData);
        } else {
            $rule = new GoodsRule();
            $rule->save($ruleData);
        }
    }

    /**
     * 收集需要上传的文件
     * @param string $importId 导入ID
     * @param Goods $goods 商品对象
     * @param array $rowData 行数据
     * @param array &$pendingFiles 待上传文件列表
     */
    protected function collectPendingFiles(string $importId, Goods $goods, array $rowData, array &$pendingFiles)
    {
        foreach ($this->fileFields as $field) {
            $column = $this->columnMap[$field] ?? null;
            if (!$column) continue;

            $value = isset($rowData[$column]) ? trim($rowData[$column], '[]"') : '';

            // 特殊处理slider_image的多文件
            if ($field === 'slider_image') {
                $urls = !empty($value) ? array_filter(explode(',', $value)) : [];

                // 即使没有URL也至少创建一个上传位置
                if (empty($urls)) {
                    $pendingFiles[] = [
                        'import_id'    => $importId,
                        'goods_id'     => $goods->id,
                        'sku'          => $goods->sku,
                        'field_name'   => $field,
                        'original_url' => '',
                        'required'     => false,
                        'status'       => 'pending',
                        'is_slider'    => true,
                        'item_index'   => 0
                    ];
                } else {
                    foreach ($urls as $index => $url) {
                        $pendingFiles[] = [
                            'import_id'    => $importId,
                            'goods_id'     => $goods->id,
                            'sku'          => $goods->sku,
                            'field_name'   => $field,
                            'original_url' => trim($url),
                            'required'     => false,
                            'status'       => 'pending',
                            'is_slider'    => true,
                            'item_index'   => $index
                        ];
                    }
                }
            }
            // 其他文件字段
            else {
                $pendingFiles[] = [
                    'import_id'    => $importId,
                    'goods_id'     => $goods->id,
                    'sku'          => $goods->sku,
                    'field_name'   => $field,
                    'original_url' => $value,
                    'required'     => false,
                    'status'       => empty($value) ? 'empty' : 'pending',
                    'is_slider'    => false
                ];
            }
        }
    }

    /**
     * 自定义路径验证规则
     */
    private function isValidFileUrl(string $url): bool
    {
        $url = trim($url);
        if (empty($url)) return false;

        // 允许的格式：
        // 1. 纯文件名（如：image.jpg）
        // 2. 相对路径（如：uploads/image.jpg）
        // 3. 完整URL（如：http://example.com/image.jpg）
        return preg_match('/^([a-zA-Z0-9_\-\/\.]+|https?:.*)$/', $url);
    }
    /**
     * 上传文件
     * @param \think\File $file 文件对象
     * @param string $importId 导入ID
     * @param string $field 字段名
     * @param int $goodsId 商品ID
     * @param string $originalUrl 原始URL
     * @return array
     * @throws Exception
     */
    public function uploadFile($file, string $importId, string $field, int $goodsId, string $originalUrl): array
    {


        // 验证字段（服务层内部验证，移除Validate依赖）
        if (!in_array($field, $this->fileFields)) {
            throw new Exception('非法的文件字段: ' . $field);
        }

        // 验证文件类型
        $mime = $file->getMime();
        $allowedMimes = [
            'logoimg' => ['image/jpeg', 'image/png', 'image/gif'],
            'slider_image' => ['image/jpeg', 'image/png', 'image/gif'], // 新增
            'epdf' => ['application/pdf'],
            'ppdf' => ['application/pdf'],
            'img2d' => ['image/jpeg', 'image/png', 'image/gif'],
            'img3d' => ['image/jpeg', 'image/png', 'image/gif'],
            'sgsimg' => ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'],
            'comimg' => ['image/jpeg', 'image/png', 'image/gif', 'application/pdf']
        ];

        if (!in_array($mime, $allowedMimes[$field])) {
            throw new Exception('不支持的文件类型: ' . $mime . ' for field ' . $field);
        }

        // 保存文件
        $savePath = 'goods/' . date('Ym') . '/' . $goodsId;
        $saveName = Filesystem::disk('public')->putFile($savePath, $file);
        $fileUrl = '/storage/' . $saveName;

        // 更新商品字段（特殊处理slider_image）
        $goods = Goods::find($goodsId);
        if (!$goods) {
            throw new Exception('商品不存在');
        }

        if ($field === 'slider_image') {
            // 合并到现有的轮播图数组
            $currentImages = json_decode($goods->slider_image, true) ?: [];
            $currentImages[] = $saveName;
            $goods->slider_image = json_encode(array_unique($currentImages));
        } else {
            $goods->$field = $saveName;
        }

        $goods->save();

        // 更新任务中的文件状态
        $task = ImportTask::where('import_id', $importId)->find();
        if ($task) {
            $task->updateFileStatus($field, 'uploaded', $fileUrl);
        }



        return [
            'field_name' => $field,
            'file_url' => $fileUrl,
            'goods_id' => $goodsId,
            'sku' => $goods->sku
        ];
    }

    /**
     * 完成导入
     * @param string $importId 导入ID
     * @return array
     * @throws Exception
     */
    public function completeImport(string $importId )
    {
        $task = ImportTask::where('import_id', $importId)->find();
        if (!$task) {

            return json([
                'code' => -1,
                'msg' => " 导入任务不存在",
                'data' => []
            ]);
        }

        // 从任务中获取之前记录的统计信息
        $createdCount = $task->created_count ?? 0;
        $updatedCount = $task->updated_count ?? 0;

        // 检查必传文件是否都已上传
        $pendingFiles = $task->pending_files;



//        foreach ($pendingFiles as $file) {
//         if (  $file['status'] !== 'uploaded') {
//                return json([
//                    'code' => -1,
//                    'msg' => '必传文件'. $file['field_name']. '尚未上传',
//                    'data' => []
//                ]);
//               }
//        }



        // 更新任务状态


        $task->updateStatus(ImportTask::STATUS_COMPLETED);

        return [
            'import_id' => $importId,
            'success_count' => $task->success_count,
            'pending_files' => $pendingFiles,
            'created_count' =>$createdCount,
            'updated_count' =>$updatedCount,
            'task_id' => $task->id
        ];
    }

    // ========== 辅助方法 ==========

    protected function parseDateTime($value): string
    {
        if (empty($value)) {
            return date('Y-m-d H:i:s');
        }

        if (is_numeric($value)) {
            try {
                return Date::excelToDateTimeObject($value)->format('Y-m-d H:i:s');
            } catch (\Exception $e) {
                return date('Y-m-d H:i:s');
            }
        }

        return date('Y-m-d H:i:s', strtotime($value));
    }

    protected function parseImages(string $value): string
    {
        if (empty($value) || $value == '[]') {
            return json_encode([]);
        }

        try {
            if (strpos($value, '["') === 0) {
                $images = json_decode($value, true);
            } else {
                $images = explode(',', trim($value, '[]"'));
            }

            return json_encode(array_filter($images));
        } catch (\Exception $e) {
            return json_encode([]);
        }
    }


    protected function parseCategory(string $value): array
    {
        if (empty($value)) {
            return ['main' => 0, 'sub' => 0];
        }

        $parts = explode('|', $value);
        return [
            'main' => intval($parts[0] ?? 0),
            'sub' => intval($parts[1] ?? 0)
        ];
    }

    /**
     * 处理文件夹导入
     * @param string $sourcePath 源路径
     * @param int $userId 用户ID
     * @return array
     * @throws Exception
     */
    public function processFolderImport(string $sourcePath, int $userId): array
    {
        Db::startTrans();
        try {
            // 解压处理（如果是压缩包）
            if (pathinfo($sourcePath, PATHINFO_EXTENSION) == 'zip') {
                $sourcePath = $this->extractZip($sourcePath);
            }

            if (!is_dir($sourcePath)) {
                throw new Exception("无效的导入源路径");
            }

            $importId = uniqid();
            $pendingFiles = [];
            $successCount = 0;
            $failedCount = 0;

            // 创建导入任务
            $task = ImportTask::createTask([
                'user_id' => $userId,
                'task_name' => '文件夹导入-' . date('YmdHis'),
                'import_id' => $importId,
                'type' => 'folder'
            ]);

            // 扫描顶层文件夹（每个SKU一个文件夹）
            $items = scandir($sourcePath);
            foreach ($items as $item) {
                if (in_array($item, ['.', '..'])) continue;

                $skuPath = $sourcePath . '/' . $item;
                if (!is_dir($skuPath)) continue;

                // 获取SKU（文件夹名即为SKU）
                $sku = $item;


                $goods = Goods::where('sku', $sku)->find();


                if (!$goods) {
                    $failedCount++;
                    continue;
                }

                // 只扫描当前SKU文件夹（不递归）
                $files = $this->scanFolder($skuPath);
                $goodsData = [];
                $currentPendingFiles = [];

                $currentImages =[];

                foreach ($files as $k=> $file) {
                    $field = $this->determineField($file['filename']);
                    if (!$field) continue;

                    // 确保存储路径只包含当前SKU
                    $savePath = 'Product/' . $goods->sku . '/';
                    $saveName = $savePath . $field . '_' . md5(uniqid()) . '.' . $file['extension'];

                    try {
                        $filePath = $this->saveUploadedFile($file['path'], $saveName, $field);
                        $storagePath = '/storage/' . $filePath;

                        // 特殊处理产品图PDF
                        if ($field === 'ppdf' && strpos(strtolower($file['filename']), '产品图') !== false) {
                            $watermarkedPath = $this->addWatermarkToFile($file['path']);
                            $epdfPath = $this->saveUploadedFile($watermarkedPath, $savePath . 'epdf_' . md5(uniqid()) . '.pdf', 'epdf');
                            $goodsData['epdf'] = '/storage/' . $epdfPath;
                        }


                        // 特殊处理图片
                        if ($field === 'slider_image') {

                            if (empty($goodsData['logoimg'])) {
                                $watermarkedPath = $this->addWatermarkToFile($file['path']);
                                $logoPath = $this->saveUploadedFile($watermarkedPath, $savePath . 'logoimg_' . md5(uniqid()) . '.' . $file['extension'], 'logoimg');
                                $goodsData['logoimg'] = '/storage/' . $logoPath;
                            }

                            //   $currentImages = json_decode($goods->slider_image, true) ?: [];


                            $currentImages[] = $storagePath;

                            //  $currentImages[$k] = $storagePath;



                            $goodsData['slider_image'] = json_encode(array_unique($currentImages));

                        } else {
                            $goodsData[$field] = $storagePath;
                        }
                        // 记录文件更新日志（只记录更新）
                        add_seller_log($this->sellerBase['seller_id'], $goods->id, $this->getFileFieldType($field), "上传{$this->getFieldDisplayName($field)}", $sku);

                        $currentPendingFiles[] = [
                            'import_id' => $importId,
                            'goods_id' => $goods->id,
                            'sku' => $sku,
                            'field_name' => $field,
                            'original_path' => $file['path'],
                            'required' => false,
                            'status' => 'completed',
                            'is_slider' => $field === 'slider_image',
                            'watermark' => $this->needsWatermark($field, $file['filename'])
                        ];
                    } catch (Exception $e) {
                        // 记录失败但继续处理其他文件
                        continue;
                    }
                }



                if (!empty($goodsData)) {
                    $goods->save($goodsData);


                    $goodscopy = Goods::where('osku',$goods->sku)->find();


                    if($goodscopy && $goodscopy['is_show'] == 2){
                        $goodscopy->save($goodsData);




                    }


                    $pendingFiles = array_merge($pendingFiles, $currentPendingFiles);
                    $successCount++;
                }
            }




            // 更新任务状态
            $task->total_count = count($items) - 2; // 减去 . 和 ..
            $task->success_count = $successCount;
            $task->failed_count = $failedCount;
            $task->pending_files = $pendingFiles;
            $task->updateStatus(ImportTask::STATUS_COMPLETED);

            Db::commit();

            return [
                'import_id' => $importId,
                'success_count' => $successCount,
                'pending_files' => $pendingFiles,
                'task_id' => $task->id
            ];
        } catch (Exception $e) {
            Db::rollback();
            throw $e;
        } finally {
            // 清理临时文件
            if (isset($sourcePath) && is_dir($sourcePath)) {
                $this->removeDirectory($sourcePath);
            }
        }
    }

    /**
     * 保存上传的文件
     * @param string $sourcePath 源文件路径
     * @param string $destination 目标路径
     * @param string $field 字段名
     * @return string 保存后的文件路径
     */
    protected function saveUploadedFile(string $sourcePath, string $destination, string $field): string
    {
        // 验证源文件
        if (!file_exists($sourcePath)) {
            throw new Exception("源文件不存在: {$sourcePath}");
        }

        // 验证目标路径是否属于当前SKU
        $sku = explode('/', $destination)[1] ?? '';
        if (!Goods::where('sku', $sku)->find()) {
            throw new Exception("无效的SKU路径: {$destination}");
        }

        $content = file_get_contents($sourcePath);
        if ($content === false) {
            throw new Exception("无法读取文件内容: {$sourcePath}");
        }

        // 确保目录存在
        $dir = dirname(Filesystem::disk('public')->path($destination));
        if (!is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        $result = Filesystem::disk('public')->put($destination, $content);
        if (!$result) {
            throw new Exception("文件保存失败: {$destination}");
        }

        return $destination;
    }

    /**
     * 为文件添加水印并返回临时文件路径
     * @param string $filePath 文件路径
     * @return string 加水印后的临时文件路径
     */
    protected function addWatermarkToFile(string $filePath): string
    {
        $extension = strtolower(pathinfo($filePath, PATHINFO_EXTENSION));
        $tempPath = tempnam(sys_get_temp_dir(), 'watermark_');

        try {
            if (in_array($extension, ['jpg', 'jpeg', 'png', 'gif'])) {
                $image = \think\Image::open($filePath);
                $image->water('/www/wwwroot/test.dzyjzj.com/public/statics/home/default/image/shuiyin.png')->save($tempPath);


            } elseif ($extension === 'pdf') {
                $tempPath = $this->addPdfWatermark($filePath, $tempPath);
            } else {
                copy($filePath, $tempPath);
            }

            return $tempPath;
        } catch (\Exception $e) {
            if (file_exists($tempPath)) {
                unlink($tempPath);
            }
            throw $e;
        }
    }

    /**
     * 上传文件夹文件
     * @param \think\File $file 文件对象
     * @param string $importId 导入ID
     * @param string $field 字段名
     * @param int $goodsId 商品ID
     * @param string $originalPath 原始文件路径
     * @param bool $watermark 是否加水印
     * @return array
     * @throws Exception
     */
    public function uploadFolderFile($file, string $importId, string $field, int $goodsId, string $originalPath, bool $watermark = false): array
    {
        // 验证字段
        if (!in_array($field, $this->fileFields)) {
            throw new Exception('非法的文件字段: ' . $field);
        }

        // 获取商品信息
        $goods = Goods::find($goodsId);
        if (!$goods) {
            throw new Exception('商品不存在');
        }

        // 目标路径
        $savePath = '/storage/Product/' . $goods->sku . '/';
        $saveName = $savePath . $field . '_' . md5(uniqid()) . '.' . $file->getOriginalExtension();

        // 处理文件
        if ($watermark) {
            $this->addWatermark($file->getRealPath(), $field);



        }

        // 保存文件
        $filePath = Filesystem::disk('public')->putFileAs(
            $savePath,
            $file,
            $saveName
        );

        if (!$filePath) {
            throw new Exception('文件保存失败');
        }

        $fileUrl = '/storage/' . $filePath;

        // 更新商品字段
        if ($field === 'slider_image') {
            $currentImages = json_decode($goods->slider_image, true) ?: [];
            $currentImages[] = $filePath;
            $goods->slider_image = json_encode(array_unique($currentImages));
        } else {
            $goods->$field = $filePath;
        }

        $goods->save();

        // 更新任务状态
        $task = ImportTask::where('import_id', $importId)->find();
        if ($task) {
            $task->updateFileStatus($field, 'uploaded', $fileUrl);
        }

        return [
            'field_name' => $field,
            'file_url' => $fileUrl,
            'goods_id' => $goodsId,
            'sku' => $goods->sku
        ];
    }

    /**
     * 解压ZIP文件
     * @param string $zipPath ZIP文件路径
     * @return string 解压后的文件夹路径
     * @throws Exception
     */
    protected function extractZip(string $zipPath): string
    {
        $zip = new ZipArchive;
        $extractPath = sys_get_temp_dir() . '/' . uniqid('import_');



        if ($zip->open($zipPath) === true) {
            $zip->extractTo($extractPath);
            $zip->close();
            return $extractPath;
        } else {
            throw new Exception("无法解压ZIP文件");
        }
    }

    /**
     * 扫描文件夹内容
     * @param string $path 文件夹路径
     * @return array
     */
    protected function scanFolder(string $path): array
    {
        $files = [];
        $items = scandir($path);

        foreach ($items as $item) {
            if ($item == '.' || $item == '..') continue;

            $filePath = $path . '/' . $item;
            if (is_file($filePath)) {
                $files[] = [
                    'path' => $filePath,
                    'filename' => $item,
                    'extension' => strtolower(pathinfo($item, PATHINFO_EXTENSION))
                ];
            }
        }

        return $files;
    }

    /**
     * 根据文件名确定字段
     * @param string $filename 文件名
     * @return string|null
     */
    protected function determineField(string $filename): ?string
    {
        $filename = strtolower($filename);

        // 3D文件
        if (preg_match('/3d|三维|模型|igs|stp|max|fbx|obj|x3d|stl/', $filename)) {
            return 'img3d';
        }

        // 2D文件
        if (preg_match('/2d|二维|图纸|dwg|dxf/', $filename)) {
            return 'img2d';
        }

        // PDF文件
        if (pathinfo($filename, PATHINFO_EXTENSION) === 'pdf') {
            if (strpos($filename, '产品图') !== false) {
                return 'ppdf';
            }
            if (strpos($filename, 'sgs') !== false) {
                return 'sgsimg';
            }
            if (strpos($filename, '承认书') !== false) {
                return 'comimg';
            }
            return 'ppdf';
        }

        // 图片文件
        $imageExts = ['jpg', 'jpeg', 'png', 'gif','PNG','GIF','JPG','JPEG'];
        if (in_array(pathinfo($filename, PATHINFO_EXTENSION), $imageExts)) {
            return 'slider_image';
        }

        return null;
    }

    /**
     * 判断是否需要加水印
     * @param string $field 字段名
     * @param string $filename 文件名
     * @return bool
     */
    protected function needsWatermark(string $field, string $filename): bool
    {
        // 这些字段需要加水印
        $watermarkFields = ['logoimg', 'epdf'];

        // 文件名包含"产品图"的PDF需要加水印
        if ($field === 'ppdf' && strpos(strtolower($filename), '产品图') !== false) {
            return true;
        }

        return in_array($field, $watermarkFields);
    }




    /**
     * 添加水印
     * @param string $filePath 文件路径
     * @param string $field 字段名
     */
    protected function addWatermark(string $filePath, string $field)
    {
        try {
            $extension = strtolower(pathinfo($filePath, PATHINFO_EXTENSION));

            if (in_array($extension, ['jpg', 'jpeg', 'png', 'gif'])) {
                // 图片水印处理
//                $image = \think\Image::open($filePath);
//                $image->text('Watermark',  'D:\phpstudy_pro\WWW\nshop\api\public\statics/font/simhei.ttf'  , 20, '#000000', 9)
//                    ->save($filePath);

                add_watermark($filePath, [
                    'watermark_text' => '电子元件之家',
                    'text_color' => '#FF0000',
                    'position' => 'bottom-right',
                    'text_size' => 40
                ]);

                add_watermark($filePath, [
                    'watermark_text' => '电子元件之家',
                    'text_color' => '#FF0000',
                    'position' => 'bottom-left',
                    'text_size' => 40
                ]);

            } elseif ($extension === 'pdf') {
                // PDF水印处理 - 使用TCPDF
                $this->addPdfWatermark($filePath);
            }
        } catch (\Exception $e) {
            Log::error('添加水印失败: ' . $e->getMessage());
        }
    }

    /**
     * 使用TCPDF添加PDF水印
     * @param string $pdfPath PDF文件路径
     */
    protected function addPdfWatermark(string $sourcePath, string $outputPath = null)
    {
        $outputPath = $outputPath ?: tempnam(sys_get_temp_dir(), 'watermark_');

        try {
            $pdf = new Fpdi();

            // 设置PDF基础配置
            $pdf->setPrintHeader(false);
            $pdf->setPrintFooter(false);

            $pageCount = $pdf->setSourceFile($sourcePath);

            for ($pageNo = 1; $pageNo <= $pageCount; $pageNo++) {
                $templateId = $pdf->importPage($pageNo);
                $size = $pdf->getTemplateSize($templateId);

                // 根据原页面方向添加新页面
                $orientation = $size['width'] > $size['height'] ? 'L' : 'P';
                $pdf->AddPage($orientation, [$size['width'], $size['height']]);

                $pdf->useTemplate($templateId, 0, 0, $size['width'], $size['height'], true);

                // 设置水印
                $pdf->SetFont('stsongstdlight', 'B', 50);
                $pdf->SetTextColor(200, 200, 200);
                $pdf->SetAlpha(0.5);

                // 计算居中位置
                $x = $size['width'] / 2;
                $y = $size['height'] / 2;

                $pdf->Rotate(45, $x, $y);
                $pdf->Text($x, $y, '电子元件之家');
                $pdf->Rotate(0);
                $pdf->SetAlpha(1);

                $x = $size['width'] / 3;
                $y = $size['height'] / 3;

                $pdf->Rotate(45, $x, $y);
                $pdf->Text($x, $y, '电子元件之家');
                $pdf->Rotate(0);
                $pdf->SetAlpha(1);
            }

            $pdf->Output($outputPath, 'F');
            return $outputPath;
        } catch (\Exception $e) {
            //  throw new Exception("PDF水印处理失败: " . $e->getMessage());
            // 如果加水印失败，直接返回原文件
            if (file_exists($outputPath)) {
                unlink($outputPath);
            }
            return $sourcePath;
        }
    }

    /**
     * 递归删除目录
     * @param string $dir 目录路径
     */
    protected function removeDirectory(string $dir)
    {
        if (!is_dir($dir)) return;

        $items = scandir($dir);
        foreach ($items as $item) {
            if ($item == '.' || $item == '..') continue;

            $path = $dir . DIRECTORY_SEPARATOR . $item;
            if (is_dir($path)) {
                $this->removeDirectory($path);
            } else {
                unlink($path);
            }
        }

        rmdir($dir);
    }

    /**
     * 比对商品数据变动（批量导入专用）
     * @param array $oldData 原始数据
     * @param array $newData 新数据
     * @return array
     */
    private function compareGoodsChanges(array $oldData, array $newData): array
    {
        $changes = [];

        // 字段与操作类型的映射
        $fieldTypeMap = [
            'price' => 1,        // 修改价格
            'ppdf' => 2,         // 修改工程图
            'slider_image' => 3, // 修改商品图
            'img2d' => 4,        // 修改2D图
            'img3d' => 5,        // 修改3D图
            'sgsimg' => 6,       // 修改完整sgs
            'comimg' => 7,       // 修改承诺书
            'stock' => 8,        // 修改库存
            'bzdw' => 9,         // 修改包装方式
            'bzs' => 10,         // 修改最小包装数
            'original_price' => 11, // 修改交期
            'moq' => 12,         // 修改最小起订量
            'is_show' => [14, 15], // 下架产品/上架产品
        ];

        foreach ($fieldTypeMap as $field => $type) {
            if (array_key_exists($field, $newData)) {
                $oldValue = $oldData[$field] ?? '';
                $newValue = $newData[$field] ?? '';

                // 处理上下架状态
                if ($field === 'is_show') {
                    if ($oldValue != $newValue) {
                        $logType = ($newValue == 2) ? 14 : 15;
                        $content = $newValue == 2 ? '商品下架' : '商品上架';
                        $changes[] = [
                            'type' => $logType,
                            'content' => $content,
                            'field' => $field
                        ];
                    }
                    continue;
                }

                // 普通字段比对
                if ($this->isValueChanged($oldValue, $newValue)) {
                    $content = $this->generateChangeContent($field, $oldValue, $newValue);
                    // 如果生成了内容才记录
                    if (!empty($content)) {
                        $changes[] = [
                            'type' => is_array($type) ? $type[0] : $type,
                            'content' => $content,
                            'field' => $field
                        ];
                    }
                }
            }
        }

        return $changes;
    }

    /**
     * 判断值是否真正发生变化
     * @param mixed $oldValue
     * @param mixed $newValue
     * @return bool
     */
    private function isValueChanged($oldValue, $newValue): bool
    {
        // 处理空值情况
        $oldValue = $oldValue === null ? '' : $oldValue;
        $newValue = $newValue === null ? '' : $newValue;

        // 处理数字和字符串的对比
        if (is_numeric($oldValue) && is_numeric($newValue)) {
            return floatval($oldValue) != floatval($newValue);
        }

        // 字符串对比
        return strval($oldValue) !== strval($newValue);
    }

    /**
     * 生成变动内容描述
     * @param string $field 字段名
     * @param mixed $oldValue 旧值
     * @param mixed $newValue 新值
     * @return string
     */
    private function generateChangeContent(string $field, $oldValue, $newValue): string
    {
        $fieldNames = [
            'price' => '价格',
            'ppdf' => '工程图',
            'slider_image' => '商品图',
            'img2d' => '2D图',
            'img3d' => '3D图',
            'sgsimg' => 'SGS证书',
            'comimg' => '承诺书',
            'stock' => '库存',
            'bzdw' => '包装方式',
            'bzs' => '最小包装数',
            'original_price' => '交期',
            'moq' => '最小起订量',
        ];

        $fieldName = $fieldNames[$field] ?? $field;

        // 处理空值显示
        $oldValueDisplay = $this->formatValueForDisplay($oldValue);
        $newValueDisplay = $this->formatValueForDisplay($newValue);

        // 处理文件类型的变动（只记录上传和修改，不记录删除）
        if (in_array($field, ['epdf', 'ppdf', 'img2d', 'img3d', 'sgsimg', 'comimg', 'slider_image'])) {
            if (empty($oldValue) && !empty($newValue)) {
                return "上传{$fieldName}";
            } elseif (!empty($oldValue) && !empty($newValue) && $oldValue != $newValue) {
                return "修改{$fieldName}";
            }
            // 如果是从有值变为空（删除文件），不记录
            return '';
        }

        // 处理数值类型的变动
        if (in_array($field, ['price', 'stock', 'bzs', 'moq', 'original_price'])) {
            return "{$fieldName}从 {$oldValueDisplay} 修改为 {$newValueDisplay}";
        }

        // 处理文本类型的变动
        return "{$fieldName}从 '{$oldValueDisplay}' 修改为 '{$newValueDisplay}'";
    }

    /**
     * 格式化值用于显示
     * @param mixed $value
     * @return string
     */
    private function formatValueForDisplay($value): string
    {
        if ($value === null || $value === '') {
            return '空';
        }

        // 处理JSON字段
        if (is_string($value) && (strpos($value, '[') === 0 || strpos($value, '{') === 0)) {
            $decoded = json_decode($value, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                if (is_array($decoded)) {
                    return '数组数据(' . count($decoded) . '项)';
                }
            }
        }

        return (string)$value;
    }

    /**
     * 记录批量变更日志（使用全局方法，只记录更新）
     * @param int $goodsId 商品ID
     * @param string $sku 商品SKU
     * @param array $changes 变更内容
     */
    private function recordBatchChangeLog(int $goodsId, string $sku, array $changes)
    {
        // 只记录更新操作，不记录新增，且过滤掉空内容的变更
        if (!empty($changes)) {
            foreach ($changes as $change) {
                // 如果变更内容为空，跳过不记录
                if (empty($change['content'])) {
                    continue;
                }
                add_seller_log($this->sellerBase['seller_id'], $goodsId, $change['type'], $change['content'], $sku);
            }
        }
    }

    /**
     * 获取文件字段对应的操作类型
     * @param string $field 字段名
     * @return int
     */
    private function getFileFieldType(string $field): int
    {
        $typeMap = [

            'slider_image' => 3, // 修改商品图

            'ppdf' => 2,         // 修改工程图
            'img2d' => 4,        // 修改2D图
            'img3d' => 5,        // 修改3D图
            'sgsimg' => 6,       // 修改完整sgs
            'comimg' => 7,       // 修改承诺书
        ];

        return $typeMap[$field] ?? 18; // 默认使用文件夹导入类型
    }

    /**
     * 获取字段显示名称
     * @param string $field 字段名
     * @return string
     */
    private function getFieldDisplayName(string $field): string
    {
        $fieldNames = [

            'slider_image' => '轮播图',

            'ppdf' => '产品PDF',
            'img2d' => '2D图纸',
            'img3d' => '3D模型',
            'sgsimg' => 'SGS证书',
            'comimg' => '质量承诺书'
        ];

        return $fieldNames[$field] ?? $field;
    }
}