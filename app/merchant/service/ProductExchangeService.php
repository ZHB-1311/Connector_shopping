<?php

namespace app\merchant\service;

use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use PhpOffice\PhpSpreadsheet\Style\Fill;

/**
 * 商户端「产品导入 / 导出」：
 * 复用后台 app\admin\service\ProductExchangeService 的文件夹直读直写流程，
 * 差异只有三点（都在父类以开关实现，后台行为不变）：
 *   1. 导入的商品强制归属当前登录商户，Excel 不含「供应商ID」列；
 *   2. 去重 / 查找 / 导出只在本商户的商品范围内；
 *   3. Product_Source 固定写 0（商户自建，不冒充立创/自营/华秋）。
 */
class ProductExchangeService extends \app\admin\service\ProductExchangeService
{
    // 商户端列：后台 13 列去掉「供应商」列（商户自己的商品）与「规格」列
    const COLUMNS = [
        ['key' => 'sku',            'label' => 'SKU(商品料号)', 'match' => ['sku', '料号'],       'width' => 28],
        ['key' => 'name',           'label' => '商品名称',       'match' => ['名称'],              'width' => 34],
        ['key' => 'cate1',          'label' => '一级分类',       'match' => ['一级分类', '商品分类'], 'width' => 22],
        ['key' => 'cate2',          'label' => '二级分类',       'match' => ['二级分类'],          'width' => 26, 'no_fallback' => true],
        ['key' => 'glm',            'label' => '盖楼码',         'match' => ['盖楼'],              'width' => 16],
        ['key' => 'price',          'label' => '单价',           'match' => ['单价', '价格'],       'width' => 14],
        ['key' => 'original_price', 'label' => '交期',           'match' => ['交期'],              'width' => 14],
        ['key' => 'stock',          'label' => '库存',           'match' => ['库存'],              'width' => 14],
        ['key' => 'moq',            'label' => '最小起订量',     'match' => ['起订量'],            'width' => 14],
        ['key' => 'bzs',            'label' => '最小包装数量',   'match' => ['包装数', '最小包装'], 'width' => 16],
        ['key' => 'bzdw',           'label' => '包装单位',       'match' => ['包装单位'],          'width' => 14],
    ];

    public function __construct()
    {
        $userInfo = getUserInfo(config('shop.jwt_mer_key'));
        $sellerId = (int) ($userInfo['seller_id'] ?? 0);
        $this->forceSellerId = $sellerId;
        $this->scopeSellerId = $sellerId;
    }

    /**
     * 商户版导入模板：表头与 COLUMNS 同序，说明表不含「供应商ID」。
     * （父类模板里 C 列是供应商，列序对不上，故整段覆盖。）
     */
    public function buildTemplateContent(): string
    {
        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();
        $sheet->setTitle('商品信息');

        $col = 1;
        foreach (static::COLUMNS as $def) {
            $letter = \PhpOffice\PhpSpreadsheet\Cell\Coordinate::stringFromColumnIndex($col);
            $sheet->setCellValue($letter . '1', $def['label']);
            $sheet->getColumnDimension($letter)->setWidth($def['width']);
            $col++;
        }
        // 商户模板不走父类 writeHeaderRow()，这里单独铺下拉：包装单位 + 一级/二级分类级联（商户没有供应商列）
        $this->writePackUnitValidation($spreadsheet, $sheet);
        $this->writeImportValidations($spreadsheet, $sheet);
        $sheet->getStyle('A1:K1')->getFont()->setBold(true);

        $help = $spreadsheet->createSheet();
        $help->setTitle('填写说明');
        $help->fromArray(['列', '字段', '是否必填', '说明'], null, 'A1');
        $help->getStyle('A1:D1')->applyFromArray([
            'font' => ['color' => ['rgb' => 'FFFFFF'], 'bold' => true],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => '1F497D']],
        ]);
        $helpRows = [
            ['A', 'SKU(商品料号)', '必填', '商品唯一料号；本商户库内已存在、或本文件内重复的行会被跳过。'],
            ['B', '商品名称', '必填', '商品标题。'],
            ['C', '一级分类', '必填', '下拉选择，值形如「18|连接器」。'],
            ['D', '二级分类', '选填', '跟着一级分类级联的下拉；只填一级分类也可。'],
            ['E', '盖楼码', '选填', 'sp_goods.glm，盖楼分组码。'],
            ['F', '单价', '选填', '数字，如 0.075。'],
            ['G', '交期', '选填', '文本，如「7天」。'],
            ['H', '库存', '选填', '整数；留空记 0。'],
            ['I', '最小起订量', '选填', '整数。'],
            ['J', '最小包装数量', '选填', '整数。'],
            ['K', '包装单位', '选填', '从下拉里选：编带 / 吸塑盘 / 袋装 / 管装 / 盒装 / 箱装 / 捆 / 卷 / 本 / --。'],
        ];
        $help->fromArray($helpRows, null, 'A2');
        $help->setCellValue('A13', '导入的商品自动归属当前登录商户；Excel 不需要填供应商。');
        $help->mergeCells('A13:J13');
        $help->setCellValue('A15', '图片 / 资料文件：在 Excel 旁边建一个「以商品料号命名的子文件夹」，把文件放进去（平铺在 Excel 旁边的图片不导入）。');
        $help->mergeCells('A15:J15');
        $help->setCellValue('A17', '文件识别：名字含 完整SGS图 / 完整承诺书 / 2D图 / 3D图 / 备注图 按关键字认；没关键字按后缀：.pdf→PDF产品图、.step/.stp/.iges/.igs→3D图、.png/.jpg/.jpeg→轮播图。');
        $help->mergeCells('A17:J17');
        foreach (['A' => 6, 'B' => 20, 'C' => 12, 'D' => 90] as $letter => $w) {
            $help->getColumnDimension($letter)->setWidth($w);
        }

        $spreadsheet->setActiveSheetIndex(0);
        $writer = new Xlsx($spreadsheet);
        ob_start();
        $writer->save('php://output');
        $content = ob_get_clean();
        $spreadsheet->disconnectWorksheets();

        return (string) $content;
    }
}
