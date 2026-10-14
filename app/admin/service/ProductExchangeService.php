<?php
namespace app\admin\service;

use think\facade\Db;
use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;
use PhpOffice\PhpSpreadsheet\Cell\DataType;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Style\Alignment;

/**
 * 产品导入 / 导出（后台商品管理「产品导入 / 导出」）
 *
 * 口径（与需求约定一致）：
 *  - Excel 固定 11 列：SKU(商品料号) / 商品名称 / 供应商ID(code) / 商品分类 /
 *    盖楼码(glm) / 单价 / 交期 / 库存(stock) / 最小起订量 / 最小包装数量(bzs) / 包装单位(bzdw)。
 *  - 「供应商ID」列填 sp_seller.code（商户简码），导入时按简码反查 sp_seller.id；
 *    查不到就记 0 并在日志里明示，**不做 id 兜底**（导出侧同理：商户没有简码就留空并记入日志）。
 *  - 「商品分类」列格式为「一级分类id|二级分类id」，如 `18|55`（FPC插座 → 0.3PH FPC插座）；
 *    只填一级分类id 也可（如 `18`）。导入时按 sp_goods_cate 还原 cate_id/cate_pid/cate_ids。
 *  - 导入按 SKU 去重：库内已存在、或本文件内重复的，一律跳过并记日志。
 *  - 导入可指定 Product_Source（人工操作=1，或自定义值）。
 *  - **图片/资料资源**：放在 Excel 同一个文件夹里，文件名 = `<SKU>_<关键字><序号?>.<扩展名>`
 *    （见 RESOURCE_RULES）。导入后按 SKU 归档到 `public/storage/product/<SKU>/`，
 *    再按命名规则回填商品的图片/资料字段（轮播图 / 3D图集 / 2D图 / 3D图 / SGS图 / 承诺书 / PDF）。
 *  - 导出：一张「商品信息.xlsx」+ 每个 SKU 一个同名子目录，内含
 *    public/storage/product/<SKU>/ 下的全部资源文件（前端直写本地文件夹）。
 */
class ProductExchangeService
{
    const EXCEL_NAME = '商品信息.xlsx';

    // 导入模板文件名
    const TEMPLATE_NAME = '商品信息模板.xlsx';

    // 导入未分类商品归入的默认分类（与 ImportService 一致）
    const DEFAULT_CATE_ID = 369;

    // 资源暂存区里的清单文件名
    const STAGE_MANIFEST = '_manifest.json';

    // 资源文件允许的扩展名
    const EXT_IMAGE = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'];

    const EXT_MEDIA = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'pdf', 'dwg', 'dxf', 'igs', 'iges', 'stp', 'step'];

    /**
     * 资源命名规则：**只认关键字**，不看 SKU。
     *
     * 文件名的「去扩展名」形式以 `<前缀?>_<关键字><序号?>` 结尾即认定为该字段的资源：
     *   img / img1 / img2           → 轮播图（多张，按序号排序）
     *   ABC_img.jpg                 → 同上（前缀可有可无，内容不参与识别）
     *   3D图集 / 3D图集1            → 3D图集（多张）
     *   2D图 / 3D图 / SGS图 / 承诺书 / PDF → 对应单值字段
     *   ABC_pin9_img.jpg            → 轮播图（前缀是 pin 料号也照样认）
     * ⚠ 为什么不再匹配 SKU：商品有 **pin 图**，pin 的料号与商品 SKU 相似但不同
     * （如主 SKU `HYC20M/F-BTB2XN-114`、pin 料号 `HYC20M01`），
     * 若要求文件名前缀 == 商品 SKU，pin 图永远匹配不上。
     * 归属改由**文件所在的子目录**决定（见 resourceOwner()）。
     * ⚠ 顺序敏感：长关键字在前（「3D图集」必须先于「3D图」）。
     */
    const RESOURCE_RULES = [
        ['keyword' => '3D图集',   'field' => 'img3dlist',    'multi' => true,  'ext' => self::EXT_MEDIA],
        ['keyword' => '2D图',     'field' => 'img2d',        'multi' => false, 'ext' => self::EXT_MEDIA],
        ['keyword' => '3D图',     'field' => 'img3d',        'multi' => false, 'ext' => self::EXT_MEDIA],
        ['keyword' => 'SGS图',    'field' => 'sgsimg',       'multi' => false, 'ext' => self::EXT_MEDIA],
        ['keyword' => '承诺书',    'field' => 'comimg',       'multi' => false, 'ext' => self::EXT_MEDIA],
        // PDF 产品图：字段名是 PDF，但实测运营会放 .jpg（如 `_PDF.jpg`），一并接受
        ['keyword' => 'PDF',      'field' => 'ppdf',         'multi' => false, 'ext' => self::EXT_MEDIA],
        ['keyword' => 'img',      'field' => 'slider_image', 'multi' => true,  'ext' => self::EXT_IMAGE],
    ];

    // 列定义（导入/导出同序）；match 为该列的识别关键字；width 为导出/模板列宽
    const COLUMNS = [
        ['key' => 'sku',            'label' => 'SKU(商品料号)', 'match' => ['sku', '料号'],       'width' => 28],
        ['key' => 'name',           'label' => '商品名称',       'match' => ['名称'],              'width' => 34],
        ['key' => 'seller_code',    'label' => '供应商ID',       'match' => ['供应商'],            'width' => 14],
        ['key' => 'cate',           'label' => '商品分类',       'match' => ['分类'],              'width' => 16],
        ['key' => 'glm',            'label' => '盖楼码',         'match' => ['盖楼'],              'width' => 16],
        ['key' => 'price',          'label' => '单价',           'match' => ['单价', '价格'],       'width' => 14],
        ['key' => 'original_price', 'label' => '交期',           'match' => ['交期'],              'width' => 14],
        ['key' => 'stock',          'label' => '库存',           'match' => ['库存'],              'width' => 14],
        ['key' => 'moq',            'label' => '最小起订量',     'match' => ['起订量'],            'width' => 14],
        ['key' => 'bzs',            'label' => '最小包装数量',   'match' => ['包装数', '最小包装'], 'width' => 16],
        ['key' => 'bzdw',           'label' => '包装单位',       'match' => ['包装单位'],          'width' => 14],
    ];

    /**
     * 解析 Excel 并导入商品
     *
     * @param string $filePath      已落盘的 Excel 路径
     * @param int    $productSource 写入 sp_goods.Product_Source 的值
     * @param string $stageToken    资源暂存区 token（前端先上传资源时拿到的）；空则无资源
     * @return array{log:array,summary:array}
     */
    public function importExcel(string $filePath, int $productSource, string $stageToken = ''): array
    {
        $spreadsheet = IOFactory::load($filePath);
        $sheet = $spreadsheet->getActiveSheet();
        $highestRow = (int) $sheet->getHighestDataRow();
        $colMap = $this->resolveColumns($sheet);

        $rows = $sheet->rangeToArray('A1:' . $sheet->getHighestDataColumn() . $highestRow, null, true, false, true);

        $log = [];
        $summary = ['total' => 0, 'inserted' => 0, 'skipped' => 0, 'failed' => 0];

        // 第一遍：读行、校验 SKU、文件内去重
        $pending = [];
        $seen = [];
        for ($r = 2; $r <= $highestRow; $r++) {
            $row = $rows[$r] ?? [];
            $get = function (string $key) use ($row, $colMap) {
                $letter = $colMap[$key] ?? null;
                if (!$letter) {
                    return '';
                }
                $v = $row[$letter] ?? '';
                return is_string($v) ? trim($v) : (string) $v;
            };

            $sku = $get('sku');
            $name = $get('name');
            // 整行空则跳过（不计入日志）
            if ($sku === '' && $name === '' && $get('seller_code') === '' && $get('price') === '') {
                continue;
            }

            $summary['total']++;

            if ($sku === '') {
                $log[] = $this->line($r, '', $name, 'failed', 'SKU 为空，无法导入');
                $summary['failed']++;
                continue;
            }
            if (isset($seen[$sku])) {
                $log[] = $this->line($r, $sku, $name, 'skipped', '本文件内 SKU 重复（第 ' . $seen[$sku] . ' 行已处理）');
                $summary['skipped']++;
                continue;
            }
            $seen[$sku] = $r;

            $pending[] = [
                'row' => $r,
                'sku' => $sku,
                'name' => $name,
                'seller_raw' => $get('seller_code'),
                'cate_raw' => $get('cate'),
                'glm' => $get('glm'),
                'price' => $get('price'),
                'original_price' => $get('original_price'),
                'stock' => $get('stock'),
                'moq' => $get('moq'),
                'bzs' => $get('bzs'),
                'bzdw' => $get('bzdw'),
            ];
        }

        // 库内已存在的 SKU：分块查询
        $existing = [];
        $skuList = array_column($pending, 'sku');
        foreach (array_chunk($skuList, 500) as $chunk) {
            foreach (Db::name('goods')->whereIn('sku', $chunk)->column('sku') as $hit) {
                $existing[$hit] = true;
            }
        }

        // 供应商候选（按简码 code 解析，无 id 兜底）
        $sellerCodes = Db::name('seller')->column('id', 'code');

        // 分类：id => 父级 id（用于把「一级|二级」还原成 cate_id/cate_pid/cate_ids）
        $catePids = Db::name('goods_cate')->column('pid', 'id');

        // 暂存区的资源按归属搬到各商品目录（搬完各行的目录里就是它自己的文件）
        $dist = ['files' => [], 'unassigned' => []];
        if ($stageToken !== '') {
            try {
                $dist = $this->distributeStageResources($stageToken, $pending);
            } catch (\Throwable $e) {
                $log[] = $this->line(0, '', '资源归档', 'failed', '资源归档失败：' . $e->getMessage());
            }
        }
        foreach ($dist['unassigned'] as $path) {
            $log[] = $this->line(0, '', '资源归档', 'failed', '无法确定归属（子目录名/文件名前缀都不是本次导入的 SKU），已跳过：' . $path);
        }

        // 第二遍：写库
        foreach ($pending as $p) {
            if (isset($existing[$p['sku']])) {
                // 商品字段不覆盖，但刚上传的资源可以**只填空**补进去
                // （运营漏传图片后补上再导一次就能补图；已有值一律不动）
                $note = 'SKU 已存在，跳过商品字段';
                $gid = Db::name('goods')->where('sku', $p['sku'])->order('id asc')->value('id');
                if (!empty($dist['files'][$p['sku']])) {
                    $note .= '；资源 ' . count($dist['files'][$p['sku']]) . ' 个已归档';
                }
                if ($gid) {
                    $res = $this->applySkuResources((int) $gid, $p['sku'], true);
                    if (!empty($res['updates'])) {
                        $fields = array_values(array_diff(array_keys($res['updates']), ['update_time']));
                        $note .= '；已补空字段：' . implode('/', $fields);
                    }
                    if (!empty($res['skipped'])) {
                        $note .= '；' . implode('/', $res['skipped']) . ' 已有值，未动';
                    }
                }
                $log[] = $this->line($p['row'], $p['sku'], $p['name'], 'skipped', $note);
                $summary['skipped']++;
                continue;
            }

            try {
                $sellerId = $this->resolveSellerId($p['seller_raw'], $sellerCodes);
                $cate = $this->resolveCate($p['cate_raw'], $catePids);
                $data = $this->buildGoodsRow($p, $sellerId, $cate, $productSource);
                $goodsId = (int) Db::name('goods')->insertGetId($data);
                $existing[$p['sku']] = true;

                // 同一文件夹里按 SKU 命名的图片/资料：归档目录里已有的直接回填字段
                $res = $goodsId > 0 ? $this->applySkuResources($goodsId, $p['sku']) : [];

                $note = '导入成功';
                $notes = [];
                if ($p['seller_raw'] !== '' && $sellerId === 0) {
                    $notes[] = '供应商简码「' . $p['seller_raw'] . '」不存在（sp_seller.code 无此值），seller_id=0';
                }
                if ($cate['note'] !== '') {
                    $notes[] = $cate['note'];
                }
                if (!empty($dist['files'][$p['sku']])) {
                    $notes[] = '资源 ' . count($dist['files'][$p['sku']]) . ' 个已归档';
                }
                if (!empty($res['updates'])) {
                    $fields = array_values(array_diff(array_keys($res['updates']), ['update_time']));
                    $notes[] = '已回填字段：' . implode('/', $fields);
                }
                foreach ($res['single_warn'] ?? [] as $field => $urls) {
                    $notes[] = '「' . $field . '」有 ' . count($urls) . ' 个文件，只取序号最小的一个';
                }
                if ($notes) {
                    $note .= '（' . implode('；', $notes) . '）';
                }
                $log[] = $this->line($p['row'], $p['sku'], $p['name'], 'inserted', $note);
                $summary['inserted']++;
            } catch (\Throwable $e) {
                $log[] = $this->line($p['row'], $p['sku'], $p['name'], 'failed', '写入失败：' . $e->getMessage());
                $summary['failed']++;
            }
        }

        // 日志按行号排序（首轮记录文件内重复、次轮记录库内重复）
        usort($log, fn ($a, $b) => $a['row'] <=> $b['row']);

        // 资源已搬进各商品目录，暂存区收工
        if ($stageToken !== '') {
            $this->clearStage($stageToken);
        }

        return ['log' => $log, 'summary' => $summary];
    }
    /**
     * 组装一行 sp_goods 数据
     *
     * @param array $cate resolveCate() 的结果：cate_id / cate_pid / cate_ids
     */
    private function buildGoodsRow(array $p, int $sellerId, array $cate, int $productSource): array
    {
        $price = (float) $p['price'];
        $stock = (int) $p['stock'];
        if ($stock < 0) {
            $stock = 0;   // stock 为 int unsigned
        }
        $now = now();

        return [
            'sku' => $p['sku'],
            'name' => $p['name'],
            'seller_id' => $sellerId,
            'price' => $price,
            'original_price' => $p['original_price'],   // varchar：交期（如「7天」）
            'stock' => $stock,
            'glm' => $p['glm'],                          // 盖楼码
            'moq' => (int) $p['moq'],
            'bzs' => (int) $p['bzs'],
            'bzdw' => $p['bzdw'],
            'Product_Source' => $productSource,
            'code' => function_exists('getEnFirstChars') ? getEnFirstChars($p['sku']) : '',
            'cate_id' => $cate['cate_id'],
            'cate_pid' => $cate['cate_pid'],
            'cate_ids' => $cate['cate_ids'],
            'type' => 1,
            'unit' => 'PCS',
            'status' => 2,
            'is_show' => 1,
            'is_del' => 2,
            'is_new' => 2,
            'is_recommend' => 2,
            'isxian' => 0,
            'isbrand' => 0,
            'gid' => 0,
            'brand_id' => 0,
            'sales' => 0,
            'views' => 0,
            'collects' => 0,
            'highest_price' => 0,
            'slider_image' => json_encode([], JSON_UNESCAPED_SLASHES),   // 全库口径：没有轮播图时是 []，不是空串
            'listprice' => json_encode(dataPrice(['price' => $price, 'highest_price' => 0]), JSON_UNESCAPED_UNICODE),
            'create_time' => $now,
            'update_time' => $now,
        ];
    }

    /**
     * 供应商：只按商户简码 code 精确命中；查不到归 0（由调用侧在日志里明示），不做 id 兜底
     */
    private function resolveSellerId(string $raw, array $sellerCodes): int
    {
        $raw = trim($raw);
        if ($raw === '') {
            return 0;
        }
        return isset($sellerCodes[$raw]) ? (int) $sellerCodes[$raw] : 0;
    }

    /**
     * 解析「商品分类」列 → cate_id(主末级) / cate_pid(主一级) / cate_ids(JSON 全量分类)
     *
     * 支持两种写法：
     *   18|55  一级分类 18（FPC插座）→ 二级分类 55（0.3PH FPC插座）
     *   18     只有一级分类
     * 落到库里的口径与全库一致：cate_pid 恒为一级分类 id（分类本身就是一级时取它自己），
     * cate_ids = {cate_pid, cate_id}（同一值时去重），这样分类页 cate_pid / cate_id 索引筛选才命中。
     *
     * @param array $catePids sp_goods_cate：id => pid
     * @return array{cate_id:int,cate_pid:int,cate_ids:string,note:string}
     */
    private function resolveCate(string $raw, array $catePids): array
    {
        $raw = trim($raw);
        $top = 0;
        $leaf = 0;
        if ($raw !== '') {
            $parts = array_values(array_filter(
                preg_split('/[|｜\/,，、\s]+/u', $raw),
                fn ($v) => $v !== ''
            ));
            if (count($parts) >= 2) {
                $top = (int) $parts[0];
                $leaf = (int) $parts[count($parts) - 1];
            } elseif (count($parts) === 1) {
                $leaf = (int) $parts[0];
            }
        }

        // 未填 / 分类不存在 → 默认分类（商品信息-默认分类）
        if ($leaf <= 0 || !isset($catePids[$leaf])) {
            $cateId = self::DEFAULT_CATE_ID;
            $pid = (int) ($catePids[$cateId] ?? 0);
            $note = $leaf > 0 ? '分类「' . $leaf . '」不存在，已归入默认分类 ' . $cateId : '';
            $defaultPid = $pid > 0 ? $pid : $cateId;
            return [
                'cate_id' => $cateId,
                'cate_pid' => $defaultPid,
                'cate_ids' => json_encode(array_values(array_unique([$defaultPid, $cateId])), JSON_UNESCAPED_SLASHES),
                'note' => $note,
            ];
        }

        $pid = (int) $catePids[$leaf];
        $note = '';
        if ($pid > 0) {
            // 二级分类：cate_pid 取该分类真实的父级（一级分类 id）
            if ($top > 0 && $top !== $pid) {
                $note = '分类父子关系与库内不一致（填 ' . $top . '，库内父级 ' . $pid . '），已按库内父级处理';
            }
            return [
                'cate_id' => $leaf,
                'cate_pid' => $pid,
                'cate_ids' => json_encode(array_values(array_unique([$pid, $leaf])), JSON_UNESCAPED_SLASHES),
                'note' => $note,
            ];
        }

        // 一级分类：cate_pid 取它自己（与全库 3134 行一级分类商品一致）
        return [
            'cate_id' => $leaf,
            'cate_pid' => $leaf,
            'cate_ids' => json_encode([$leaf], JSON_UNESCAPED_SLASHES),
            'note' => $note,
        ];
    }

    private function line(int $row, string $sku, string $name, string $status, string $msg): array
    {
        return ['row' => $row, 'sku' => $sku, 'name' => $name, 'status' => $status, 'msg' => $msg];
    }

    /* ------------------------------------------------------------------ 图片/资料资源 ---- */

    /**
     * 按命名规则识别一个资源文件名（**只看关键字，不看前缀是不是 SKU**）。
     *
     * 前缀允许任意内容、也允许完全没有；关键字前必须是 `_` 或文件名开头，
     * 免得 `myimg.jpg` 这种被当成 `img`。
     *
     * @return array{prefix:string,field:string,multi:bool,keyword:string,index:int,ext:string,rule:array}|null
     */
    private function parseResourceName(string $filename): ?array
    {
        $name = basename(str_replace('\\', '/', $filename));
        $ext = strtolower(pathinfo($name, PATHINFO_EXTENSION));
        $stem = pathinfo($name, PATHINFO_FILENAME);
        if ($stem === '' || $ext === '') {
            return null;
        }

        foreach (self::RESOURCE_RULES as $rule) {
            $kw = preg_quote($rule['keyword'], '/');
            // 前缀可有可无：(?:^(.*)_|^)  关键字  序号?
            // i：IMG / 3D / SGS / PDF 大小写不敏感；中文不受影响
            if (!preg_match('/^(?:(.*)_)?' . $kw . '(\d*)$/iu', $stem, $m)) {
                continue;
            }
            return [
                'prefix' => trim($m[1] ?? ''),
                'field' => $rule['field'],
                'multi' => $rule['multi'],
                'keyword' => $rule['keyword'],
                'index' => ($m[2] ?? '') === '' ? 0 : (int) $m[2],
                'ext' => $ext,
                'rule' => $rule,
            ];
        }

        return null;
    }

    /**
     * 资源文件属于哪个商品 = 它所在的**子目录名**（相对所选文件夹的第一段）；
     * 直接放在 Excel 那层的文件，才退回用文件名前缀。
     */
    private function resourceOwner(string $relPath, ?array $parsed = null): string
    {
        $rel = str_replace('\\', '/', trim($relPath));
        $rel = ltrim($rel, '/');
        $parts = array_values(array_filter(explode('/', $rel), fn ($v) => $v !== '' && $v !== '.'));
        if (count($parts) > 1) {
            return trim($parts[0]);
        }
        return (string) ($parsed['prefix'] ?? '');
    }

    /* ------------------------------------------------------- 资源暂存（导入前后） ---- */

    /**
     * 资源先落到暂存区：`public/storage/import_stage/<token>/`。
     *
     * 不直接进 product/ 是因为「这个文件属于哪个商品」要等 Excel 解析完、按行归属
     * 才定得下来（子目录名 / 前缀 / 只有一行时兜底），暂存区因此不做归属判断。
     * 同批的 `_manifest.json` 记着每个文件的原相对路径，供导入时算归属。
     *
     * @param array $files    ThinkPHP 的 UploadedFile 数组
     * @param array $relPaths 与 $files 同序的文件相对路径
     * @return array{stored:array,failed:array}
     */
    public function stageImportResources(array $files, array $relPaths, string $token = ''): array
    {
        // 同一个导入过程分多批上传：token 由前端生成并复用，保证都落进同一个暂存区
        $token = preg_replace('/[^A-Za-z0-9_]/', '', $token) ?: $this->stageToken();
        $dir = $this->stageDir($token);
        if (!is_dir($dir) && !@mkdir($dir, 0755, true) && !is_dir($dir)) {
            throw new \RuntimeException('暂存目录创建失败：' . $dir);
        }

        $manifest = $this->readStageManifest($token);
        $byPath = [];
        foreach ($manifest as $m) {
            $byPath[$m['path']] = $m;
        }

        $stored = [];
        $failed = [];
        foreach ($files as $i => $file) {
            $origin = is_array($file) ? (string) ($file['name'] ?? '') : (string) $file->getOriginalName();
            $rel = (string) ($relPaths[$i] ?? $origin);
            $name = basename(str_replace('\\', '/', $origin ?: $rel));
            try {
                $parsed = $this->parseResourceName($name);
                if (!$parsed) {
                    throw new \RuntimeException('文件名不含可识别的关键字（img / 3D图集 / 2D图 / 3D图 / SGS图 / 承诺书 / PDF）');
                }
                if (!in_array($parsed['ext'], $parsed['rule']['ext'], true)) {
                    throw new \RuntimeException('扩展名 .' . $parsed['ext'] . ' 不被「' . $parsed['keyword'] . '」接受');
                }

                // 同一暂存区里重名（不同子目录的同名文件）时加短哈希前缀，避免互相覆盖
                $store = $name;
                if (isset($byPath[$rel]) || in_array($store, array_column($manifest, 'stored'), true)) {
                    $store = substr(md5($rel), 0, 6) . '_' . $name;
                }
                $dest = $dir . DIRECTORY_SEPARATOR . $store;
                if (is_array($file)) {
                    if (!@move_uploaded_file((string) $file['tmp_name'], $dest)) {
                        throw new \RuntimeException('文件落盘失败');
                    }
                } else {
                    $file->move($dir, $store);
                }
                @chmod($dest, 0644);

                $row = [
                    'path' => $rel,
                    'stored' => $store,
                    'field' => $parsed['field'],
                    'owner' => $this->resourceOwner($rel, $parsed),
                ];
                $byPath[$rel] = $row;
                $manifest = array_values(array_filter($manifest, fn ($m) => $m['path'] !== $rel));
                $manifest[] = $row;
                $stored[] = ['name' => $name, 'field' => $row['field'], 'owner' => $row['owner']];
            } catch (\Throwable $e) {
                $failed[] = ['name' => $origin, 'msg' => $e->getMessage()];
            }
        }

        @file_put_contents(
            $dir . DIRECTORY_SEPARATOR . self::STAGE_MANIFEST,
            json_encode(array_values($manifest), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)
        );
        $this->purgeStaleStages($token);

        return ['stored' => $stored, 'failed' => $failed, 'token' => $token];
    }

    /** 读暂存区清单：[[path, stored, field, owner], ...] */
    private function readStageManifest(string $token): array
    {
        $file = $this->stageDir($token) . DIRECTORY_SEPARATOR . self::STAGE_MANIFEST;
        if (!is_file($file)) {
            return [];
        }
        $rows = json_decode((string) @file_get_contents($file), true);
        return is_array($rows) ? $rows : [];
    }

    /** 删掉本次导入用的暂存区 */
    public function clearStage(string $token): void
    {
        $dir = $this->stageDir($token);
        if (!is_dir($dir)) {
            return;
        }
        foreach (glob($dir . DIRECTORY_SEPARATOR . '*') ?: [] as $f) {
            @unlink($f);
        }
        @rmdir($dir);
    }

    /** 清掉超过 1 天的遗留暂存区（导入中断时留下的） */
    private function purgeStaleStages(string $keepToken): void
    {
        $root = $this->stageRoot();
        foreach (glob($root . DIRECTORY_SEPARATOR . '*', GLOB_ONLYDIR) ?: [] as $d) {
            if (basename($d) === $keepToken) {
                continue;
            }
            if (@filemtime($d) < time() - 86400) {
                foreach (glob($d . DIRECTORY_SEPARATOR . '*') ?: [] as $f) {
                    @unlink($f);
                }
                @rmdir($d);
            }
        }
    }

    private function stageToken(): string
    {
        return 's' . date('YmdHis') . substr(md5(uniqid('', true)), 0, 6);
    }

    private function stageRoot(): string
    {
        return rtrim(app()->getRootPath(), '/\\') . DIRECTORY_SEPARATOR . 'public'
            . DIRECTORY_SEPARATOR . 'storage' . DIRECTORY_SEPARATOR . 'import_stage';
    }

    private function stageDir(string $token): string
    {
        $token = preg_replace('/[^A-Za-z0-9_]/', '', $token) ?: '';
        return $this->stageRoot() . DIRECTORY_SEPARATOR . $token;
    }

    /**
     * 按行归属把暂存区的文件搬进各自的 `public/storage/product/<商品SKU>/`，返回 [SKU => 文件清单]。
     *
     * 归属优先级：
     *   ① 文件的子目录名（或平铺时的文件名前缀）恰好 == 某行 SKU
     *   ② == 某行商品已有 pin 的料号（pin 图）
     *   ③ Excel 只有 1 行 → 全部归它
     *   ④ 都不满足 → 不搬、记进 $unassigned 由调用方写日志（绝不静默丢）
     */
    private function distributeStageResources(string $token, array $pending): array
    {
        $manifest = $this->readStageManifest($token);
        if (!$manifest) {
            return ['files' => [], 'unassigned' => []];
        }

        $skus = array_values(array_unique(array_column($pending, 'sku')));
        $single = count($skus) === 1 ? $skus[0] : '';

        // 各行已有的 pin 料号（pin 图的前缀就是它）
        $pinOwners = [];
        foreach ($skus as $sku) {
            $pinRaw = (string) Db::name('goods')->where('sku', $sku)->order('id asc')->value('pin');
            foreach (json_decode($pinRaw ?: '[]', true) ?: [] as $pin) {
                $no = trim((string) ($pin['no'] ?? ''));
                if ($no !== '') {
                    $pinOwners[$no] = $sku;
                }
            }
        }

        $dir = $this->stageDir($token);
        $bySku = [];
        $unassigned = [];
        foreach ($manifest as $m) {
            $owner = trim((string) ($m['owner'] ?? ''));
            $target = '';
            if ($owner !== '' && in_array($owner, $skus, true)) {
                $target = $owner;
            } elseif ($owner !== '' && isset($pinOwners[$owner])) {
                $target = $pinOwners[$owner];
            } elseif ($single !== '') {
                $target = $single;
            }
            if ($target === '') {
                $unassigned[] = $m['path'];
                continue;
            }
            $bySku[$target][] = ['stored' => (string) $m['stored'], 'path' => (string) $m['path']];
        }

        // 搬进商品目录（同名已存在就跳过，不覆盖已有文件）
        foreach ($bySku as $sku => $items) {
            $targetDir = $this->resourceDir($sku);
            if (!is_dir($targetDir) && !@mkdir($targetDir, 0755, true) && !is_dir($targetDir)) {
                throw new \RuntimeException('目录创建失败：' . $targetDir);
            }
            $moved = [];
            foreach ($items as $it) {
                $from = $dir . DIRECTORY_SEPARATOR . $it['stored'];
                $to = $targetDir . DIRECTORY_SEPARATOR . basename($it['path']);
                if (is_file($from)) {
                    if (is_file($to)) {
                        @unlink($from);
                    } elseif (!@rename($from, $to)) {
                        @copy($from, $to);
                        @unlink($from);
                    }
                    @chmod($to, 0644);
                }
                $moved[] = basename($it['path']);
            }
            $bySku[$sku] = $moved;
        }

        return ['files' => $bySku, 'unassigned' => $unassigned];
    }

    /**
     * 扫描某个 SKU 的资源目录，按命名规则回填商品的图片/资料字段。
     *
     * 规则（与 RESOURCE_RULES 一致）：
     *   轮播图   img / img1 / img2 …   → slider_image（JSON 数组，按序号排序）
     *   3D图集   3D图集 / 3D图集1 …     → img3dlist（JSON 数组，按序号排序）
     *   2D图 / 3D图 / 完整SGS图 / 完整承诺书 / PDF产品图 → 对应单值字段
     * logoimg 取轮播图第一张的**水印缓存地址**（与后台保存商品同一口径）；
     * ppdf 有值时同步 epdf（沿用后台「epdf 由 ppdf 派生」的口径，否则用户端资料下载无文件）。
     *
     * @param bool $onlyEmpty 只填空：已有值的字段不动（用于「SKU 已存在，跳过商品字段」的行，
     *                        让运营补传图片后重导一次就能补上，且不会覆盖已有图）
     * @return array 回填的字段（无资源时为空数组）
     */
    public function applySkuResources(int $goodsId, string $sku, bool $onlyEmpty = false): array
    {
        $dir = $this->resourceDir($sku);
        if ($sku === '' || !is_dir($dir)) {
            return [];
        }

        $current = [];
        if ($onlyEmpty) {
            $current = Db::name('goods')->where('id', $goodsId)
                ->field('slider_image,img3dlist,img2d,img3d,sgsimg,comimg,ppdf,epdf,logoimg')
                ->find() ?: [];
        }

        $grouped = [];
        $singleWarn = [];
        foreach (scandir($dir) ?: [] as $fn) {
            if ($fn === '.' || $fn === '..') {
                continue;
            }
            $path = $dir . DIRECTORY_SEPARATOR . $fn;
            if (!is_file($path)) {
                continue;
            }
            $parsed = $this->parseResourceName($fn);
            // 归属已由目录决定（这个目录就是本商品的），这里只认「文件名含关键字」的文件；
            // 前缀是商品 SKU 还是 pin 料号都无所谓，甚至没有前缀也认。
            if (!$parsed) {
                continue;
            }
            $grouped[$parsed['field']][] = [
                'index' => $parsed['index'],
                'url' => '/storage/product/' . str_replace('\\', '/', $sku) . '/' . $fn,
            ];
        }
        if (!$grouped) {
            return [];
        }

        $updates = [];
        $skipped = [];
        foreach ($grouped as $field => $items) {
            if ($onlyEmpty && !$this->isBlankField($current[$field] ?? null)) {
                $skipped[] = $field;
                continue;
            }
            usort($items, fn ($a, $b) => $a['index'] <=> $b['index']);
            $urls = array_values(array_unique(array_column($items, 'url')));
            $multi = (bool) $this->ruleByField($field)['multi'];
            if ($multi) {
                $updates[$field] = json_encode($urls, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
            } else {
                if (count($urls) > 1) {
                    $singleWarn[$field] = $urls;
                }
                $updates[$field] = $urls[0];
            }
        }

        // 用户端展示图：轮播图第一张 → 水印缓存地址（读时由 WatermarkService 补版本令牌）
        if (!empty($grouped['slider_image']) && !in_array('slider_image', $skipped, true)) {
            $first = json_decode($updates['slider_image'], true)[0] ?? '';
            if ($first !== '' && (!$onlyEmpty || $this->isBlankField($current['logoimg'] ?? null))) {
                $updates['logoimg'] = \app\service\WatermarkService::cacheUrlFor($first) ?: $first;
            }
        } elseif (!$onlyEmpty) {
            // 全库口径：没有轮播图时 slider_image 是 []，不是空串（存量 13.2 万行无空串）
            $updates['slider_image'] = json_encode([], JSON_UNESCAPED_SLASHES);
        }
        if (!empty($updates['ppdf']) && (!$onlyEmpty || $this->isBlankField($current['epdf'] ?? null))) {
            $updates['epdf'] = $updates['ppdf'];
        }

        if (!$updates) {
            return ['updates' => [], 'skipped' => $skipped, 'single_warn' => []];
        }
        $updates['update_time'] = now();

        Db::name('goods')->where('id', $goodsId)->update($updates);

        return ['updates' => $updates, 'skipped' => $skipped, 'single_warn' => $singleWarn];
    }

    /**
     * 字段是否为空（供「只填空」判断）：null / 空串 / 空 JSON 数组 都算空
     */
    private function isBlankField($value): bool
    {
        if ($value === null) {
            return true;
        }
        $s = trim((string) $value);
        return $s === '' || $s === '[]' || $s === 'null';
    }

    /**
     * 按字段名取规则定义
     */
    private function ruleByField(string $field): array
    {
        foreach (self::RESOURCE_RULES as $rule) {
            if ($rule['field'] === $field) {
                return $rule;
            }
        }
        return ['keyword' => '', 'field' => $field, 'multi' => false, 'ext' => []];
    }

    /**
     * 商品资源的归档目录：public/storage/product/<SKU>
     */
    private function resourceDir(string $sku): string
    {
        $root = rtrim(app()->getRootPath(), '/\\') . DIRECTORY_SEPARATOR . 'public'
            . DIRECTORY_SEPARATOR . 'storage' . DIRECTORY_SEPARATOR . 'product';
        $sku = str_replace(['/', '\\'], DIRECTORY_SEPARATOR, trim($sku));
        return $sku === '' ? rtrim($root, DIRECTORY_SEPARATOR) : $root . DIRECTORY_SEPARATOR . $sku;
    }

    /**
     * 按表头关键字解析列 → ['sku' => 'A', ...]；识别不到的关键字回退为定义顺序
     */
    private function resolveColumns($sheet): array
    {
        $colCount = Coordinate::columnIndexFromString($sheet->getHighestDataColumn());
        $letters = [];
        $headers = [];
        for ($i = 1; $i <= $colCount; $i++) {
            $letter = Coordinate::stringFromColumnIndex($i);
            $letters[$i - 1] = $letter;
            $headers[$letter] = mb_strtolower(trim((string) $sheet->getCell($letter . '1')->getValue()));
        }

        $used = [];
        $map = [];
        foreach (self::COLUMNS as $idx => $def) {
            $found = null;
            foreach ($letters as $letter) {
                if (isset($used[$letter])) {
                    continue;
                }
                $h = $headers[$letter] ?? '';
                foreach ($def['match'] as $kw) {
                    if ($kw !== '' && mb_strpos($h, mb_strtolower($kw)) !== false) {
                        $found = $letter;
                        break 2;
                    }
                }
            }
            $map[$def['key']] = $found ?: ($letters[$idx] ?? null);
            if ($found) {
                $used[$found] = true;
            }
        }

        return $map;
    }

    /**
     * 导出清单：Excel 文件名 + 每个 SKU 的资源文件
     */
    public function exportManifest(string $ids): array
    {
        $goodsList = $this->fetchGoods($ids);

        $skus = [];
        foreach ($goodsList as $g) {
            $sku = (string) $g['sku'];
            $skus[] = [
                'sku' => $sku,
                'files' => $this->scanSkuResources($sku),
            ];
        }

        return [
            'excel_name' => self::EXCEL_NAME,
            'goods_count' => count($goodsList),
            'file_count' => array_sum(array_map(fn ($s) => count($s['files']), $skus)),
            'skus' => $skus,
            // 「供应商ID」列写不出来的行：商户没有简码 / 根本没有商户，导出日志里直接报出来
            'warnings' => $this->sellerCodeWarnings($goodsList),
        ];
    }

    /**
     * 找出「供应商ID」列为空的商品（商户没有简码，或商品没有商户），供导出日志提示
     */
    private function sellerCodeWarnings(array $goodsList): array
    {
        $warnings = [];
        foreach ($goodsList as $g) {
            $code = isset($g['seller_code']) ? (string) $g['seller_code'] : '';
            if ($code !== '') {
                continue;
            }
            $sellerId = (int) $g['seller_id'];
            $warnings[] = $sellerId > 0
                ? 'SKU ' . $g['sku'] . '：商户（seller_id=' . $sellerId . '）没有简码，供应商ID 列留空'
                : 'SKU ' . $g['sku'] . '：未匹配到商户（seller_id=0），供应商ID 列留空';
        }
        return $warnings;
    }

    /**
     * 生成导出用 Excel（列顺序同 COLUMNS）并返回二进制内容
     */
    public function buildExcelContent(string $ids): string
    {
        $goodsList = $this->fetchGoods($ids);

        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();

        $this->writeHeaderRow($sheet);
        $this->writeColumnWidths($sheet);

        $row = 2;
        foreach ($goodsList as $g) {
            $col = 1;
            foreach (self::COLUMNS as $def) {
                $letter = Coordinate::stringFromColumnIndex($col);
                $sheet->setCellValueExplicit($letter . $row, $this->exportCellValue($def['key'], $g), DataType::TYPE_STRING);
                $col++;
            }
            $row++;
        }

        $writer = new Xlsx($spreadsheet);
        ob_start();
        $writer->save('php://output');
        $content = ob_get_clean();
        $spreadsheet->disconnectWorksheets();

        return (string) $content;
    }

    /**
     * 生成导入模板（列头 + 「填写说明」工作表）
     *
     * 模板只含表头、不放示例数据行，避免用户忘了删示例行而误导入一条假商品；
     * 每个字段的含义与填写要求写在第 2 张「填写说明」表里。
     */
    public function buildTemplateContent(): string
    {
        $spreadsheet = new Spreadsheet();

        $sheet = $spreadsheet->getActiveSheet();
        $sheet->setTitle('商品信息');

        $this->writeHeaderRow($sheet);
        $this->writeColumnWidths($sheet);

        $help = $spreadsheet->createSheet();
        $help->setTitle('填写说明');
        $help->fromArray(['列', '字段', '是否必填', '说明'], null, 'A1');
        $help->getStyle('A1:D1')->applyFromArray([
            'font' => ['color' => ['rgb' => 'FFFFFF'], 'bold' => true],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => '1F497D']],
        ]);
        $helpRows = [
            ['A', 'SKU(商品料号)', '必填', '商品唯一料号；库内已存在或本文件内重复的行会被跳过。'],
            ['B', '商品名称', '必填', '商品标题。'],
            ['C', '供应商ID', '选填', '填商户简码 sp_seller.code（如 HYC02）；查不到该简码时按 seller_id=0 落库并在导入日志里报错，不做 id 兜底。留空记 0。'],
            ['D', '商品分类', '选填', '格式「一级分类id|二级分类id」，如 18|55（FPC插座 → 0.3PH FPC插座）；只填一级分类id 也可（如 18）。留空或分类不存在则归入默认分类 ' . self::DEFAULT_CATE_ID . '。'],
            ['E', '盖楼码', '选填', 'sp_goods.glm，盖楼分组码，如 HYC-001107。'],
            ['F', '单价', '选填', '数字，如 0.075。'],
            ['G', '交期', '选填', '文本，如「7天」。'],
            ['H', '库存', '选填', '整数，写入 sp_goods.stock；留空记 0。'],
            ['I', '最小起订量', '选填', '整数。'],
            ['J', '最小包装数量', '选填', '整数。'],
            ['K', '包装单位', '选填', '如 编带 / 袋装 / 盒装 / 卷。'],
        ];
        $help->fromArray($helpRows, null, 'A2');

        // ---- 图片/资料资源的命名规则（运营最常问的部分，直接写进模板） ----
        $row = 2 + count($helpRows) + 1;
        $help->setCellValue('A' . $row, '图片 / 资料资源（放在本 Excel 所在的文件夹里，文件名含关键字就自动挂到商品上）');
        $help->mergeCells('A' . $row . ':D' . $row);
        $help->getStyle('A' . $row)->applyFromArray([
            'font' => ['color' => ['rgb' => 'FFFFFF'], 'bold' => true],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => '1F497D']],
        ]);
        $row++;
        $help->fromArray(['文件名', '挂到哪个字段', '数量', '说明'], null, 'A' . $row);
        $help->getStyle('A' . $row . ':D' . $row)->getFont()->setBold(true);
        $row++;
        $resRows = [
            ['img / img1 / img2 …', '轮播图 slider_image', '多张', '前缀可有可无：img.jpg、img1.jpg、ABC_img.jpg、pin料号_img.jpg 都认；按序号排序（无序号排最前）。图片支持 jpg / jpeg / png / gif / webp / bmp。'],
            ['3D图集 / 3D图集1 …', '3D图集 img3dlist', '多张', '同上，按序号排序；图片与 pdf / dwg / dxf / igs / iges / stp / step 都收。'],
            ['2D图', '2D图 img2d', '单张', '如 2D图.dwg、ABC_2D图.jpg；命中多个时取序号最小的那个。'],
            ['3D图', '3D图 img3d', '单张', '如 3D图.stp。'],
            ['SGS图', '完整SGS图 sgsimg', '单张', '如 SGS图.pdf、SGS图.jpg。'],
            ['承诺书', '完整承诺书 comimg', '单张', '如 承诺书.pdf、承诺书.jpg。'],
            ['PDF', 'PDF产品图 ppdf', '单张', '如 PDF.pdf；也接受图片（PDF.jpg）。同时同步到 epdf（用户端资料下载用）。'],
        ];
        $help->fromArray($resRows, null, 'A' . $row);
        $row += count($resRows) + 1;
        $help->setCellValue('A' . $row,
            '归属哪个商品：按「文件所在子目录」判断 —— 把某个商品的文件放进以该商品 SKU 命名的子文件夹里（如 批量上传测试123/ 里放它的图）；'
            . '多个商品就建多个子文件夹，互不干扰。pin 图的文件名前缀是 pin 料号（和商品 SKU 不同）也没关系，照样挂到所在子目录的那个商品上。'
            . '直接放在 Excel 这一层的文件，才按文件名前缀认商品；Excel 只有一行时全部归这一行。以上都对不上会在导入日志里报「无法确定归属」并跳过。');
        $help->mergeCells('A' . $row . ':D' . $row);
        $help->getStyle('A' . $row)->getAlignment()->setWrapText(true);
        $help->getRowDimension($row)->setRowHeight(64);

        foreach (['A' => 22, 'B' => 22, 'C' => 8, 'D' => 72] as $letter => $w) {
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

    /**
     * 写表头行（按 COLUMNS 顺序）
     */
    private function writeHeaderRow($sheet): void
    {
        $col = 1;
        foreach (self::COLUMNS as $def) {
            $sheet->setCellValue(Coordinate::stringFromColumnIndex($col) . '1', $def['label']);
            $col++;
        }
        $last = Coordinate::stringFromColumnIndex(count(self::COLUMNS));
        $sheet->getStyle('A1:' . $last . '1')->applyFromArray([
            'font' => ['color' => ['rgb' => 'FFFFFF'], 'size' => 12, 'bold' => true],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => '1F497D']],
            'alignment' => ['vertical' => Alignment::VERTICAL_CENTER, 'horizontal' => Alignment::HORIZONTAL_CENTER],
        ]);
        $sheet->getRowDimension(1)->setRowHeight(28);
    }

    private function writeColumnWidths($sheet): void
    {
        $col = 1;
        foreach (self::COLUMNS as $def) {
            $sheet->getColumnDimension(Coordinate::stringFromColumnIndex($col))->setWidth($def['width'] ?? 14);
            $col++;
        }
    }

    /**
     * 导出时某一列取什么值
     */
    private function exportCellValue(string $key, array $g): string
    {
        switch ($key) {
            case 'seller_code':
                // 商户没有简码就留空，由 exportManifest() 的 warnings 在导出日志里报错，不退回写 id
                return isset($g['seller_code']) ? (string) $g['seller_code'] : '';
            case 'cate':
                return $this->formatCate($g);
            case 'price':
                return $this->formatPrice($g['price']);
            case 'glm':
            case 'bzdw':
            case 'original_price':
            case 'sku':
            case 'name':
                return (string) ($g[$key] ?? '');
            default:
                return (string) (int) ($g[$key] ?? 0);
        }
    }

    /**
     * 导出「商品分类」列：「一级id|二级id」；一级分类商品（cate_pid == cate_id）只写一个 id
     */
    private function formatCate(array $g): string
    {
        $cid = (int) $g['cate_id'];
        $pid = (int) $g['cate_pid'];
        if ($cid <= 0) {
            return '';
        }
        return ($pid > 0 && $pid !== $cid) ? $pid . '|' . $cid : (string) $cid;
    }

    private function fetchGoods(string $ids): array
    {
        $idArr = array_values(array_filter(array_map('intval', explode(',', $ids)), fn ($v) => $v > 0));
        if (empty($idArr)) {
            return [];
        }
        return Db::name('goods')->alias('g')
            ->leftJoin('seller s', 's.id = g.seller_id')
            ->field('g.id,g.sku,g.name,g.seller_id,g.cate_id,g.cate_pid,g.glm,g.stock,g.price,g.original_price,g.moq,g.bzs,g.bzdw,s.code as seller_code')
            ->whereIn('g.id', $idArr)
            ->order('g.id', 'desc')
            ->select()
            ->toArray();
    }

    private function formatPrice($value): string
    {
        $n = (float) $value;
        return rtrim(rtrim(number_format($n, 3, '.', ''), '0'), '.') ?: '0';
    }

    /**
     * 扫描 public/storage/product/<sku>/ 下的全部资源文件
     */
    private function scanSkuResources(string $sku): array
    {
        if ($sku === '') {
            return [];
        }
        $root = rtrim(app()->getRootPath(), '/\\') . DIRECTORY_SEPARATOR . 'public' . DIRECTORY_SEPARATOR . 'storage' . DIRECTORY_SEPARATOR . 'product';
        $dir = $root . DIRECTORY_SEPARATOR . str_replace(['/', '\\'], DIRECTORY_SEPARATOR, $sku);

        $realRoot = realpath($root);
        $realDir = realpath($dir);
        if (!$realRoot || !$realDir || !is_dir($realDir) || strpos($realDir, $realRoot) !== 0) {
            return [];
        }

        $files = [];
        $it = new \RecursiveIteratorIterator(
            new \RecursiveDirectoryIterator($realDir, \FilesystemIterator::SKIP_DOTS),
            \RecursiveIteratorIterator::LEAVES_ONLY
        );
        foreach ($it as $file) {
            if (!$file->isFile()) {
                continue;
            }
            $path = str_replace('\\', '/', $file->getPathname());
            $rel = ltrim(substr($path, strlen(str_replace('\\', '/', $realDir))), '/');
            $files[] = [
                // 相对 /storage 的路径，前端按 /storage/<path> 取文件
                'path' => 'product/' . str_replace('\\', '/', $sku) . '/' . $rel,
                // 相对 SKU 目录的路径，前端据此还原子目录结构
                'rel' => $rel,
                'name' => $file->getFilename(),
                'size' => $file->getSize(),
            ];
        }
        usort($files, fn ($a, $b) => strcmp($a['name'], $b['name']));

        return $files;
    }
}
