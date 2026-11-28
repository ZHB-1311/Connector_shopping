<?php
// 应用公共文件
use app\model\system\SysSetting;
use think\facade\App;
use think\facade\Event;
use think\facade\Route;
use think\facade\View;
use think\helper\{Str};
use think\session\driver\File;
use think\facade\Filesystem;
use think\Image;




if (!function_exists('add_watermark')) {
    /**
     * 图片加水印功能
     * @param string $imagePath 原图路径（支持相对和绝对路径）
     * @param array $options 配置选项
     * @return string|bool 返回处理后的图片路径，失败返回false
     * $result = add_watermark('storage/image/product.jpg', [
    'watermark_text' => '版权所有 © 2023',
    'text_color' => '#FF0000',
    'position' => 'bottom-right'
    ]);

    // 保存为新文件
    $result = add_watermark('storage/image/product.jpg', [
    'watermark_text' => '样品图',
    'text_size' => 30,
    'save_path' => 'storage/image/product_watermarked.jpg'
    ]);
     */
    function add_watermark($imagePath, $options = [])
    {
        try {
            // 默认配置
            $defaultOptions = [
                'watermark_type' => 'text',       // 水印类型：text/text_img/image
                'watermark_text' => '© MySite',  // 文字水印内容
                'text_color' => '#FF0000',       // 文字颜色
                'text_size' => 20,               // 文字大小
                'text_angle' => 0,               // 文字角度
                'text_font' => '',               // 字体文件路径
                'watermark_image' => '',         // 图片水印路径
                'position' => 'bottom-right',    // 水印位置：top-left/top-center/top-right/center-left/center/center-right/bottom-left/bottom-center/bottom-right
                'opacity' => 80,                 // 透明度 0-100
                'offset_x' => 10,                // X轴偏移量
                'offset_y' => 10,                // Y轴偏移量
                'save_path' => '',               // 自定义保存路径，为空则覆盖原图
                'quality' => 90                  // 图片质量 0-100
            ];

            // 合并配置
            $options = array_merge($defaultOptions, $options);

            // 检查原图是否存在
            if (!file_exists($imagePath)) {
                $imagePath = Filesystem::disk('public')->path($imagePath);
                if (!file_exists($imagePath)) {
                    throw new \Exception("原图不存在: {$imagePath}");
                }
            }

            // 初始化图像处理
            $image = Image::open($imagePath);

            // 处理不同类型水印
            switch ($options['watermark_type']) {
                case 'text':
                    // 文字水印
                    if (empty($options['text_font'])) {
                        // 默认使用系统字体（需要确保服务器有中文字体）
                        $options['text_font'] ='/www/wwwroot/test.dzyjzj.com/public/statics/font/simhei.ttf';
                    }


                    $image->text(
                        $options['watermark_text'],
                        $options['text_font'],
                        $options['text_size'],
                        $options['text_color'],
                        getTextPosition($image, $options),
                        $options['text_angle'],
                        $options['offset_x'],
                        $options['offset_y']
                    );




                    break;

                case 'image':
                    // 图片水印
                    if (empty($options['watermark_image'])) {
                        throw new \Exception("图片水印需要指定watermark_image路径");
                    }

                    $watermarkPath = $options['watermark_image'];
                    if (!file_exists($watermarkPath)) {
                        $watermarkPath = Filesystem::disk('public')->path($watermarkPath);
                        if (!file_exists($watermarkPath)) {
                            throw new \Exception("水印图片不存在: {$options['watermark_image']}");
                        }
                    }

                    $image->water(
                        $watermarkPath,
                        getPosition($image, $options),
                        $options['opacity']
                    );
                    break;

                case 'text_img':
                    // 先文字后图片水印
                    add_watermark($imagePath, array_merge($options, ['watermark_type' => 'text']));
                    add_watermark($imagePath, array_merge($options, ['watermark_type' => 'image']));
                    break;

                default:
                    throw new \Exception("不支持的水印类型: {$options['watermark_type']}");
            }

            // 确定保存路径
            $savePath = $options['save_path'] ?: $imagePath;
            if ($options['save_path'] && !is_dir(dirname($savePath))) {
                mkdir(dirname($savePath), 0755, true);
            }

            // 保存图片
            $image->save($savePath, null, $options['quality']);

            return $savePath;

        } catch (\Exception $e) {
            // 记录错误日志
            \think\facade\Log::error('图片加水印失败: ' . $e->getMessage(), [
                'image' => $imagePath,
                'options' => $options
            ]);
            return false;
        }
    }

    /**
     * 获取水印位置坐标
     * @param Image $image 图像对象
     * @param array $options 配置选项
     * @return array [x, y] 坐标
     */
    function getPosition($image, $options)
    {
        $imageWidth = $image->width();
        $imageHeight = $image->height();

        switch ($options['position']) {
            case 'top-left':
                return [$options['offset_x'], $options['offset_y']];
            case 'top-center':
                return [($imageWidth / 2), $options['offset_y']];
            case 'top-right':
                return [$imageWidth - $options['offset_x'], $options['offset_y']];
            case 'center-left':
                return [$options['offset_x'], ($imageHeight / 2)];
            case 'center':
                return [($imageWidth / 2), ($imageHeight / 2)];
            case 'center-right':
                return [$imageWidth - $options['offset_x'], ($imageHeight / 2)];
            case 'bottom-left':
                return [$options['offset_x'], $imageHeight - $options['offset_y']];
            case 'bottom-center':
                return [($imageWidth / 2), $imageHeight - $options['offset_y']];
            case 'bottom-right':
                return [$imageWidth - $options['offset_x'], $imageHeight - $options['offset_y']];
            default:
                return [$options['offset_x'], $options['offset_y']];
        }
    }

    function getTextPosition($image, $options)
    {
        $width = $image->width();
        $height = $image->height();
        $offsetX = $options['offset_x'];
        $offsetY = $options['offset_y'];

        // 计算文字高度（近似值）
        $textHeight = $options['text_size'] * 1.2;

        switch ($options['position']) {
            case 'top-left':
                return [Image::WATER_NORTHWEST, $offsetX, $offsetY + $textHeight];
            case 'top-center':
                return [Image::WATER_NORTH, $offsetX, $offsetY + $textHeight];
            case 'top-right':
                return [Image::WATER_NORTHEAST, $offsetX, $offsetY + $textHeight];
            case 'center-left':
                return [Image::WATER_WEST, $offsetX, $offsetY];
            case 'center':
                return [Image::WATER_CENTER, $offsetX, $offsetY];
            case 'center-right':
                return [Image::WATER_EAST, $offsetX, $offsetY];
            case 'bottom-left':
                return [Image::WATER_SOUTHWEST, $offsetX, $offsetY];
            case 'bottom-center':
                return [Image::WATER_SOUTH, $offsetX, $offsetY];
            case 'bottom-right':
                return [Image::WATER_SOUTHEAST, $offsetX, $offsetY];
            default:
                return [Image::WATER_SOUTHEAST, $offsetX, $offsetY];
        }
    }


}


function formatDate($datetime) {
    // 当前时间
    $now = new DateTime();
    // 输入的时间
    $date = new DateTime($datetime);

    // 获取今天的 00:00:00
    $todayStart = new DateTime('today');
    // 获取昨天的 00:00:00
    $yesterdayStart = new DateTime('yesterday');
    // 获取前天的 00:00:00（用于边界判断）
    $dayBeforeYesterday = new DateTime('yesterday -1 day');

    // 今天
    if ($date >= $todayStart) {
        return '今天 ' . $date->format('H:i');
    }
    // 昨天
    elseif ($date >= $yesterdayStart && $date < $todayStart) {
        return '昨天 ' . $date->format('H:i');
    }
    // 其他情况返回原格式
    else {
        return $datetime;
    }
}

/**
 * 将字节大小转换为易读的格式（KB, MB, GB等）
 *
 * @param int $bytes 字节大小
 * @param int $precision 保留的小数位数，默认为2
 * @return string 格式化后的字符串
 */
function formatBytes($bytes, $precision = 2) {
    $units = array('B', 'KB', 'M', 'G');

    $bytes = max($bytes, 0);
    $pow = floor(($bytes ? log($bytes) : 0) / log(1024));
    $pow = min($pow, count($units) - 1);

    // 计算转换后的大小
    $bytes /= (1 << (10 * $pow));

    // 或者可以使用 pow(1024, $pow)
    // $bytes /= pow(1024, $pow);

    return round($bytes, $precision) . ' ' . $units[$pow];
}


/**
 * 去除HTML标签并截取指定长度的中文字符
 *
 * @param string $str 原始字符串
 * @param int $length 要截取的中文字符长度
 * @param string $suffix 截取后添加的后缀，默认为'...'
 * @return string 处理后的字符串
 */
function stripHtmlAndSubstr($str, $length, $suffix = '...') {
    // 去除HTML标签
    $str = strip_tags($str);

    // 去除HTML实体字符
    $str = html_entity_decode($str, ENT_QUOTES, 'UTF-8');

    // 使用正则表达式匹配中文字符
    preg_match_all('/[\x{4e00}-\x{9fa5}]/u', $str, $matches);
    $chineseChars = implode('', $matches[0]);

    // 截取指定长度的中文字符
    $substr = mb_substr($chineseChars, 0, $length, 'UTF-8');

    // 如果原始字符串长度大于截取长度，添加后缀
    if (mb_strlen($chineseChars, 'UTF-8') > $length) {
        $substr .= $suffix;
    }

    return $substr;
}


function dataComName($str) {
    $len = mb_strlen($str, 'UTF-8');

    if ($len > 1 && $len <= 3) {

        return mb_substr($str, 0, 1, 'UTF-8') . '**' . mb_substr($str, -1, 1, 'UTF-8');
    } elseif ($len >= 4 && $len <= 6) {
        return mb_substr($str, 0, 2, 'UTF-8') . '**' . mb_substr($str, -2, 2, 'UTF-8');
    } elseif ($len > 6) {
        $hidden = str_repeat('*', min(6, $len - 2));
        return mb_substr($str, 0, 2, 'UTF-8') . $hidden . mb_substr($str, -4, 4, 'UTF-8');
    }
    return $str; // 处理长度<=1的情况
}


/**
 * @param $goodsDetail
 * @return array
 */
function buildTodayLadder($price, $base){
    $listprice=[];
    $listprice[0]['num'] = '10+';
    $listprice[0]['number'] = 10;
    $listprice[0]['price'] =    rtrim( sprintf("%.3f", $price*$base['price1']),'0.');
    $listprice[1]['num'] = '100+';
    $listprice[1]['number'] = 100;
    $listprice[1]['price'] =  rtrim( sprintf("%.3f",$price*$base['price100']),'0.');
    $listprice[2]['num'] = '1000+';
    $listprice[2]['number'] = 1000;
    $listprice[2]['price'] =  rtrim( sprintf("%.3f",$price*$base['price1000']),'0.');
    $listprice[3]['num'] = '10000+';
    $listprice[3]['number'] = 10000;
    $listprice[3]['price'] =  rtrim( sprintf("%.3f",$price*$base['price10000']),'0.');
    return $listprice;
}

function buildHighestLadder($highest, $base){
    $basePrice = round(floatval($highest) / 2.2, 2);
    $e = $basePrice > 0.5 ? 2 : 3;
    $listprice=[];
    $listprice[0]['num'] = '10+';
    $listprice[0]['number'] = 10;
    $listprice[0]['price'] =  rtrim( sprintf("%.3f", round($basePrice*2.5, $e) ),'0.');
    $listprice[1]['num'] = '100+';
    $listprice[1]['number'] = 100;
    $listprice[1]['price'] =  rtrim( sprintf("%.3f", round($basePrice*2.4, $e) ),'0.');
    $listprice[2]['num'] = '1000+';
    $listprice[2]['number'] = 1000;
    $listprice[2]['price'] =  rtrim( sprintf("%.3f", round($basePrice*2.3, $e) ),'0.');
    $listprice[3]['num'] = '10000+';
    $listprice[3]['number'] = 10000;
    $listprice[3]['price'] =  rtrim( sprintf("%.3f", round(floatval($highest), 3) ),'0.');
    return $listprice;
}

function dataPrice($goodsDetail){
    $base =  getConfByType('base');
    $price   = isset($goodsDetail['price']) ? floatval($goodsDetail['price']) : 0;
    $highest = isset($goodsDetail['highest_price']) ? floatval($goodsDetail['highest_price']) : 0;
    if($highest > 0){
        return buildHighestLadder($highest, $base);
    }
    if($price > 0){
        return buildTodayLadder($price, $base);
    }
    $z=[];
    foreach([10,100,1000,10000] as $i=>$n){
        $z[$i] = ['num'=>$n.'+','number'=>$n,'price'=>'0'];
    }
    return $z;
}
function dataPriceType($num,$price){
    $base =  getConfByType('base');
    if($num <= 10){
        $price = rtrim( sprintf("%.3f", $price*$base['price1'] ),'0.');;
    }else if($num <= 100){
        $price = rtrim( sprintf("%.3f", $price*$base['price100'] ),'0.');;
    }else if($num <= 1000){
        $price = rtrim( sprintf("%.3f", $price*$base['price1000'] ),'0.');;
    }else if($num <= 10000){
        $price = rtrim( sprintf("%.3f", $price*$base['price10000'] ),'0.');;
    }

    return $price;

}


/**
 * 根据数量获取对应的价格
 * @param int $quantity 要查询的数量
 * @param array $priceTiers 价格阶梯数组（动态）
 * @return float 匹配到的价格
 */
function getPriceByQuantity($quantity, $priceTiers) {
    // 1. 预处理：提取每个阶梯的最小数量并排序（降序）
    $processedTiers = array_map(function($tier) {
        return [
            'minQty' => intval(rtrim($tier['num'], '+')), // 去掉"+"并转整数
            'price'  => floatval($tier['price'])          // 确保价格为浮点数
        ];
    }, $priceTiers);

    // 2. 按最小数量降序排序（方便后续从高到低匹配）
    usort($processedTiers, function($a, $b) {
        return $b['minQty'] <=> $a['minQty']; // 太空船运算符简化比较
    });

    // 3. 匹配第一个满足条件的价格阶梯
    foreach ($processedTiers as $tier) {
        if ($quantity >= $tier['minQty']) {
            return $tier['price'];
        }
    }

    // 4. 默认返回最后一个（最低）价格（如果数量小于所有阶梯）
    return end($processedTiers)['price'];
}

/**
 * 梯度里是否有价（>0 才算「填了价」；0/空 视为没填）
 */
function ladderHasPrice($tiers): bool
{
    if (!is_array($tiers)) {
        return false;
    }
    foreach ($tiers as $t) {
        if (floatval($t['price'] ?? 0) > 0) {
            return true;
        }
    }
    return false;
}

/**
 * 空档按「按最高价」算法反推（与前台 GoodsFloor.vue::fillLadder 同一规则）：
 * 以数量最大的有价档为锚，base = round(锚价 / 2.2, 2)，空档 = round(base × 档位乘数, e)，
 * 乘数按数量递增 2.5 / 2.4 / 2.3 / 2.2（假定档位就是 10+/100+/1000+/10000+ 顺序），
 * 精度 e = base > 0.5 ? 2 : 3。已填的档保持原值不动。
 */
function fillLadderFromAnchor($tiers): array
{
    $list = array_values(is_array($tiers) ? $tiers : []);
    if (!$list || !ladderHasPrice($list)) {
        return $list;
    }
    $mult = [2.5, 2.4, 2.3, 2.2];
    $anchorIdx = -1;
    foreach ($list as $i => $t) {
        if (floatval($t['price'] ?? 0) > 0) {
            $anchorIdx = $i;
        }
    }
    $base = round(floatval($list[$anchorIdx]['price']) / 2.2, 2);
    $e = $base > 0.5 ? 2 : 3;
    foreach ($list as $i => $t) {
        if (floatval($t['price'] ?? 0) > 0) {
            continue;
        }
        $m = $mult[$i] ?? $mult[count($mult) - 1];
        $list[$i]['price'] = number_format(round($base * $m, $e), $e, '.', '');
    }
    return $list;
}

/**
 * 兼容入参：sp_goods 的 Model 行 → 数组
 */
function goodsRowArray($goodsInfo): array
{
    if (is_object($goodsInfo)) {
        if (method_exists($goodsInfo, 'toArray')) {
            return $goodsInfo->toArray();
        }
        return (array)$goodsInfo;
    }
    return is_array($goodsInfo) ? $goodsInfo : [];
}

/**
 * 商品自身梯度：补 num/number；空数组或整列没价 → 按 dataPrice() 补出
 * （优先级见 dataPrice：highest_price>0 优先且其值落在最高数量档，否则用 price × 倍率）
 */
function normalizeLadder($goodsInfo): array
{
    $goodsInfo = goodsRowArray($goodsInfo);
    $list = json_decode($goodsInfo['listprice'] ?? '[]', true);
    if (!is_array($list)) {
        $list = [];
    }
    $list = array_values($list);
    foreach ($list as $k => $v) {
        $num = (string)($v['num'] ?? '');
        $list[$k]['num'] = $num;
        $list[$k]['number'] = str_replace('+', '', $num);
    }
    if (!ladderHasPrice($list)) {
        $list = array_values(dataPrice($goodsInfo));
    }
    return $list;
}

/**
 * 某个 pin 位的梯度（sp_goods.pin 里按名称取第一条，同名时取靠前的那条）
 * @return array|null 找到该 pin 返回其 attr（可能是空数组）；没有这个 pin 名返回 null
 */
function pinLadder($goodsInfo, string $pinName): ?array
{
    if ($pinName === '') {
        return null;
    }
    $goodsInfo = goodsRowArray($goodsInfo);
    $pins = json_decode($goodsInfo['pin'] ?? '[]', true);
    if (!is_array($pins)) {
        return null;
    }
    foreach ($pins as $p) {
        if ((string)($p['name'] ?? '') !== $pinName) {
            continue;
        }
        $attr = $p['attr'] ?? [];
        if (!is_array($attr)) {
            return [];
        }
        $attr = array_values($attr);
        foreach ($attr as $k => $v) {
            $num = (string)($v['num'] ?? '');
            $attr[$k]['num'] = $num;
            $attr[$k]['number'] = str_replace('+', '', $num);
        }
        return $attr;
    }
    return null;
}

/**
 * 取某 pin 位的编号（加购时写进 sp_cart.sku）
 */
function pinNoByName($goodsInfo, string $pinName): string
{
    if ($pinName === '') {
        return '';
    }
    $goodsInfo = goodsRowArray($goodsInfo);
    $pins = json_decode($goodsInfo['pin'] ?? '[]', true);
    if (!is_array($pins)) {
        return '';
    }
    foreach ($pins as $p) {
        if ((string)($p['name'] ?? '') === $pinName) {
            return (string)($p['no'] ?? '');
        }
    }
    return '';
}

/**
 * 按数量取梯度价（与前台 GoodsFloor.vue::unitPrice 同一规则）：
 * ①命中档（档位数量 ≤ 购买数量 的最高档）有价 → 用它；
 * ②命中档没填 → 往数量更大的方向找第一个有价的档；
 * ③该方向都没有 → 往数量更小的方向找最近的有价档；
 * ④整条梯度都没价 → 0
 */
function resolveLadderPrice(int $num, $tiers): float
{
    $list = array_values(is_array($tiers) ? $tiers : []);
    if (!$list) {
        return 0;
    }
    $hit = -1;
    foreach ($list as $i => $t) {
        $step = str_replace('+', '', (string)($t['number'] ?? $t['num'] ?? 0));
        if (intval($step) <= $num) {
            $hit = $i;
        }
    }
    $start = $hit >= 0 ? $hit : 0;
    if (floatval($list[$start]['price'] ?? 0) > 0) {
        return floatval($list[$start]['price']);
    }
    $count = count($list);
    for ($i = $start + 1; $i < $count; $i++) {
        if (floatval($list[$i]['price'] ?? 0) > 0) {
            return floatval($list[$i]['price']);
        }
    }
    for ($i = $start - 1; $i >= 0; $i--) {
        if (floatval($list[$i]['price'] ?? 0) > 0) {
            return floatval($list[$i]['price']);
        }
    }
    return 0;
}

/**
 * 统一取价：前台详情 / 加入购物车 / 下单结算同一套规则
 * @param mixed  $goodsInfo sp_goods 行（Model 或数组，需含 price / highest_price / listprice / pin）
 * @param int    $num       购买数量
 * @param string $pinName   选中的 pin 名（空串=未选）
 * @return float
 */
function goodsLadderPrice($goodsInfo, int $num, string $pinName = ''): float
{
    $goodsInfo = goodsRowArray($goodsInfo);
    if ($pinName !== '') {
        $pinTiers = pinLadder($goodsInfo, $pinName);
        if ($pinTiers !== null) {
            // 选中了 pin：只用该 pin 自己的梯度；它一档价都没填 → 面议（0），
            // 不退回商品自身梯度、也不回退商品价
            if (!ladderHasPrice($pinTiers)) {
                return 0;
            }
            return resolveLadderPrice($num, fillLadderFromAnchor($pinTiers));
        }
    }
    $tiers = normalizeLadder($goodsInfo);
    $price = resolveLadderPrice($num, $tiers);
    if ($price <= 0) {
        // 整条梯度都没价（售价与历史最高价都是 0）才回退，口径与前台显示的 detail.price 一致
        $base = getConfByType('base');
        $price = floatval($goodsInfo['price'] ?? 0) * floatval($base['price1'] ?? 1);
    }
    return $price;
}

/**
 * excel_download：按 RFC 规范下发 Excel（xlsx）文件。
 *
 * 为什么不直接用框架的 download()：
 *   它把 Content-Disposition 写成 `attachment; filename="...";filename* = UTF-8''...`
 *   （filename* 的等号前多了一个空格，且 MIME 是 application/octet-stream）。
 *   部分浏览器（Edge / 微信内置浏览器）对这种写法会直接拦掉下载、提示「无法下载 / 没有权限」。
 *   这里用标准写法：ASCII 兜底名 + RFC 5987 的 filename*，MIME 用 xlsx 官方类型。
 *
 * @param string $content 文件二进制内容
 * @param string $name    中文文件名（如 商品信息模板.xlsx）
 * @return \think\Response
 */
function excel_download(string $content, string $name)
{
    // ASCII 兜底名：不认 filename* 的客户端也能存成固定英文名，不会因为中文名失败
    $fallback = trim(preg_replace('/[^\x20-\x7E]/', '', $name));
    // 去掉扩展名后必须还有字母数字，否则「商品信息模板.xlsx」会被剥成 ".xlsx" 这种隐藏文件名
    $base = pathinfo($fallback, PATHINFO_FILENAME);
    if ($base === '' || !preg_match('/[A-Za-z0-9]/', $base)) {
        $fallback = 'export.xlsx';
    }

    return response($content)->header([
        'Content-Type'              => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition'       => 'attachment; filename="' . $fallback . '"; filename*=UTF-8\'\'' . rawurlencode($name),
        'Content-Length'            => (string) strlen($content),
        'Cache-Control'             => 'no-store, no-cache, must-revalidate',
        'Content-Transfer-Encoding' => 'binary',
    ]);
}

/**
 * @param $file_path
 */
function download1($file_path)
{

    // 获取要下载的文件路径


    // 检查文件是否存在
    if (!file_exists($file_path)) {
        // 文件不存在，抛出异常
        // abort(404, 'File not found.');
    }

    // 设置响应头，告诉浏览器下载文件
    header('Content-Type: application/octet-stream');
    header('Content-Disposition: attachment; filename="'.basename($file_path).'"');
    header('Content-Length: '.filesize($file_path));

    // 读取文件内容并发送到客户端
    readfile($file_path);


}

/**
 * 当前请求者是否 staff（管理员 group_id=1 / 运维 group_id=2）。
 * JWT 里只有 id，需回查 user 表；按请求静态缓存，CLI 恒 false。
 */
function goods_viewer_is_staff(): bool
{
    static $staff = null;
    if ($staff !== null) {
        return $staff;
    }
    $staff = false;
    try {
        if (PHP_SAPI === 'cli') {
            return $staff;
        }
        $token = getHeaderToken();
        $u = $token ? getJWT($token) : null;
        $uid = (int) ($u['id'] ?? 0);
        if ($uid > 0) {
            $g = (int) \think\facade\Db::name('user')->where('id', $uid)->value('group_id');
            $staff = in_array($g, [1, 2], true);
        }
    } catch (\Throwable $e) {
        $staff = false;
    }
    return $staff;
}

/**
 * verify_goods_admin：校验「商品信息修改」权限，不通过直接输出 401/403 JSON 并退出。
 * 放行条件：前台 JWT 是管理员/运维（sp_user.group_id 1/2），或带后台登录态（role_id=1，或有 goods/edit 权限节点）。
 * 供 app/api 与 app/index 两处 ajaxsubmit / ajaxsubmitcont 共用，逻辑与原 api 控制器私有 verifyAdmin 一致（2026-11-14 收口）。
 */
function verify_goods_admin(): void
{
    if (goods_viewer_is_staff()) {
        return;  // 前台登录的管理员/运维直接放行（内部查 sp_user.group_id，带 try/catch 兜底）
    }
    $token = cookie('admin_token');          // 后台登录态优先取 cookie（/backend 页面场景）
    if (empty($token)) {
        $token = getHeaderToken();           // cookie 没有再取 Authorization 头（接口直连场景）
    }
    $admin = $token ? getJWT($token) : null;
    if (empty($admin)) {
        exit(json_encode(dataReturn(401, '请先登录')));   // 无任何有效身份：401
    }
    if (intval($admin['role_id'] ?? 0) !== 1) {
        $authMap = cache('admin_' . $admin['id'] . '_auth_node');   // 非超管：查该后台账号的权限节点缓存
        if (!isset($authMap['goods/edit'])) {
            exit(json_encode(dataReturn(403, '您无权限')));          // 没有 goods/edit 节点：403
        }
    }
}

/** 水印缓存地址 → 源图地址（仅处理 /storage/watermark_image_cache/ 前缀） */
function goods_unwatermark_url(string $url): string
{
    $url = trim($url);
    $prefix = '/storage/watermark_image_cache/';
    if (strpos($url, $prefix) !== 0) {
        return $url;
    }
    $rel = substr($url, strlen($prefix));
    $rel = preg_replace('/_watermark(\.[^.]+)$/i', '$1', $rel);
    return '/storage/' . $rel;
}

/** 列表/卡片单图（原尺寸）：staff 取源图，其余走水印缓存。海报等需要大图的链路用它 */
function goods_viewer_image_raw(string $url): string
{
    // staff 直接看源图；普通用户按后台「水印设置」开关决定走水印缓存还是原图
    return goods_viewer_is_staff()
        ? goods_unwatermark_url($url)
        : \app\service\WatermarkService::mapUrlFor($url, 'image');
}

/** 列表/卡片单图：在上面的基础上转成 400px 缩略图（列表卡片图区仅约 190px 高） */
function goods_viewer_image(string $url): string
{
    return \app\service\ThumbService::url(goods_viewer_image_raw($url));
}

/** 列表/卡片多图（数组 / JSON 数组字符串 / 单值）：staff 取源图，其余按水印开关走缓存或原图 */
function goods_viewer_images($value)
{
    if (!goods_viewer_is_staff()) {
        return \app\service\WatermarkService::mapValueFor($value, 'image');
    }
    if (is_array($value)) {
        $out = [];
        foreach ($value as $k => $v) {
            $out[$k] = is_string($v) ? goods_unwatermark_url($v) : $v;
        }
        return $out;
    }
    if (is_string($value) && $value !== '' && $value[0] === '[') {
        $arr = json_decode($value, true);
        if (is_array($arr)) {
            return json_encode(goods_viewer_images($arr), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        }
    }
    return is_string($value) ? goods_unwatermark_url($value) : $value;
}

/**
 * goods_logoimg()：把商品记录里的 logoimg 归一成对外展示地址；空则回退 slider_image 首图。
 * 为什么需要：sp_goods.logoimg 存的是水印缓存地址（backfill 回写过），
 * 有些接口直接裸返回该字段——后台关掉「图片水印」后仍会把 watermark_image_cache 地址发给前端。
 * staff 取原图；其余按水印开关映射，且映射结果统一转成列表缩略图（与 goods_display_img 同口径）。
 * $sliderImage 可直接传原始 JSON 字符串或解码后的数组。
 */
function goods_logoimg($logoimg, $sliderImage = '')
{
    // 先定一张源：优先 logoimg
    $src = (string) $logoimg;
    // logoimg 为空才回退轮播首图
    if ($src === '') {
        // 数组直接用，字符串按 JSON 解析
        $arr = is_array($sliderImage) ? $sliderImage : @json_decode((string) $sliderImage, true);
        // 取第一张，没有就返回空串
        $src = (is_array($arr) && !empty($arr[0])) ? (string) $arr[0] : '';
    }
    // 连源都没有 → 空串（前端显示占位图）
    if ($src === '') {
        return '';
    }
    // 按角色/开关得到原尺寸地址，再统一转缩略图
    return \app\service\ThumbService::url(goods_viewer_image_raw($src));
}

/**
 * 普通用户侧商品展示图：优先 logoimg，为空回退轮播首图。
 * 普通用户映射到实时水印缓存地址；staff（管理员/运维）取同一张图的源地址。
 * 默认转成列表缩略图地址（/storage/thumb/400/*.webp）——列表卡片只需要 400px，
 * 原图 935×650 直接出会把整页图片体积放大 4–5 倍（见 ThumbService）。
 * $thumb=false 时返回原尺寸地址：海报生成等需要清晰大图的链路必须传 false。
 */
function goods_display_img($logoimg, $sliderImage, $thumb = true){
    if (!empty($logoimg)) {
        $url = goods_viewer_image_raw((string)$logoimg);
        return $thumb ? \app\service\ThumbService::url($url) : $url;
    }
    $arr = @json_decode((string)$sliderImage, true);
    if (is_array($arr) && !empty($arr[0])) {
        $url = goods_viewer_image_raw((string)$arr[0]);
        return $thumb ? \app\service\ThumbService::url($url) : $url;
    }
    return '';
}

/**
 * 商品资源文件名/目录名安全化：非法字符替换为 -
 * 与 database/etl/product_source1_normalize 迁移脚本保持同一规则。
 */
function goods_safe_name(string $s): string
{
    $s = trim($s);
    $s = preg_replace('/[\/\\\\:*?"<>|\x00-\x1F]/u', '-', $s);
    $s = preg_replace('/-+/u', '-', $s);
    $s = trim($s, " .-\t\n\r");
    return $s === '' ? 'unknown' : $s;
}

/**
 * Product_Source=1 商品的归档文件名：<前缀>_img1.<ext> 等。
 * @param string $field 字段名（slider_image/ppdf/img2d/img3d/img3dlist/sgsimg/comimg/imglist）
 * @param int    $index 多值字段的序号（从 0 开始）
 * @param string $prefix 文件名前缀（= 归档子目录名 = 安全化 SKU）
 */
function goods_archive_name(string $field, int $index, string $prefix, string $ext): string
{
    $suffix = $ext === '' ? '' : '.' . $ext;
    switch ($field) {
        case 'slider_image': return $prefix . '_img' . ($index + 1) . $suffix;
        case 'ppdf':
        case 'epdf':         return $prefix . '_pdf' . $suffix;
        case 'img2d':        return $prefix . '_2D图' . $suffix;
        case 'img3d':        return $prefix . '_3D图' . $suffix;
        case 'img3dlist':    return $prefix . '_3D图集' . ($index + 1) . $suffix;
        case 'sgsimg':       return $prefix . '_SGS图' . $suffix;
        case 'comimg':       return $prefix . '_承诺书' . $suffix;
        case 'imglist':      return $prefix . '_备注图' . ($index + 1) . $suffix;
    }
    return $prefix . '_' . $field . $suffix;
}

/** 字段值 → /storage 下的相对路径（去掉域名/查询串）；不是 /storage 路径返回 '' */
function goods_storage_rel(string $url): string
{
    $p = trim($url);
    if (preg_match('#^(?:https?:)?//#i', $p)) {
        $p = (string) parse_url($p, PHP_URL_PATH);
    }
    $p = preg_replace('/[?#].*$/', '', $p);
    if (strpos($p, '/storage/') === 0) {
        return substr($p, strlen('/storage/'));
    }
    if (strpos($p, 'storage/') === 0) {
        return substr($p, strlen('storage/'));
    }
    return '';
}

/**
 * 按新命名把一条资源复制到 public/storage/product/<sub>/，返回新地址。
 * 已是目标文件则直接返回；复制失败返回原值（不丢数据）。
 */
function goods_archive_one(string $field, int $index, $url, string $sub, bool $rename)
{
    if (!is_string($url) || trim($url) === '') {
        return $url;
    }
    $rel = goods_storage_rel($url);
    if ($rel === '' || strpos($rel, '..') !== false) {
        return $url;
    }
    $base = basename($rel);
    $ext  = pathinfo($base, PATHINFO_EXTENSION);
    $target = $rename ? goods_archive_name($field, $index, $sub, $ext) : $base;
    $target = preg_replace('/[\/\\\\:*?"<>|\x00-\x1F]/u', '-', $target);
    if ($target === '') {
        return $url;
    }

    $storageRoot = rtrim(app()->getRootPath(), '/\\') . DIRECTORY_SEPARATOR . 'public'
        . DIRECTORY_SEPARATOR . 'storage';
    $src = $storageRoot . DIRECTORY_SEPARATOR
        . str_replace('/', DIRECTORY_SEPARATOR, rawurldecode($rel));
    if (!is_file($src)) {
        return $url;
    }

    $dir = $storageRoot . DIRECTORY_SEPARATOR . 'product' . DIRECTORY_SEPARATOR . $sub;
    $dst = $dir . DIRECTORY_SEPARATOR . $target;
    if (!is_dir($dir) && !@mkdir($dir, 0755, true) && !is_dir($dir)) {
        return $url;
    }

    if (!(is_file($dst) && filesize($dst) === filesize($src))) {
        $tmp = $dst . '.tmp' . getmypid();
        if (!@copy($src, $tmp)) {
            @unlink($tmp);
            return $url;
        }
        if (!@rename($tmp, $dst)) {
            @unlink($tmp);
            return $url;
        }
    }

    return '/storage/product/' . $sub . '/' . $target;
}

/**
 * 字段值（JSON 数组字符串 / 数组 / 单值）批量归档；$rename=false 时只搬不改名。
 */
function goods_archive_value(string $field, $value, string $sub, bool $rename = true)
{
    if (is_array($value)) {
        $out = [];
        foreach (array_values($value) as $i => $v) {
            $out[] = goods_archive_one($field, $i, $v, $sub, $rename);
        }
        return $out;
    }
    if (is_string($value) && $value !== '' && $value[0] === '[') {
        $arr = json_decode($value, true);
        if (is_array($arr)) {
            return json_encode(goods_archive_value($field, $arr, $sub, $rename), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        }
    }
    return goods_archive_one($field, 0, $value, $sub, $rename);
}


/**
 * 格式化产品
 */
function forDate($goodslist){
    foreach ($goodslist as $k => $v) {
        if(isset($v['slider_image'])){

            $goodslist[$k]['slider_image'] = goods_display_img($v['logoimg'] ?? '', $v['slider_image']);
        }else{

        }
        $listprice = json_decode($v['listprice'], true);

        $listp = [];

        if (isset($listprice)) {
            foreach ($listprice as $ks => $vs) {

                if ($vs['price'] > 0) {
                    $listp[$ks] = $vs;
                }

            }

        }

        $goodslist[$k]['listprice'] = $listp;


    }
    return $goodslist;
}
/**
 * @param $array
 * @return array
 */
function flattenArray($array) {
    $result = [];
    array_walk_recursive($array, function($value) use (&$result) {
        $result[] = $value;
    });
    return $result;
}
/**
 * @param $string
 * @param $char
 * @return false|mixed|string
 */
function removeAfterChar($string, $char) {
    $pos = strrpos($string, $char); // 获取特定字符最后出现的位置
    if ($pos !== false) {
        return substr($string, 0, $pos ); // 返回特定字符及其前面的所有字符
    }
    return $string; // 如果字符不存在，返回原字符串
}
/**
 * @param $categories
 * @param $parentId
 * @param $id
 * @param $pid
 * @return array
 */
function buildCategoryTree($categories, $parentId,$id='id',$pid='pid')
{
    $branch = [];

    foreach ($categories as $category) {
        if ($category[$pid] == $parentId) {
            $children =  buildCategoryTree($categories, $category[$id],$id,$pid);
            if ($children) {
                $category['children'] = $children;
            }
            $branch[] = $category;
        }
    }

    return $branch;
}
/**
 * @param $array
 * @return string
 */
function arrayReturnString($array )
{

    $str = is_array($array)?implode(',', $array):$array;


    return $str;

}

/**
 * @param $date
 * @param $type
 * @return false|string
 */
function dateReturn($date, $type = 'time')
{
    if ($type == 'date') {
        $stime = "Y-m-d";
    }
    if ($type == 'time') {
        $stime = "Y-m-d H:i:s";
    }
    $timestamp = strtotime(substr($date, 0, 19)); // 截取日期时间字符串的前19个字符进行转换
    $chinaTime = date($stime, $timestamp + 8 * 3600); // 加上8小时的时差，得到中国正常时间
    return $chinaTime;

}



function shudi($val){
    // 原实现是 switch + `case $val == N:` 且没有 break，会一路穿透到 default，恒返回「中国大陆」
    return brandOriginNames()[(int) $val] ?? '';
}

/**
 * 获取中文首字母
 * @param $str
 * @return string|null
 */
function getFirstCharter($str)
{
    if (empty($str)) {
        return '';
    }
    $fChar = mb_substr($str, 0, 1, 'utf-8');
    if (ord($fChar) >= ord('A') && ord($fChar) <= ord('z')) return strtoupper($fChar);
    $s1 = iconv('UTF-8', 'gb2312', $fChar);
    $s2 = iconv('gb2312', 'UTF-8', $s1);
    if ($s2 == $fChar) {
        $s = $s1;
    } else {
        $s = $fChar;
    }
    $asc = ord($s[0]) * 256 + ord($s[1]) - 65536;
    if ($asc >= -20319 && $asc <= -20284) return 'A';
    if ($asc >= -20283 && $asc <= -19776) return 'B';
    if ($asc >= -19775 && $asc <= -19219) return 'C';
    if ($asc >= -19218 && $asc <= -18711) return 'D';
    if ($asc >= -18710 && $asc <= -18527) return 'E';
    if ($asc >= -18526 && $asc <= -18240) return 'F';
    if ($asc >= -18239 && $asc <= -17923) return 'G';
    if ($asc >= -17922 && $asc <= -17418) return 'H';
    if ($asc >= -17417 && $asc <= -16475) return 'J';
    if ($asc >= -16474 && $asc <= -16213) return 'K';
    if ($asc >= -16212 && $asc <= -15641) return 'L';
    if ($asc >= -15640 && $asc <= -15166) return 'M';
    if ($asc >= -15165 && $asc <= -14923) return 'N';
    if ($asc >= -14922 && $asc <= -14915) return 'O';
    if ($asc >= -14914 && $asc <= -14631) return 'P';
    if ($asc >= -14630 && $asc <= -14150) return 'Q';
    if ($asc >= -14149 && $asc <= -14091) return 'R';
    if ($asc >= -14090 && $asc <= -13319) return 'S';
    if ($asc >= -13318 && $asc <= -12839) return 'T';
    if ($asc >= -12838 && $asc <= -12557) return 'W';
    if ($asc >= -12556 && $asc <= -11848) return 'X';
    if ($asc >= -11847 && $asc <= -11056) return 'Y';
    if ($asc >= -11055 && $asc <= -10247) return 'Z';
    return null;
}

/**
 * 获取英文首字母
 * @param $string
 * @return string
 */
function getEnFirstChars($string)
{
    $firstChar = mb_substr($string, 0, 1, 'utf-8');
    if(ord($firstChar) >=0 &&  ord($firstChar) <= 9 ){
        return strtoupper($firstChar);
    }elseif (ord($firstChar) >= ord('A') && ord($firstChar) <= ord('Z')) {
        return strtoupper($firstChar);
    } elseif (ord($firstChar) >= ord('a') && ord($firstChar) <= ord('z')) {
        return strtolower($firstChar);
    } else {
        return $firstChar;
    }
}


// HOT_BRAND_REGIONS：剥省名/市名用的行政区划前缀白名单——省/自治区/直辖市/主要城市，全称与不带后缀的短名都列，命中即剥
// 已按字节长度倒序排好，保证长名先匹配（「深圳市」优先于「深圳」，否则会剩个「市」字）；不用「xx省/xx市」后缀通配，
// 因为公司名里带 盟/市 字会被误剥（灿科盟→被剥空、都市丽人→被剥成丽人），已踩坑
if (!defined('HOT_BRAND_REGIONS')) {
    define('HOT_BRAND_REGIONS', ['新疆维吾尔自治区', '广西壮族自治区', '宁夏回族自治区', '香港特别行政区', '澳门特别行政区', '内蒙古自治区', '呼和浩特市', '乌鲁木齐市', '西藏自治区', '黑龙江省', '石家庄市', '呼和浩特', '哈尔滨市', '乌鲁木齐', '张家港市', '连云港市', '马鞍山市', '河北省', '山西省', '辽宁省', '吉林省', '黑龙江', '江苏省', '浙江省', '安徽省', '福建省', '江西省', '山东省', '河南省', '湖北省', '湖南省', '广东省', '海南省', '四川省', '贵州省', '云南省', '陕西省', '甘肃省', '青海省', '台湾省', '北京市', '上海市', '天津市', '重庆市', '石家庄', '太原市', '沈阳市', '长春市', '哈尔滨', '南京市', '杭州市', '合肥市', '福州市', '南昌市', '济南市', '郑州市', '武汉市', '长沙市', '广州市', '南宁市', '海口市', '成都市', '贵阳市', '昆明市', '拉萨市', '西安市', '兰州市', '西宁市', '银川市', '深圳市', '东莞市', '佛山市', '珠海市', '中山市', '惠州市', '汕头市', '江门市', '湛江市', '茂名市', '肇庆市', '潮州市', '揭阳市', '苏州市', '无锡市', '常州市', '南通市', '昆山市', '张家港', '徐州市', '扬州市', '泰州市', '镇江市', '淮安市', '盐城市', '连云港', '宁波市', '温州市', '绍兴市', '嘉兴市', '金华市', '义乌市', '余姚市', '慈溪市', '台州市', '诸暨市', '厦门市', '泉州市', '漳州市', '莆田市', '宁德市', '赣州市', '芜湖市', '马鞍山', '青岛市', '烟台市', '威海市', '潍坊市', '淄博市', '临沂市', '济宁市', '日照市', '大连市', '鞍山市', '丹东市', '营口市', '大庆市', '唐山市', '保定市', '廊坊市', '沧州市', '邯郸市', '大同市', '包头市', '洛阳市', '株洲市', '湘潭市', '岳阳市', '常德市', '桂林市', '柳州市', '遵义市', '绵阳市', '德阳市', '宜宾市', '宝鸡市', '咸阳市', '内蒙古', '河北', '山西', '辽宁', '吉林', '江苏', '浙江', '安徽', '福建', '江西', '山东', '河南', '湖北', '湖南', '广东', '海南', '四川', '贵州', '云南', '陕西', '甘肃', '青海', '台湾', '北京', '上海', '天津', '重庆', '太原', '沈阳', '长春', '南京', '杭州', '合肥', '福州', '南昌', '济南', '郑州', '武汉', '长沙', '广州', '南宁', '海口', '成都', '贵阳', '昆明', '拉萨', '西安', '兰州', '西宁', '银川', '深圳', '东莞', '佛山', '珠海', '中山', '惠州', '汕头', '江门', '湛江', '茂名', '肇庆', '潮州', '揭阳', '苏州', '无锡', '常州', '南通', '昆山', '徐州', '扬州', '泰州', '镇江', '淮安', '盐城', '宁波', '温州', '绍兴', '嘉兴', '金华', '义乌', '余姚', '慈溪', '台州', '诸暨', '厦门', '泉州', '漳州', '莆田', '宁德', '赣州', '芜湖', '青岛', '烟台', '威海', '潍坊', '淄博', '临沂', '济宁', '日照', '大连', '鞍山', '丹东', '营口', '大庆', '唐山', '保定', '廊坊', '沧州', '邯郸', '大同', '包头', '洛阳', '株洲', '湘潭', '岳阳', '常德', '桂林', '柳州', '遵义', '绵阳', '德阳', '宜宾', '宝鸡', '咸阳', '广西', '西藏', '宁夏', '新疆', '香港', '澳门']);
}

// HOT_BRAND_L2_PINYIN：GB2312 二级字库逐字拼音首字母表——二级区（行 0xD8-0xF7，共 3008 格）按部首排序、无法用区间法，
// 这张表按「（行-0xD8）*94+（列-0xA1）」索引，每格一个字母；'?' 是表内无拼音的占位格，命中视为推不出来归 #
// 生成方式：pinyin-pro 逐字取最常用读音首字母（2026-11-28），与 scripts/backfill_hot_brand_code.php 内的同一张表保持一致
if (!defined('HOT_BRAND_L2_PINYIN')) {
    define('HOT_BRAND_L2_PINYIN', 'CQWGNSPGCGN?GYPBTYYZDXYKYGTZJNNJQMBSGZSCYJSYYFPGKBZGYDYWJKGKLJYWKPJQHYJWRDZLSYMRYPYWWCCKZNKYYGTTNJJ?YKKZYTCJNMCYLQLYPYSFQRPZSLWBTGKJFYXJWZLTBNCXJJJJTXDTTSQZYCDXXHGCKBPHFFSSTYBGMXLPBYLLBHLXSMZMYJHS?JNGHDZQYKLGJHSGQZHXQGK?ZZWYSCSCJXY?YX?DZPMDSSMZJZQJYZCJJFWQJBYZBXGZNZCPWHWXHQKMWFBPBYDTJZZKXHYLYGCFPTYJYYZPSZLFCHMQSHGMXXSXJYKDCSBBQB?FSJYHXWGZKPYLQBGLDLCDTNM?YDDKSSNGYCSGXLYZ?YPNPTSDKDYLHGYMYLCXPY?JNDQJWXQXFYYFJL?JPZRXCCQWQQSBZKYMGPLBMJRQCFLNYMYQMTQYRBZJTHZTQFRXQHXMQJCJLYQGJMSHZKBSWY?MYLTXPSYDSWLYCJQXSJNQBSCTYHBFTDCYZDJWYGHQFSXWCKQKX?BPTLPXJZSRM?BWHJLBJSLYYSMDXLCLQKXLHXJRZJMFQHXHWYWSBHTRXXGLHQHFNMGYKLDYXZPWLGGSMTCFP?JJZYLJTY?NJGBJPLQGDZYQY?XBKYS?CJSZNSLYZHZXLZCGHPXZHZNYTDSBCJKDLZ?YFFYDL?BBGQYZKXGLDNDNYSKJSHDLYXBCGYXYPKDJMMZNGMMCLGWZSZXZJFZNMLZZTHCSYDBDLLSCDDNLKJYKJSYCJLKWHQ?SDKNHCSG??HD??SHTCPLCPQYBSDMPJLPZJ?QLCDHJJYSPRCHNWJNLHLYYQYHWZPTCZGWWMZFFJQQQQYX?CLBHKDJXDGMMYDQXZLLSYGXGKJRYWZWYCLZMSSJZLDBYDCPCXYHLXCHYZJQSQQ?GMNYXPFRKSSBJLYXYSYGLNSCMHCWWMNZJJLXXHCHSYZSTTXRYCYXBYHCSMXJSZNPWGPXXT?YBG?JCXLYXDCCWZ?CWKCCSBNHCPDYZNFCYYTYCKXKYBSQKKYTQQXFCWCHCYK?LZQBSQYJQCCLMTHSYWHMKTLKJLYCXWH?QQHTQKPPQSQSCFYMMDMGBWHWLGSLLYSDLMLXPTHMJHWLJZYHZJXHTXJLHXRSWLWZJCBXMHZQXSDZPMGFCSGLSXYMQSHXPJXWMYZKSMYPLRTHBXFTPMHYXLCHLHLZYLXGSSSSTCLSLDCLRPBHZHXYYFHBMGDMYCNQQWLQHJJCYWJZY?JJDHPBLQXTQKWHLCHQX?GTLXLJXMSLJHTZKZJ?CXJCJNMFBYCSFYWYBJZGNYSDZSQYRSLJPCLPWXSDW?JBJCBCN?YTWGMP?PCLYQPCLZXSBNMSGGFNZJJBZSFZYNDXHPLQKZCZW?LSPCCJXSYZHWKYPSGXFZFCDKHJGXTLQFSGDSLQWZKXTMHSBGZMJZRGLYJBPMLMSXLZJQQHZYJCZYDJWBMJKLDDPMJ?GXYHYLXHLQYQHKYCWCJMYYXN?TJHYCCXZPCQLBZWWYTWSQCMLPMYRJCCCXFPZNZZLJPLXXYZTZLGDLTCKLYRZZGQTGJHHGJLJ?XFGFJZSLCFDQZLCLGJDJCSNZLLJPJQDCCLCJXMYZFTSXGCGSBRZXJQQCCZHGYQTJQQLZXJYLYLBCY?MCSTYLPDJBYR?GKLZYZHLYSZQLZNWCZCLLWJQJJJKDGJZ?LBBZPPGLGHTGZXYJHZMYCNQSYCYHBHGXK?MTXYXNBSKYZZGJZLQJDFCJXDYGJQJJPMGWGJJJPKQSBGBMMCJSSCLPQPDXCDYYKYPCJDDYYGYWRHJRTGZNYQLDKLJSZZGZQZJGDYKSGPZMTLCPWNJYFYZDJCNMW?SCYGLBTZCGMSSLLYXQSXXBSJSBBSGGHFJLWPMZJNLYYWDQSHZXTYYWHMCYHYWDBXBTLMSYYYFSXJCHTXXLHJHFSSXZQHFZMZCZTQCXZXRTTDJHNNYZQQMTQDMMGYYTXMJGDHCDYZBFF?LLZTDLTFXMXQZDNGWQDBDCZJDXBZGSQQDDJCMBKZFFXMKDMDSYYSZCMLJDSYNSPRSKMKMPCKLGTBQTFZSWTFGGLYPLLJZHGJJGYPZLTCSMCNBTJBQFKTHBYZGKPBBYMTDSSXTBNPDKL?YCJNYDDYKZTDHQHSYZSCT?RLLTKZLG?CLLKJLQJ?QNBDKKGHPJTZQKS?CSH?LQFMMGJNLYJBBTMLYZXDTJPLDLPCQDHZYCBZSCZBZMSLJFLKRZJSNFRGJHXPDHYJYBZGDLQCS?ZGXLBLHYXTWM?BCH?CMWYJYZLLJJYHLGNDJLSLYGKDZPZXJYYZLWCXSZFGWYYDLYHCLJSCMBJHBLYZLYCBLYDPDQYSXQZBYTDKYXJYYCNRJMPDJGKLCLJBCTBJDDBBLBLCZQRPPXJCJLZCSHLT?LJNMDDDLNGK?QHQHJHYKH?ZNMSHRPHQQJCHGMFPRXHJGDYCHGKLYRZQLCYQJNZSQTKQJYMSZSWLCFQQQXYFGGYPTQWLMCRNFKKFSYYLYBMQ?MMMYXCTPSHCPTXXZZSMPHPSHMCLMLDQFYQXSZYJDJJZZHQPDSZGLSTJBCKBXYQZYSGPSXJZQZRQTBDKYXZKHHGFLBCSMDLDGDZDBLZYYCXNNCSYBZBFGLZZXSWMSCCMQNJQSBDQSJTXXMBLTXZCLZSHZCXRQJGJYLXZFJPHYMZQQYDFQJJLZZNZJCDGZYGCTXMZYSCTLKPHTXHTLBJXJLXSCDQXCBBTJFQZFSLTJBTKQBXXJJLJCHCZDBZJDCZJDCPRNPQCJPFCZLCLZXZDMXMPHJSGZGSZZQLYLWTJPFSY?XMCJBTZYYCWMYTZSJJLQCQLWZM?LBXYFBPNLSFHTGJW?JJXXGLLJSTGSHJQLZFKCGNNDSZFD?QFHBS?QTGYLBXMMYJSZLDYDQMJJRGBJTKHDHGKBLQKBDMBYLXWCXYTTYBKMRTJZXQJBHLMHMJJZMQ?SLDCYXYQDLQC?FYWYXQHZ');
}

// HOT_BRAND_GBK3_PINYIN：GBK/3 扩展区（行 0x81-0xA0，列 0x40-0xFE 折叠 0x7F）逐字拼音首字母表——GB2312 之外的汉字靠它兜底
// 索引 =（行-0x81）*190 +（列-0x40，0x7F 空洞折叠掉）；'?' 是无拼音的占位格，命中视为推不出来归 #
// 生成方式：pinyin-pro 逐字取最常用读音首字母（2026-11-28），与 scripts/backfill_hot_brand_code.php 内的同一张表保持一致
if (!defined('HOT_BRAND_GBK3_PINYIN')) {
    define('HOT_BRAND_GBK3_PINYIN', 'KSXHMCSDQLYBJJJGCZBJFYYWJYYHCHYGJX?DSNJJSMH?XYFSNQSYZZZGQLLYJGSYSSGYQYDYXJYYDLDWJJWBBFJBXTHGBCCCRFCQWYFCWDZPYDDWYXJ?JPDFTCYCQXXCXNNXXZQBPYSYZHMZBQBZCYZBXQYBHGXGFMBHHGQCXSTGLYGYMX?L?LCCXZRJSDTNJJCZZCLJSTSTBNXTYXXGKWYFLHJQSPXFXXDCZLSHXJBCFYBYXHCZBJYCLWLCZGTSMTCXPQGLSJFZZLSLHDZBWJNCJYSNYCQRZCWYBTYFTW?CSKDCBXHYZC?YXZCFBZMJYXXCDCZTBZJWSZSXYRNYGMDTHJXSQQCCSBXRYTSYFBJZGCLYZZPSCYZQSCJHZQYDXLBPJLLMQXTYDZSQJTZPLCGQDCWJBHCTDJFXY?LBGXXMYJJQFZ?SYJNCYDKJCJSZCB?TCCLNJQMWNQNCLLKBYBZZSYHQCLTWLCCRSHLLZNTYLNZXDDTC??QYS????SD??HWNLYHT?JYMRYMCJGJMZGXYKYMSMZKLFXMTGYPFMQJSMTGJQDGY?LCMZCSDJLXDFFJCZFMZFFKGPKHRCJQCJDWJLFQDMLZBJJSCGCKD?JCJLLZYCKCCCLFCQCZGBDQDJJYHDDWGSJDKCCCTLLPSKGHZZLJLGJGJJTJJJZCZMLZYJKXZYZMLJKYWXMKJLKJGMCLYKJQLBCKMDXWYXWSLLPSJJJQXYQFJTJDMXXLLCRQYJB?XGGYPJTG?GDJGNJYJKHQFQZKHYGHDKLLSDJJXKYQXNZSXWWXDJSKXXJ?QSCXQWJ?XSWZHYDZPYQYZMTSTZFCYLDJ?GYLCLLYYYGLQQ?LDZCCC?DSGBRLZJSJWRCGQC?HMMXZCY?HYCQJB?HWNXDHGJLGWMWJHCSTH?SJPW?RDSZTXYQPZHYHDQXTPBFYHHDWZBTXHQ??XZSXKHT?XWLTXYDNX?HYLPMZHXLBLBMLSFHCYGGBHYJTYWLQCZYDQDQ?GD?LLSZWYQ?Q?JNYTLX?GZDHCQTWWDGQQDYZBCHYQZLXYGZGLYDQTJT?DYZZCWXZYMHYHHJZWSXHDYLYSCQYDPCYWY?XJZHTYHQSYGXMCHRWJPWXZLW?SZSGNQB?LZZMTJCJKTS?XLJHHG?XZCPDMHGTYSJXHMRLXJKXHFQCTDX?ZFCHZCCDJTXQHLXHYXNSYYDZZNYXJY?YKYPDXDDXPYZNDLTHHYDXZJJCXMTLHBYNYHMHZLLXNMYLLLPDCPPXMXDKYCYDLTXCHHZNXZLCCLYLZSXZJZZLN?LHYNTKYJPYCH?GWTGQRGTGYHHLGCWYQKPYYYTTTTLHYLLYTTPLKYTQQZDQXSNMJZXYQMRTFBJDJJDJPTQZWTJYFLQGXFLZFHZ?DPMJHLCCYHDZFGYDGCYXSBHDKDH?XXBPBYYHXCCBDQYJXDLJQZLHBJYDYQSQWJLZKTDTCCBKDYZZQJNKKNJGY?GLFYK?SNTCHBLGZBYMJR?GZYH?YBJMCTYFZJJHGCJPLJHDWXJJKYYKSSMWCTQZLPBZDTWZXZ?GYXWXLHLCPBCLL?QMMZSLBQDZKDCZXGQJDCYTZQWZQSSFPKTFQDZDSDDTDWFHTDYZJ?QQKYPDJYXTLJHDRQXLX?YDRJLKLYTWHLLRLLCXYLBWSZYMZZHKHXKSMCSYGJPZBSQLCXXNXWMDQ?GQMMCCGGTTYBHYJB?DPJXDQHKZBHFDXB?WHW?JLDYJSFHBLDDQJNCXFJHDFJHWZPKZYFCYZYNXFFWDBZZNYTXZ?MBS?HXFZMBFLZRSYMZJRDJGXHJGJJNZZXHGJKYMLP?YYXSGQSHXSCXMFWKCCTXNYPNZHZPTMWYWXYYSLJZQXZDL??LMCPJCLXSQHFWWTFFTNQJJQDXHWLYZCFLNHYYJLDXHHDYNRJTYWDRMDRQHWQCMFJDYZHM?YXJWZQTXDLMRSPWWCHJBXTGCYYRRLMP?MKQZYJRMYSNTPLNBPYYXMYKYNGJZZHLZHH?NMPGWQTZMXXMLLHGDZXYHXKRYCJMFFXYHJFSSQLQXNDYC?NNMTCJCYPRRNYTYQYMBSXNDLYLYLJNLQYSXHMLLYZLJMXSTYZSMCQYNZLXBNNYLRQTRYYJZZHSYTSCQGXZBSHMKCJYQHZJNBHQSNJNZYBKNLQHSNSWXKHJYYBQCBFLDPZFKJZXSDDJ??SSMLXXHWLMWWWYDKZGGTGGXBJTDSZXNXWMLBTFXLCXJJLJSXNWXL?HHHRWHSCRYBY?WJ?FWQQJZZYJGXPLTQFTP?KQPTLDPZXTXBHBL?FDL??GQYMS?WHMLFTWYQLYJ?XBQFNLYXRDSCTGGXYWLKXQCTLHJLMKKZGYGLLLDZYDHZWPJZJDYZZHYYFQYTYZS?ZKLYMHJHTWYZLKYYWZCSKQQTCXWCDRJ?LWKBDQYNCSRSZJLKCDCDTLZZ?CQQWZDDXYPLXCBQJYLZLLQTZJJYJYJZYXNYYYNXJXKGD?ZWRDLJYYYRJLXLLYXJCYKYNQCCLDDNYYYKYKHJCLJGGQZZYJXJ?FZDNFPZHDDMFMYYPQJRSSQZSQDGPZJWDSQZHZZWYBPDGPTMJTHZSBGZMBJCZHBBZMQCFMBCMCJXLJBGJTZGMQDYBJZYCTYZTZXTGKMYBBCLJSSQYMSCXFJ?GLSSZBQJJLYDLYCTSXMCWFGKKBQLLLJYXTYLTXDPHNHFJYZY?S?SDHWTJBSJTFDCZYQSXJDZJQPBSDJGFBKJBXDGQHMGWJJLHHYYYYHWYYCDYPCZTJZWDLFWXWCZJCCCDJZCZLXJJSJBFWPXZPTDZBCCJHMLXBQLRDGRGYTXFYMMWJXJWCYQCTTQHXKXKJYBMPKBNTHCYDTYFXBYXCBHXBSXTYM?SXLHKMZXTDHGXXSHQHCYXGLCSQYPDHQMYYPYYTJZLHQTBQXMYHCWLLCYLN?WCDCMLGGQKTLXKGNDGZYJJLYHQDTNCHX?SZJYDNYDCQCBMZTBXWGWBXHMYKDYCMKK?QYNCSYQGYSQYSHJGJCNXKZYCXSBKXHYYLCTYXTYMGCPMGCCCCCMZT?SGQZJL?SJYLSTMQSQDZLJQQYPLCYCZTCQQPBQJCLPKHCYYXXDTDDSJCXFFLLXMLWCJCXTSPYXNDTJSJWXQQJCKYYLSJH?YGXCYYDM?MDQMLMCZNYYBZKKYFLMCHCLHXRCJJHSLNMTJGZYGJDDZJZKZQGJYYXZHXQHH?STMDSYYYQLFRZZDYYHSCTGWDRXQJYBXZZDYKBJWHYQDZYWNPPB?ZYBZNBYZZYHNYCPJMQZJZPNQTBDJKQQHNGCYXCHBZKDDNZGJDNLZLDJLJYXYTBGTCSKMNJBJSRXCPJJHTPZSYJWBZYZLSTBWWQSMMFDLJYZCTBRZWQCSLQGDHQSQLYZLGNHYZCBTZKPJMJMSPNJZJJYNHPWSNSZZXHBYHYZXKJDLLCJTHGCXXJCBYWBWZGGQRQCSSRPKYDZNLQXJM?CSTJPLTHZWHWQTZ?NQZWSGSSCSJCCGFDQSLCCGLLZGHZQTHNJGY?ZNMCKCSTJCKBJYGQJPLDXRGZYXCNHHDNLCHJJCDDBCJXBFZWPQDHJTQZJYNLZZPCJDSQJKDXK?JY?MMJTDLJYRYYNHJBNGZZKMJXLTBSLLRTYLCSZNXJLLHYLLQQQLXYMCWCXSLJMCZLTLDWDJLLGGJXKYGBPDKMWHCCGXJCSDYBXDNDDYKYQTXDYXM??DCSLQXYJSJZYLBLXXXQQJZLBYLWSJJYJTDYQQZZZZQLZCDZCHPYMQPLFFJZYSJ?ZFPFZKSYJJHXTTDXCYSMMTCWBBJSHFGXFQHYZFSJYBXPZLHMBXHZSFYWD?B?LKTSHXKXJJZTHGXHJXKZXSZZWHWTZZZSNXQZY?WLCWXFGYYHXMYYDWQMNJYCYSPJKHWCQHYLJMZXHMCNZHHXCLTJPLXYJHDYYLTTXFSZHYXXSJBJY?YRMLCKDLYHLRLLLSTYZYYHSCSZCXHYQFBBLFTNTLJMHTJYZWTLLL?Z?RBDDLGJBCCRQYWXFZRTDMCYGGYJMWJMSYBDXCSHXNCSWJJMP?FYFNHYDXY?ZYHSDLSZXTXGBMYYYSNBYNLHPFZDCYFMSSSNYDZDGB?FBDBSSZBSGCYJLMLRZ?YXQCYXZLSKBRBRBZCYCJZ??YFGZLYZSFRYKQSXDCYZ?YJLZXSCBTGJBBRXLLFQWJGSQYLPZDXTZ?BDHZRBJHWNJTJXLKQFSLDQYJKZCWJLBXFTZLLZLQBLCQQCCDFPBHCZLYYGJDGWCFCZQYYYQYRQZFLZZFCQNWLHJCJJSZQYBZZBPDCCMHJGXDGDZQ?FGPSYSDFWWJZHYXYYJYHWPBYGXRYLYBHKJKSFTJMMKHTYYSYYZPDJYDYWMDJJRHLQXSTWSCBJYZFNMGJTYSYZMSJYJHGQMYRSZWTRTZSSKXGQGSPTGCDNJGQQMXGZTQYDJZDLSXJLHRQGGGTHSCPYJHHGNYGKGGMDZLLCCLXQSTGZSLLLMLCSKBLJZZSMNYTPZSQJCJYX?XZZCPSHGZSXCDFMWRLLQXRFZLYSTCTMSJTHJNTNRTZFQRHQGLLGXSZZJDJXCTSJLNYHSZXCGJZYPFHDJSPCCZGJJJZJQDYBSSLYTTMQTBHJQNNYGJYNQYQMZGCJKPDCGMYZHQLLSLLCLMH?LZGDYLFZSLJCQZLYLZCJ?SHNYLLQXGJXLYJYYYXNBCLJSSWCQQCJYLLCLDQYLLZLLBNYLGYQXCCQKYJXXHKLKS?CCQKKKCGYYXYWTJ?HTHXPXXXSLCY?YCHBBJQZSCSZSSLZYLG?ZWMYSXJQQSQYFYCHDZYWCTJSYCJKCDDJLBDJJZQYSQKYXHQJ?HDYXGM?JPCHCBLJSMTX?RXJQDSPJDBSMSSTHTSLMMTRZSZMLDJQYNNSQXQYDYYZBDSLNFGBZMDZCWFDTMQPQWWTJZZQJJRJHTBGZFJHNXXYYDYHHNMMCHBZPZZPZFMZTLMYFTSKJJYJZHBZCYGHPCZSCSJYSJFJGDYPYHZCWHJS?XFSZYWKL?YSLYMQPXXSKQJPXZGMWQYJSFCJLQWHMYBDHYYLHLGLCFYTLJCJSCPXSKPHJNTXT?TLSSLSDYHXSCZKWTDWJSLHTQDJGGYZPHCQFZLJLZPTYNLMJLLQYNBHYLQQZYBBYWRFYKJSSYPXYRHJNQTFWDWRCHYHMMYYHSMZHNGC?LQQMTCWCHPXJJFYYSJZTYBMSTSYJDTQQTLHYNBYQZLCXCNZMYLFLWBYPJYSYLYMZCTDWGSZSLMWZWWQZS?YYSSS?PCWCMGHHQDZXJGSJHYZLCYYXHBBZJKSSM?LHYCFYGMQYJYCXJLLJGCZGQJCCT?TYXMTSHLWCGFZKPZCXHJYSLCTJCYHXSGCKXZPYJPDHJWPJWSQXXXDMRSZCYZWTXKYTSHBCSPLWSSCJHJLCJHYLHFHHXJSX?LNYLMDHZXYSXLWZYKCLDYHZMGYSPJTQZNGJPSJHCTSDSZLMSSMNYYMJQJCWTYYDCHQLJ?WBGQYBKFCMJWLZLLYYLSZYDWHXPSBCMLJSCGBHXLQRLJXYSWHXZLLDFHLSLYMJLZYLYJCDRJLFSYZFSLLCQYQFJYYSZLYLMSTDJCYHZLLNWLXXYGYYGXXHHZZXCZQZFNWPYPKPYPMLGXGGBDXZZKZFBXXLZPTYTSWHZJXHQHXXXYWZYSWTMZKXXZPHGCHJ?LFJXPTZTHLYXCRHXSHHKJXXZJDXJYLYJLKHTXCWHCFWZFPQRXQXYJYGPXGSCSXNGQCHKZXHFLXJBYZWTQXXNCYJJMWYJQRHFQSYLJZGYNSHGTC?BHXXWYHHXYXSQYMLYWGYQBBCLJLFCYTJZHYZWLH?RJKCZJXXYXCHCYTYXQJDDSJFSYLTSFXLMTYJMZJYYXLTCXQZLHZLWYXZHDNLXHXJCDYHLBRLMRLL?XKSLLLJLYXXLYCRYLCCGQCMTLZLLYZZPCWHJYZ?CKZDQYQPCJCYZBBBCYDCNJTRMFGYGBSYKMDQQZMKQLPGTBQCJFKJCXBLJMSWMDTQXLDLPPBXCWKCBJCZGKPHYYFZKZMPJYXTLPNYYXDB');
}
// HOT_BRAND_GBK4_PINYIN：GBK/4 扩展区（行 0xAA-0xFE，列 0x40-0xA0 折叠 0x7F）逐字拼音首字母表——玥/锠等字在这区
// 索引 =（行-0xAA）*96 +（列-0x40，0x7F 空洞折叠掉）；'?' 是无拼音的占位格
if (!defined('HOT_BRAND_GBK4_PINYIN')) {
    define('HOT_BRAND_GBK4_PINYIN', 'KXHHZJXSTTLMXXBZYSHJPFXBQBYLJQKYZZZYL?ZGFWYCTYHJBYYSBMSMHDYSHQYZCHMJMC?HCFBBHPLXTYSXSDJGJDHKXXNBHNMLNGSLTXMRNLXQJMZLSQGLBHDCGYQYYHWFJYBBYJMJJDPQY?PFXCGJSCRSSYZLBZJJJLGXZYXYXSQYXBXXGCXPLDYW?CDWWCJMBTXCHXYXXFXLLJSFWDBZCMYLMSYTCBC?CBLGDBQZQFJDJHYMCXTXDRMJWRHXCJZCLQDYHLSRSYWWZJYMTLLLTQCJZBTCKZCYQJZQ?LMYYZWDXZXQDLLJSGJFJLJHJ?ZDJGTHHSSTCYJLBSZLXJXRWGLDLZRLZQTGSLLLLLYMXQGDZHBBZL?X?BPFD???HY?JCC?DWZPBZ?CYQXLD?ZLWDWYYTHCQSCCRSSLBYFPTZMBMXLMYFGJFTMDJWDNMMCZGBDZLFYHSSMJYLDHDZJCCTLCLDLJCPDDJDSDNBGZXXCJQYCBZXZFZFGSNTTJWHTCMJXTMXSPDSYBZGMMJT?CBMDKYCSZZYFYCTGWHKYJXGYCLNDZSCYZSSDLLQFLQLLXFDYHXGGNYWYLLSDLLBJCYJZMLHLJXYYYTDLLLBBBFFBJZMPCLMJPG?HBCQ?XHHHZCHXYHJ?XHLPHJGPQQZGJJZZGZDQYBDHHBWYFFQDLZLJXJP?LXZD?GLGMQYTXXFMMSYPFMXSYZYSHDZKJSMMZZSDNZCBPLTDDNMXZYMZMMQHHCCJ?MXXKSTGWLSQLZLLSJBHLYZYHMXXHHZCJMHXTXFWGMWKDCQMFZZYDKMSCLCMGWSXPSLCJYXWGJY?HJZWCSNXYHMMPMLKXMHLMLGMXTKZJYSZJSHYZJZYBDQZWZKGDJLFM?KZJP?ZSWJMJYLT?MZNPLPLBPYKKQZK?QLH?YYPLGQWQ?KQCLHYXXMLYCCYSKY?HLCNSZKYZKCQZQLJBHJHQLYWQLNRYDTYKWSZDXDTNTQDFQQMGS?LSTHPWTXXLWYDLZYZCQ?PLLKCCYLBQQCZCLJSLZJXDTPJQDLJXZQJYZHKZLJCYQDYPPYP??KJYRPCBYMXKLLZLLFQPYLLLMSGJCYRYTMXYQBDZRYSYZTFBSMCLYWZGXZGGSJSGKDTGGZLLDZBCHYYZHZYXXYZYMSDBZYJGTSMTFXQYJSSDGSLNMDLYTZLRXTRZCZXNQFHYZJZYKBPNLYPBLNZDJHTSHHYZZRDZNFGXSKGJTTYLLGZZBJZKLPBZYLXYXBJFPNJZZXCDXZYXZGGRSRJKSMZJLSJYWQ?YHQJXPJZTZLSNSHRNYPJTWCHKLBSZLCWYSJYLYBBWKJDWWCYXCKDZHSGZWWYQYYTCTDJLXWKCCKKCCLZCQQDZLQCSFQCHQHSFMQZLLBBSHJDYSJQPLZCDCWJKJLPCMZWJSQYZYHCBYDSDZNGQMBCFLNFFGFSMTQMLGQCYYBKJSRJHZLDCFTLLJGJHTXZCSZZTCGGKYOXPLZPBGTGYJZCZSZLLJFZGQJCCZPXBSXPXHSYCLWDXJJXMFCFZHQQMQGYYHTYCRZNQXGPDZCSZQLJBHBDCYZZPPYTZSGYHCKPZJLCNSCDSLZXBMSDLDFJMKDJSLXLSZQPQPGJLLYDSZGQLSLKYYHZTTNCYQTZZFSZQZTLLJTYYLLQLLQYZQLBDZLSLYYZYFSZSNHNCZQZBBWSKRBCYZMTHGJYZCSHTCLZBL?QHXFLYLJQBZGHSTBMZJLXFNBGXJZTSFJMSSNXLKBHSZXTNLZDNTLSJGZJGJCZXYHYHWRWQNZTNFJSCPZSHZJFYRDJFCJZHFZQCHZXFXSBZQLZSGYFTTDCSZXZJBQMSZKJRHXJZCGBJKHCGGTJKJQGLXBXFGTRTYLXJGDTSJXHJJJCWZLCQSBTXHQGXTXXHXFTSDKFJHZYJFJXRZCDLLJCQSQZJWQXSWTWGWBZCGCLLQZBCLMQJTZGZXZXLJFRMYZFLXYSZXXJKXRMJDZDMMYXBSQBHGZMWFWTGMXLZBYYTGZYCCDXYZXSWG?YJYZNBGPZJCQSYXCXRTFYZGRHZTXSZZTHCBFCLSYXZLZQMZLMPLXZJSSLBYSMQSXJZXRXSQZZZSSLJFLCZJRCRXHHZXQWDSHXSJJHQCXJBDYNSYSXJBQLPXZPYMLXZKYXLXCJLCYCRXZZLLLLLHRZZDXYTWXSXFFQBPXZGYGZTCQWYLTLWWWSGZJMMGTJFSGZY?FSMLBFCWBJCLJMZLPJJLMDYLYFBYGQZMYZYRQQHXYYQQYGYFSFSLNQHCFHCCFXBLPLZQXXXKHHXSHJDSCXCZWHHHPLH?LPQ?HXDLGGGDR?ZTPCQJJCLJZLJLHYHYQYDHZPZCZYWT?YTXHSLJBDGWXPCDNTJCKLLWKLLCSSTKNZDNQNTTLZSSZYQKCGBHCRRYCHBPPYRWQPXXKDFBBQTFFZNPZFXMQQCYPCX?HZGZTCMXXMXNWWXJRHLSTMCSJDZCXXTCNDNPGLZCJLSBLPGJCDNNRSZJDPGWMRZCL?D?NSYZRTWJJDBCQWSTSZYLJPXL?CLGPCJFZLJYLXCTNLCKXTFZJWCRXSFZDKNJCJLLTQCBXNWZXBXKLYLHZLQZLNZQWGLGJJGCMNGJDZXTXCXYXJJXSJTSTPPGHTXDFPTFCLLXQPKFZFLYLYBNJHKBMDDBCYCLDXYDDQLYJJHQLLCSJPYYCLDTQPYCMGYHZHSZTWQWRFXLJG?CMRHCYYQPDDLYBYZNPBXYXHZDDNHMSGBWFZZJCYXGLRCCYHZLWJGCHGJYZFMZQZHFGDCJ??QCPJLSZDCZDWLDFRYBYSCCWBXGZMZZTQSCPMXJCJYCHCJWYNSXWJNMT?MCDQDZLLWNKPZGGLCCZMLBQJQDJJQTGHQ?WBZJLTTDHHCCHFLSYYTQWCZTJBYPBPDQKXWYYFLXNCWCSBM?YKKJMZZZRXY?QJFLJPHHHXTZQMHSGZQWBWJDYJQZHSLZYYMYSZGRXHWYSYSCSYZRLQYLJXCXTLHDQZPCYCYPPNXFYRCMSMSLXGLGCTLXYGZGZTCPDSLLDTMTZ?LCPXJCJWTCYYZBLBZLQMYLJPGHDLSSDHBDCSXH?MLZPJMCNHJYJYGCHSKQMZZLWJQSM?CDRLYQZHJMYBYLR?TFJFRFKSYXFDWDSXXSWSJSLYXSNXYYXH?HHJCXWMLJCSQLKYDTTZSXFDXGSJKSXYBDPYNZWPJZCZ?NYCXQFJYKBDMLJQQLXSLYXXYLLJDZBYMHBSTTQQWLH?GYBLSC?LXQLTWRRQLSTMYPYXJJXQSJPBRYXYJLLYQYLTHYLYMLGLJDMLLHFZWKHLJLHLJKLJ?TLQXYLMBSXCHXCFXLHHJJBYZZKBXSDQDXJZSYGZXF?BCQWYYJQTQYJHQQZMWFFHFRBNDPCJLFZGPBXDBBZTTYGCHMFLYXLYPJSYWMQGQLXJQJTCBHXSFXLBYYJDDHZJQYJSLLDTKHHBFWDYSQRNWLD?BDWCYDLJTMXMJSXYRWFYMWRXXYSCTZZDYMLDQLWYQYJBSCXWLBRJWXHYBHYDNHHGMYWYTZCSQDSDLWZCQPYJLQYJWXWZZMGLCLMXCMZSQTZPJQBLGXJZBLJJYCJNXWCXSCCDLSYJDQCXSQYCLZXZZXMXQRJHZJPHFLJLMLQNLDXZLLLFYPNGYSXCQQCMJZZHNPZM?KMXKYQLXSTXXHWDCWDZGYYFFJZDRZJZXRZJCHRTLBYZBSJHXZYPFDFGZZRYTNGXZQYMBBCCKRPJBJ?RZGYKHXKNSJKLJSJZLJYBZSQLBCKTYLCCDLPFYYDZYQGKQTTFCXDKDXXYFYTYHPDYTGHRYNJSBSNYJHKLLSLYDXXWBCJSBBFJZJCJDZFBXXBRML?ZGCSNCLDSTBLFZ?SWSBXBCLLXXLZDJZSJYLYYFF?BHJJJGBYGJPMMMPSSCZJMTLYZJXSWXTYL?DQPJMYGQZJGDJLQJWJQLLSDGYTQJCZCJDDHQGSGJHQXNJJZBXSGZXCXYLJXYXYDFQQJJFXDHCTXJDRXYSQTJXY?FYYSSYXJXNCYZXFXCSYSZXYYSCHSHXZZZGZZGFJDLDYNPZGYJYZTYQZPBXQBDZTZCZYXXYHHSCXSHCGGQHJHGXWSCTMMLHYXG?BDYLZKKWJZRCL?K?TDBCYKQQS?YXCJXWWGSBHJSZYDHCSJKQCXSWXFCTYNYDPZCCZJQTZWJQDZZZQZLJCHLSBHBYDXPSXSHH?ZDXFPTJQYZZXHY?XNCFZYYHXGNXMYWXTZSBKHHGYMXMXQCXTSBCQSJYXHTYYLYBCLMMSZMJZJLLC?GXZ??JZYHJMCHHCXZSXZDZNL?YJJZJBHZWZZSQTJPSXZTDSXJJZNY?ZHHYYSRRQDTHZH?YJYJHDZJZLSWCLYBZY?CWCYCRYLCXNHZYDZYDTRXXBZSXQHXJHHHXXLHDLQLDBSXFZZYYCHTYYJBH?CJKGJFXBZJFXHWHDZFY?PNPGNYMSHKM?LNBYJTMXYJCTHJBZYFCGDYHWPHFTGZZ?ZSBZ?GPBMDSKFTYCMHBLLHGPZJXZJGZJYJZSBBQSCZZLZCCSTPGXMJSFDCCZJZDJXCYBZLFCJS?ZFGSZLYBCWZZBYZDZYPSWYJGXZBDSYSXLGZYBZFYXTXCCXTZLSQYXZJQCCCDDXZJJQCGXTDGSCXZSYJJQCCLDQZTQCHQQJZY?ZKKGCFYPQTYJLMKCQZJDPJNYJDDZQZXDBZJCDJSTCJNXBCMSJQMJJWWJJNJNLLLWQZQYCZPZYDCYDZCGTFCNCTQNDTJLZBCLLTDSXKJZQDPZLZNTJXZBCJLTQQLDGTBBJQDCJWYNZLZCDWLLXWLRXNTQJCZXKJLDFTDGLRL?JJKLYMKQLLDZYTDYYJYGJYXDXFRSKSTCD?NQMRKQZHHQKDLD?ZFKYPBGGPZR?BZZYKYQSP?GJJGLKQZZZSLYSYWYZWFQZNLZHLZHWCGKYPQGNPGBLPLRRJYXCCCGYHSFZFWFZYWTGZXYLJCZWHXZJZBLFFLGSKHYJD?YJHLPLLLLDZLWCZBLCXBBXBCBBNNZCYRDSYCGYYQZWTZDHD?DCCZCZTY?HDYNYJLXDJYQDJYZWLSHGLBCZBYZJYCTDYNDSYCTSZYY?GDWNYCXTDCYSMGZSCCSDDLCCRQXYY?LSMHZT?BBLYYLLTQSYRXFKBXSYCHBJBWKGSKGHJHXXGNLYCDLFWLJGBXBXQQZZPLNYBXJYQYMRBSYYHKXXSTMXRCZZYWXYHYMCFLZHQMQXDBXBZWZMLDMYCKFMKLZCYQYCZHXZLYYZMDDZYFTQFCZCYYPZHWLLYTZTZXDTQCYPKSCCYY?ZJPCYLZYJTPNYYYNRCYLMMNXJSMYBSSLJGYLDZDPQHZZBLFNDSQKCZFYHHGQMRDSXYCSTXNQQRPYJBFCXDYQFBNX?JDGYQBSRCNFYYQPGHYJDYZXGRHTKYL?QDZNTSMGKLBSGBPYSZBYDJZSSTJZSTXZBHBSCSBZCZPTQFZMQFLYPYBBJGSZMXXDJMTSYSKKBTXHJC?GBSMHYJZCXTMLJYXRZZSCXXQPTZHMKDXXXJCLJPRMYYG?DYSKQS?DHRSKQXZXZTCXHZTLMLWXYBSYCTBHJHJFCWZSJWWTKZLXQSHLYCZJX?MPLPRCGLTBZZTLZJCYJGDTSLKLPLLQPJMZP?PXYZL?KTKDNCZZBNCCTDQQZJYJGMCTXLDGCSZLMLHBGLKFBNWHDXPHLFMKYCLGXDTWZFRJ?JCTZHYDXYKSHWFZCQSHKNQQHTCHYMJDJSKHXZJZBZZXYMP?JQMCDBXLSKYYNWRTSQGSCBPDBSGZWYHTLKSSSWGZZLYYTNXJGMJSZSXFWNLS?ZTXGXLSMMLBWLDQCYLKQCQSTMYCFJBSLXCLZJCLXXKSBZQZLHJPHQPLSXSCGSLNHPSFQQXTXJJZLQLDXZJJZDYYDJNZPTFCDSKJFSLJHYLZQJZLBTHYDGDJFDY?ZXDZHZJNHHQBYGNXJJQCZMLLJZKSPLDSCLBBLXKL?LJLBJYCXJXGCNLCQPLZLZNJTZLSYXBXMYZXWQCZYHZBTRBLHLCCCJ?DJLMMMSSHMYBHBSKKBHRSXXJMXSDZNZPXLBBRHGGHFCHGMSKLLTSJYYCQLCSKYWY?HYWHBHQYWB?WYKQLDQ?TNTKHQCGDQKTGPKXHCPDHTWTHKDHTHLXYTYYD?SPKYZPC?QDLTBDSD?GYJQXCWXSSPZXDFQDLYJCLSXYZYRXCYYYDWND?JGYHYWTJD?XYSRLTDPSYXFN?JDYZLXLLHZYQJHGJHZYCSHHSGCZYJGLLNYZCJNFSMFPYCY?WDDHDMCZLQZHZYSTLDYWLLHYMMYLMBWWKXYDTYLDJPYWFXJMMLLH?FDLL?FLBHHHBQTZCQJJTFMPMHYDCQRDDWRQNYSNMZBXYTBJHPBYGTJ?HGQTBSTJKBTSPKLXB?QQHQMJDWTTXPGBKTLGQXJJJCDHXQDWJLWRFMQGWQHCKRYSWGBTGYGBWSDWDFJXXXJZLPHYYP?YXHYDQQXSHXYX?SKQHYWBDDDPPLCJLHQ??WJKSYYKDYPLFJTHKJLTCYJHHJTTBLTZZCDLTHQKCJQYST??YWKYZYXXYYSDDJKLLPWMCYHQGXYHCRMBXPLLNQTJHYYLFBGFXZBSBTLGXXJBSWYYSKSFLXLPPLBBBLBSFXYZSYLFFFSCJDSTZTRYYCYFFSYZYZBJTBCTSBSDHRTJHBYTCXYJ?LXBN?BJDSYSYHGSJCBXBYDFZWG?NYHHHJH?XFWGCSTBGXKLSTYWMTMBYXJSKZSXDYJRCWXZFHMYMCXLZNDTDHGXDJGGYBFBNBBTHFJ??XYFPXMYFHDTTCXZZPXRSYWZDLYBBKTYQWQJPZYPZJZNJPZJLZTFYSBTTSLMPTZRTDXQSJ?HBZYLZDHLJSQMLHTXTJ?CXSLZZSPKTLZKQQYFSYGYWPCPQFHQHYTQXZKRSGTGSQCZLPTXCDYYZSSQZSLXLZM?CPCQBZYXHBSXLZDLTCDJTYLZJYYTPZYLLTXJSJXHLBRYBXQZSKSWWWYGY?BBCTXKTGPYSBXBBCMLLXZTBKLGQKQLSKDFXRDKBFPFTBBMF??QGKPZSSTLBTPSZZSJTHLQLZPMSMMSXLQQNKNBRDDNHXDKDDJYYYFXGZLGSMJQGXYTQLGPBJXCYZYDRJBHTDJY?JSHTMJSBYPLWHLZFFNYPMHXQHPLTBQPFBJWJDBYGPNXTBFZJGSDCTJSHX??WZZYLLTYYBWJKGXGHLFKXTJTMSZSQYNZGGSWQSPHTLSSKMCLZXYSZQQXNCJDQGZDLFNYKLJCJLLZLMZZNHYDSSHTHXZLZJBBHQZWWYCRDHLYQQJB?YFSJXTHSRXWJHWPSLMSSGZTTY?YQQWRSL?LHMJTQJSMXQBJJZJXZYZKXBYQXBJXSHZSSFGLXYXZXFGHKZSZGGYLCLS?RJXHSLLLMZX?LGLXDJTBHYZBPKTZHKZJYQSBCTWWQJPJWXHGZGNYFLJBYFDJFRGSFMBYZHQFBWJSYFYJJPHZBYYZFFW?DJRLMFTMLBZGYCQXCDJYGZYYYYDYTYDW?G?ZYHXJLZYYHLRMGRJXZCLHN?LJJTHTBWJYBJJBXJJTJT??KHWSLZPLPSF?ZPQQBDLQJJTYYQLYZKDKSQJYYJZLDQCGJQYZJSYCMR?QTHT?JMFCTYHYPKMHYCWJDCFHYYXWSHCTXRLJGJSHCCYYYJLTKTTYTMXGTCJTZ?YY?CZLYLBSZYWJYTSJYHBYSHFJLYGJXXTMZYYLTXXYPZLXYJZYZYYPNHMYMDYYLBLHLSYYGQLLSCXLXHZWKQGYSHQYWLJYYHZMSLJLJXCJJYYCBCPZJMYLCJLNJJJLXXJMLZJQLYCMHCFMMFPQQMFXLMCFQMMMZ?FHJGTTHKHCHYDXTMQDYMYYDYYYDZDCYMDYDLFMYCQCWZZM?BTBCMDZGDFYCGCYTTSFWBDTZQSSSTJJHJYTSXLYWWHX?XWZNNQZJZJJCCCHYYXBZXZCYJTLLCQXYNJYCYYCYNZZQYYY?WYCZDCJYHYLPGPYLLGKDLDGQBCHJX??????????????????????????????????????????????????????????????????????????????????????????????????????');
}

/**
 * hotBrandCode：按热销品牌名称推导首字母——英文开头时括号里的中文别名优先（算不出回退英文首字母）；中文开头的公司名忽略括号（多为地名）、跳省名取首字
 * 供后台 HotBrand::buildRow 与 scripts/backfill_hot_brand_code.php 共用（后者内嵌了一份拷贝，改动需两处同步）
 * @param string $name 品牌名称
 * @return string A-Z 单字母；空名/数字开头/生僻字等推不出来的返回 '#'
 */
function hotBrandCode(string $name): string
{
    // 去首尾空格；空名直接归前台最后一组 #
    $name = trim($name);
    // 空名没有可推导的内容
    if ($name === '') return '#';

    // 先看首字符决定走哪条规则
    $first = mb_substr($name, 0, 1, 'utf-8');
    // 英文开头：进入别名/英文分支
    if (preg_match('/[A-Za-z]/u', $first)) {
        // 抓所有括号对（中英文括号都认），括号里含汉字的那段优先——规则3：ACES(宏致) 按「宏致」算而不是按 A
        if (preg_match_all('/[（(]([^（）()]*)[）)]/u', $name, $ms)) {
            // 多段都含中文时取最后一段（常见「英文名(中文别名)」中文在末尾）
            $pick = '';
            foreach ($ms[1] as $seg) {
                // 去空格后再判断是否真含汉字，纯英文括号（如 AFSI(Amphenol...)）不切换
                $seg = trim($seg);
                // 含汉字才认定为中文别名
                if ($seg !== '' && preg_match('/[\x{4e00}-\x{9fff}]/u', $seg)) {
                    // 循环覆盖成更靠后的中文段，保证取到最后一个
                    $pick = $seg;
                }
            }
            // 括号里有中文别名：用别名推导（别名里也可能带省名，core 里会剥）
            if ($pick !== '') {
                // 别名算出的字母
                $l = hotBrandCodeCore($pick);
                // 别名是生僻字（如 PLT(錩钢)）算不出时回退英文首字母，不落到 #
                if ($l !== '#') return $l;
            }
        }
        // 纯英文名 / 括号纯英文 / 别名算不出 → 英文首字母，逻辑与旧版一致
        return strtoupper($first);
    }

    // 中文开头：公司全名里括号多为地名（如 万可电子（天津）有限公司），忽略括号，直接剥省名取首字
    return hotBrandCodeCore($name);
}

/**
 * hotBrandCodeCore：剥掉开头的行政区划前缀后取首字拼音首字母——hotBrandCode 的公共尾部，别名单独进来也走这里
 * @param string $name 已确认以中文（或非英文字符）开头的名称
 * @return string A-Z 单字母；推不出来返回 '#'
 */
function hotBrandCodeCore(string $name): string
{
    // 规则2：循环剥掉开头的行政区划前缀（白名单法，可叠加如「广东省深圳市」），见 HOT_BRAND_REGIONS 注释
    do {
        // 记录本轮剥之前的内容，用于判断是否已剥到头
        $before = $name;
        // 逐个尝试白名单前缀（已按长度倒序，长名先命中）
        foreach (HOT_BRAND_REGIONS as $p) {
            // 以该行政区名开头就剥掉这一段
            if (str_starts_with($name, $p)) {
                // 剥掉命中的前缀（前缀本身是完整 UTF-8 字符串，按字节截不会截半个字）
                $name = substr($name, strlen($p));
                // 剥到一次就重开一轮，处理叠加前缀
                break;
            }
        }
        // 白名单全不命中（剥不动）就结束循环
    } while ($name !== $before);

    // 剥完取第一个字
    $ch = mb_substr(trim($name), 0, 1, 'utf-8');
    // 不是汉字（数字、符号、空名等）不做拼音转换，直接归 #，也避开 getFirstCharter 里 gb2312 转换的坑
    if ($ch === '' || !preg_match('/[\x{4e00}-\x{9fff}]/u', $ch)) return '#';
    // 先用 GB2312 区间表（一级字库，按拼音排序可用区间法）转拼音首字母；加 @ 压制生僻字转换的 Notice
    $letter = @getFirstCharter($ch);
    // 区间表查不到时走逐字表补查：二级字库（皓/鑫/瀚/钿）和 GBK 扩展区（玥/锠）都在这里
    if ($letter === null) {
        // 用 GBK（gb2312 的超集）转双字节拿区位码，扩展区汉字只有 GBK 能转出
        $gb = @iconv('UTF-8', 'GBK', $ch);
        // 转换成功且确为双字节才查表
        if ($gb !== false && strlen($gb) === 2) {
            // hi=行号 lo=列号
            $hi = ord($gb[0]);
            $lo = ord($gb[1]);
            // 二级字库区（编码与 gb2312 相同）：行 0xD8-0xF7、列 0xA1-0xFE
            if ($hi >= 0xD8 && $hi <= 0xF7 && $lo >= 0xA1 && $lo <= 0xFE) {
                // 按（行-0xD8）*94+（列-0xA1）索引取表内字母
                $l2 = HOT_BRAND_L2_PINYIN[($hi - 0xD8) * 94 + ($lo - 0xA1)] ?? '?';
                // '?' 或空都视为推不出来，保持 null 让下面归 #
                $letter = ($l2 !== '?' && $l2 !== '') ? $l2 : null;
            } elseif ($hi >= 0x81 && $hi <= 0xA0 && $lo >= 0x40 && $lo <= 0xFE && $lo !== 0x7F) {
                // GBK/3 扩展区：行 0x81-0xA0、列 0x40-0xFE（0x7F 空洞折叠）
                $g = HOT_BRAND_GBK3_PINYIN[($hi - 0x81) * 190 + $lo - 0x40 - ($lo > 0x7F ? 1 : 0)] ?? '?';
                // '?' 视为推不出来，保持 null 让下面归 #
                $letter = ($g !== '?') ? $g : null;
            } elseif ($hi >= 0xAA && $hi <= 0xFE && $lo >= 0x40 && $lo <= 0xA0 && $lo !== 0x7F) {
                // GBK/4 扩展区：行 0xAA-0xFE、列 0x40-0xA0（0x7F 空洞折叠），玥/锠在这区
                $g = HOT_BRAND_GBK4_PINYIN[($hi - 0xAA) * 96 + $lo - 0x40 - ($lo > 0x7F ? 1 : 0)] ?? '?';
                // '?' 视为推不出来，保持 null 让下面归 #
                $letter = ($g !== '?') ? $g : null;
            }
        }
    }
    // 推不出来时归 #，避免返回 null 破坏前台分组
    return $letter ?: '#';
}


/**
 * @param $str
 * @return string
 */
function procode($str)
{
    return 'HYC' . str_pad($str, 6, "0", STR_PAD_LEFT);
}

/**
 * 分类页 API 响应缓存版本号：商品增删改后调用一次即可让旧缓存立即失效。
 */
function bumpCateCache(): void
{
    try {
        cache('wcate_ver', microtime(true));
    } catch (\Throwable $e) {
        // 忽略缓存异常
    }
}

function cateCacheVer(): string
{
    try {
        return (string) (cache('wcate_ver') ?: '0');
    } catch (\Throwable $e) {
        return '0';
    }
}

/**
 * 将替代料号值（数组 或 | / 换行 分隔的字符串）拆分为型号数组
 * @param mixed $value
 * @return array
 */
function rskuToArray($value): array
{
    if (is_array($value)) {
        $items = $value;
    } elseif (is_string($value)) {
        $items = preg_split('/[|\r\n]+/', $value);
    } else {
        $items = [];
    }
    $items = array_map(function ($v) {
        return trim((string)$v);
    }, $items);
    return array_values(array_filter($items, function ($v) {
        return $v !== '';
    }));
}

/**
 * 规范化替代料号字段为 |a|b| 存储格式；字符串入参保持旧语义
 * @param mixed $value
 * @return string
 */
function formatRskuField($value): string
{
    if (is_string($value)) {
        return '|' . str_replace("\n", '|', $value) . '|';
    }
    $items = rskuToArray($value);
    if (empty($items)) {
        return '';
    }
    return '|' . implode('|', $items) . '|';
}

if (!function_exists('dataReturn')) {

    function dataReturn($code, $msg = 'success', $data = [])
    {
        return ['code' => $code, 'data' => $data, 'msg' => $msg];
    }
}

/**
 * 统一返回json数据
 * @param $code
 * @param string $msg
 * @param array $data
 * @return \think\response\Json
 */
if (!function_exists('jsonReturn')) {

    function jsonReturn($code, $msg = 'success', $data = [])
    {
        return json(['code' => $code, 'data' => $data, 'msg' => $msg]);
    }
}

/**
 * 统一分页返回
 * @param $list
 * @return array
 */
if (!function_exists('pageReturn')) {

    function pageReturn($list)
    {
        if (0 == $list['code']) {
            return ['code' => 0, 'msg' => 'success', 'data' => [
                'total' => $list['data']->total(),
                'rows' => $list['data']->all()
            ]];
        }

        return ['code' => 0, 'msg' => 'success', [
            'total' => 0,
            'rows' => []
        ]];
    }
}

/**
 * 生成密码
 * @param $password
 * @param $salt
 * @return string
 */
function makePassword($password, $salt = '')
{

    if (empty($salt)) {
        $salt = config('shop.salt');
    }

    return sha1(md5(md5($password . $salt)));
}

/**
 * 生成子孙树
 * @param $data
 * @return array
 */
function makeTree($data)
{

    $res = [];
    $tree = [];

    // 整理数组
    foreach ($data as $key => $vo) {
        $res[$vo['id']] = $vo;
    }
    unset($data);


    // 查询子孙
    foreach ($res as $key => $vo) {
        if ($vo['pid'] != 0) {
            $res[$vo['pid']]['children'][] = &$res[$key];
        }
    }

    // 去除杂质
    foreach ($res as $key => $vo) {

        if (isset($vo['pid'])) {
            if ($vo['pid'] == 0) {
                $tree[] = $vo;
            }

        }

    }

    unset($res);


    return $tree;
}

function now()
{
    return date('Y-m-d H:i:s');
}

function platform()
{
    $platform = 'h5';
    $agent = strtolower($_SERVER['HTTP_USER_AGENT']);
    if (strpos($agent, "micromessenger")) { // 公众号MicroMessenger
        if (strpos($agent, "miniprogram")) { // 小程序
            $platform = 'mpapp';
        } else
            $platform = 'wxapp';

    } elseif (strpos($agent, "uni-app") || strpos($agent, "Html5Plus")) { // app
        $platform = 'app';
    }

    return $platform;
}

/**
 * array_get php的实现
 * @param $array
 * @param $key
 * @param null $default
 * @return mixed
 */
function arrayGet($array, $key, $default = null)
{
    if (is_null($key)) {
        return $array;
    }

    if (isset($array[$key])) {
        return $array[$key];
    }

    foreach (explode('.', $key) as $segment) {
        if (!is_array($array) || !array_key_exists($segment, $array)) {
            return value($default);
        }

        $array = $array[$segment];
    }
    return $array;
}

/**
 * 生成订单号
 * @param $business
 * @return string
 */
function makeOrderNo($business)
{
    return $business . date('YmdHis') . GetNumberCode(6);
}

/**
 * 随机数生成生成
 * @param int $length
 * @return string
 */
function GetNumberCode($length = 6)
{
    $code = '';
    for ($i = 0; $i < intval($length); $i++) {
        $code .= rand(0, 9);
    }

    return $code;
}

/**
 * 生成随机验证码
 * @param $len
 * @return int
 */
function makeRandNumber($len)
{
    $start = pow(10, $len - 1);
    $end = pow(10, $len) - 1;

    return rand($start, $end);
}

/**
 * 格式化短信数据
 * @param $param
 * @return array
 */
/**
 * 格式化短信数据
 * @param $param
 * @return array
 */
function formatSmsData($param)
{
         
    $code = makeRandNumber(6);

    if($param['type'] == 'tencent'){
        // 解析template_code，它可能是"2591633,30"格式
        $templateCode = $param['template_code'];

        // 分离模板ID和有效期
        if (strpos($templateCode, ',') !== false) {
            $parts = explode(',', $templateCode);
            $templateId = trim($parts[0]);  // 模板ID: "2591633"
            $validMinutes = trim($parts[1] ?? '30'); // 有效期: "30"
            // 构建正确的参数数组
            $templateParams = [$code, $validMinutes]; // 两个参数
        } else {
            $templateId = trim($templateCode);
            $validMinutes = '30'; // 默认30分钟
            // 构建正确的参数数组
            $templateParams = [$code ]; // 两个参数
        }



        return [
            'secretId' => $param['access_key_id'],
            'secretKey' => $param['access_key_secret'],
            'signName' => $param['sign_name'],
            'templateCode' => $templateId, // 只传模板ID
            'phone' => $param['phone'],
            'code' => json_encode($templateParams), // 完整的参数数组
            'smsSdkAppId' => $param['tencent_sms_app_id'] ?? '',
            'region' => $param['tencent_region'] ?? 'ap-guangzhou',
        ];
    } else {
        // 阿里云部分保持不变
        return [
            'accessKeyId' => $param['access_key_id'],
            'accessKeySecret' => $param['access_key_secret'],
            'signName' => $param['sign_name'],
            'templateCode' => $param['templateCode'],
            'phone' => $param['phone'],
            'code' => json_encode(['code' => $code])
        ];
    }
}

/**
 * 根据ip定位
 * @param $ip
 * @param $type
 * @return string | array
 * @throws Exception
 */
function getLocationByIp($ip, $type = 1)
{
    $ip2region = new \Ip2Region();
    $info = $ip2region->btreeSearch($ip);

    $info = explode('|', $info['region']);

    $address = '';
    foreach ($info as $vo) {
        if ('0' !== $vo) {
            $address .= $vo . '-';
        }
    }

    if (2 == $type) {
        return ['province' => $info['2'], 'city' => $info['3']];
    }

    return rtrim($address, '-');
}

/**
 * 获取配置
 * @param $type
 * @return array
 */
function getConfByType($type)
{
    // 同一请求内缓存，避免列表逐条渲染时重复查询配置
    static $confCache = [];
    if (array_key_exists($type, $confCache)) {
        return $confCache[$type];
    }
    try {

        $configModel = new SysSetting();
        $config = $configModel->where('type', $type)->select();
        $formatConfig = [];
        foreach ($config as $vo) {
            $formatConfig[$vo['key']] = $vo['value'];
        }

        return $confCache[$type] = $formatConfig;
    } catch (\Exception $e) {
        return [];
    }
}

/**
 * 名字加密
 * @param $name
 * @return string
 */
function encryptName($name)
{
    $encryptName = '';
    // 判断是否包含中文字符
    if (preg_match("/[\x{4e00}-\x{9fa5}]+/u", $name)) {
        // 按照中文字符计算长度
        $len = mb_strlen($name, 'UTF-8');
        // echo '中文';
        if ($len >= 3) {
            // 三个字符或三个字符以上掐头取尾，中间用*代替
            $encryptName = mb_substr($name, 0, 1, 'UTF-8') . str_repeat('*', $len - 2) . mb_substr($name, -1, 1, 'UTF-8');
        } elseif ($len === 2) {
            //两个字符
            $encryptName = mb_substr($name, 0, 1, 'UTF-8') . '*';
        }
    } else {
        // 按照英文字串计算长度
        $len = strlen($name);
        // echo 'English';
        if ($len >= 3) {
            // 三个字符或三个字符以上掐头取尾，中间用*代替
            $encryptName = substr($name, 0, 1) . str_repeat('*', $len - 2) . substr($name, -1);
        } elseif ($len === 2) {
            // 两个字符
            $encryptName = substr($name, 0, 1) . '*';
        }
    }

    return $encryptName;
}

/**
 * 删除空目录
 * @param string $path
 */
function removeEmptyDir(string $path)
{
    $path_handle = opendir($path);
    readdir($path_handle);
    readdir($path_handle); //读取目录两个自带的隐藏目录'.'和'..'

    if (!(bool)readdir($path_handle)) {
        rmdir($path);
    }
}

/**
 * 获取redis对象
 * @return Redis
 */
function getRedisHandler()
{
    $redis = new \Redis();
    $redis->connect(env('redis.host', ''), env('redis.port', ''), 60);
    if (!empty(env('redis.password', ''))) {
        $redis->auth(env('redis.password', ''));
    }

    return $redis;
}

/**
 * 构建 404访问页面
 * @param $res
 * @return string
 */
function build404($res)
{
    return View::fetch('/404', [
        'error' => $res['msg'],
        'url' => isset(request()->header()['referer']) ? request()->header()['referer'] : '/'
    ]);
}

/**
 * 设置jwt
 * @param $data
 * @param $config
 * @return string
 */
function setJWT($data, $config = '')
{
    if (empty($config)) {
        $config = \config('shop.jwt_key');
    }

    $jwt = new Firebase\JWT\JWT();
    $token = [
        // "iss"  => "http://example.org", // 签发者
        // "aud"  => "http://example.com", // 认证者
        'iat' => time(), // 签发时间
        'nbf' => time(), // 生效时间
        'exp' => (time() + 60 * 60 * 24 * 7), // 过期时间  7天后的时间戳
        'data' => $data
    ];

    return $jwt::encode($token, $config, 'HS256');
}

/**
 * 当前后台操作人
 * 后台走 JWT 无 PHP 会话，历史代码用 session('admin_id') 取操作人恒为空；
 * Base::checkAuth 会把 JWT 身份写到 request 上下文，这里优先取上下文，
 * 再回退旧 session 写法（兼容任何仍然写 session 的老链路）。
 * @return array ['id' => int, 'name' => string]
 */
function admin_operator(): array
{
    // request() 在 CLI/脚本场景可能拿不到上下文属性，全部用默认值兜底
    $request = request();

    // 上下文里没有时返回 0 / 空串，写库不会因 null 触发严格模式报错
    return [
        'id' => intval($request->adminUserId ?? session('admin_id') ?? 0),
        'name' => (string)($request->adminUserName ?? session('admin_name') ?? ''),
    ];
}

/**
 * 获取token中的信息
 * @param $token
 * @param $config
 * @return array|null
 */
function getJWT($token, $config = '')
{
    if (empty($config)) {
        $config = \config('shop.jwt_key');
    }

    if (empty($token)) {
        return [];
    }


    $jwt = new Firebase\JWT\JWT();

    try {
        $jwtData = $jwt::decode($token, new Firebase\JWT\Key($config, 'HS256'));
        $data = (array)($jwtData->data);
    } catch (\Exception $e) {
        return null;
    }

    return $data;
}

/**
 * 从头部获取token
 * @return bool|string
 */
function getHeaderToken()
{
    $header = request()->header();


    if (isset($header['authorization'])) {
        return substr($header['authorization'], 7);
    }



    return '';
}

/**
 * 跨域配置
 */
function crossDomain()
{
    header("access-control-allow-headers: X-CSRF-TOKEN, Authorization, Content-Type, If-Match, If-Modified-Since, If-None-Match, If-Unmodified-Since, X-Requested-With");
    header("access-control-allow-methods: OPTIONS, GET, POST, PATCH, PUT, DELETE");
    header("access-control-allow-origin: *");
}

/**
 * 插件中渲染模板
 * @param string $tpl
 * @param array $data
 * @return string
 */
function fetch($tpl = '', $data = [])
{

    $pathInfo = explode('/', request()->pathinfo());
    if (empty($tpl)) {
        if (strstr($pathInfo[3], '.html')) {
            $tpl = substr($pathInfo[3], -5);
        } else {
            $tpl = $pathInfo[3];
        }
    }

    $view = View::engine('Think');
    $view->config([
        'view_path' => App::getRootPath() . $pathInfo[0] . '/' . $pathInfo[1] . '/view/'
    ]);

    return $view->fetch($tpl, $data);
}

// 插件类库自动载入
spl_autoload_register(function ($class) {

    $class = ltrim($class, '\\');

    $dir = app()->getRootPath();
    $namespace = 'addons';

    if (strpos($class, $namespace) === 0) {
        $class = substr($class, strlen($namespace));
        $path = '';
        if (($pos = strripos($class, '\\')) !== false) {
            $path = str_replace('\\', '/', substr($class, 0, $pos)) . '/';
            $class = substr($class, $pos + 1);
        }
        $path .= str_replace('_', '/', $class) . '.php';
        $dir .= $namespace . $path;

        if (file_exists($dir)) {
            include $dir;
            return true;
        }

        return false;
    }

    return false;

});

if (!function_exists('hook')) {
    /**
     * 处理插件钩子
     * @param string $event 钩子名称
     * @param array|null $params 传入参数
     * @param bool $once 是否只返回一个结果
     * @return mixed
     */
    function hook($event, $params = null, bool $once = false)
    {
        $result = Event::trigger($event, $params, $once);

        return join('', $result);
    }
}

if (!function_exists('get_addons_class')) {
    /**
     * 获取插件类的类名
     * @param string $name 插件名
     * @param string $type 返回命名空间类型
     * @param string $class 当前类名
     * @return string
     */
    function get_addons_class($name, $type = 'hook', $class = null)
    {
        $name = trim($name);
        // 处理多级控制器情况
        if (!is_null($class) && strpos($class, '.')) {
            $class = explode('.', $class);
            $class[count($class) - 1] = Str::studly(end($class));
            $class = implode('\\', $class);

        } else {
            $class = Str::studly(is_null($class) ? $name : $class);
        }

        switch ($type) {
            case 'controller':
                $namespace = '\\addons\\' . $name . '\\controller\\' . $class;
                break;
            default:
                $namespace = '\\addons\\' . $name . '\\event\\' . $class;
        }

        return class_exists($namespace) ? $namespace : '';
    }
}

if (!function_exists('addons_url')) {
    /**
     * 插件显示内容里生成访问插件的url
     * @param $url
     * @param array $param
     * @param bool|string $suffix 生成的URL后缀
     * @param bool|string $domain 域名
     * @return bool|string
     */
    function addons_url($url = '', $param = [], $suffix = true, $domain = false)
    {
        $request = app('request');
        if (empty($url)) {
            // 生成 url 模板变量
            $addons = $request->addon;
            $controller = $request->controller();
            $controller = str_replace('/', '.', $controller);
            $action = $request->action();
        } else {
            $url = Str::studly($url);
            $url = parse_url($url);
            if (isset($url['scheme'])) {
                $addons = strtolower($url['scheme']);
                $controller = $url['host'];
                $action = trim($url['path'], '/');
            } else {
                $route = explode('/', $url['path']);
                $addons = $request->addon;
                $action = array_pop($route);
                $controller = array_pop($route) ?: $request->controller();
            }
            $controller = Str::snake(Str::lower((string)$controller));

            /* 解析URL带的参数 */
            if (isset($url['query'])) {
                parse_str($url['query'], $query);
                $param = array_merge($query, $param);
            }
        }

        return Route::buildUrl("@addons/{$addons}/{$controller}/{$action}", $param)->suffix($suffix)->domain($domain);
    }
}

/**
 * 获取当前用户
 * @param $config
 * @return array|null
 */
function getUserInfo($config = '')
{
    return getJWT(getHeaderToken(), $config);
}

/**
 * pc端获取用户
 * @return array
 */
function getFrontUserInfo()
{
    if (!empty(session('home_user_id'))) {
        return [
            'id' => session('home_user_id'),
            'name' => session('home_user_name'),
            'avatar' => session('home_user_avatar')
        ];
    } else {
        $sessionConfig = include App()->getRootPath() . 'app' . DS . 'index' . DS . 'config' . DS . 'session.php';
        $sessionConfig['path'] = App()->getRuntimePath() . 'index' . DS . 'session' . DS;
        if (!isset(request()->header()['cookie'])) {
            return [];
        }

        preg_match('/sparkShop=[0-9a-z]{0,32}/', request()->header()['cookie'], $matches);
        if (empty($matches)) {
            return [];
        }

        $sessionId = str_replace($sessionConfig['name'] . '=', '', str_replace('sparkShop=', '', $matches[0]));
        $content = (new File(App(), $sessionConfig))->read($sessionId);
        $userInfo = unserialize($content);

        if (empty($userInfo)) {
            return [];
        }

        return [
            'id' => $userInfo['home_user_id'],
            'name' => $userInfo['home_user_name'],
            'avatar' => $userInfo['home_user_avatar']??''
        ];
    }
}

/**
 * 插件中获取用户信息
 * @return array
 */
function getUserInfoInPlugin()
{
    return getFrontUserInfo();
}

/**
 * 检测是否安装了某个插件
 * @param $flag
 * @return bool
 */
function hasInstalled($flag)
{
    return true;
    /*$info = (new Plugins())->where(['name' => $flag, 'status' => 2])->cache(true, 60)->find();
    return !empty($info);*/
}

/**
 * 删除目录
 * @param $dir
 * @return bool
 */
function delDir($dir)
{
    // 先删除目录下的文件：
    $dh = opendir($dir);
    while ($file = readdir($dh)) {
        if ($file != "." && $file != "..") {

            $fullPath = $dir . "/" . $file;
            if (!is_dir($fullPath)) {
                unlink($fullPath);
            } else {
                delDir($fullPath);
            }
        }
    }

    closedir($dh);
    // 删除当前文件夹：
    if (rmdir($dir)) {
        return true;
    } else {
        return false;
    }
}

/**
 * 创建目录
 * @param $path
 * @return void
 */
function mk_dir($path)
{
    // 第1种情况，该目录已经存在
    if (is_dir($path)) {
        return;
    }

    // 第2种情况，父目录存在，本身不存在
    if (is_dir(dirname($path))) {
        mkdir($path);
    }

    // 第3种情况，父目录不存在
    if (!is_dir(dirname($path))) {
        mk_dir(dirname($path)); // 创建父目录
        mkdir($path);
    }
}

/**
 * zip解压方法
 * @param string $filePath 压缩包所在地址 【绝对文件地址】d:/test/123.zip
 * @param string $path 解压路径 【绝对文件目录路径】d:/test
 * @return bool
 */
function unzip($filePath, $path)
{
    if (empty($path) || empty($filePath)) {
        return false;
    }

    $zip = new ZipArchive();

    if ($zip->open($filePath) === true) {
        $zip->extractTo($path);
        $zip->close();
        return true;
    } else {
        return false;
    }
}

/**
 * post提交
 * @param $url
 * @param $data
 * @return bool|string
 */
function curlPost($url, $data)
{
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_POST, 1);
    curl_setopt($ch, CURLOPT_HEADER, 0);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, 1);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, 0); // 对认证证书来源的检查
    curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, 0); // 从证书中检查SSL加密算法是否存在
    curl_setopt($ch, CURLOPT_POSTFIELDS, $data);
    // 链路追踪：出站 CLIENT span，并把该 span 的上下文以 B3 头透传给下游
    $httpSpan = \app\middleware\ZipkinTraceMiddleware::clientSpan('POST', $url);
    $traceHeaders = \app\middleware\ZipkinTraceMiddleware::injectHeaderLines([], $httpSpan);
    if ($traceHeaders) {
        curl_setopt($ch, CURLOPT_HTTPHEADER, $traceHeaders);
    }
    try {
        $output = curl_exec($ch);
    } finally {
        $httpSpan->finish();
        curl_close($ch);
    }

    return json_decode($output, true);
}

/**
 * get 提交
 * @param $url
 * @param $data
 * @return mixed
 */
function curlGet($url, $data)
{
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url . '?' . http_build_query($data));
    curl_setopt($ch, CURLOPT_HEADER, 0);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, 1);;
    // 链路追踪：出站 CLIENT span，并把该 span 的上下文以 B3 头透传给下游
    $httpSpan = \app\middleware\ZipkinTraceMiddleware::clientSpan('GET', $url);
    $traceHeaders = \app\middleware\ZipkinTraceMiddleware::injectHeaderLines([], $httpSpan);
    if ($traceHeaders) {
        curl_setopt($ch, CURLOPT_HTTPHEADER, $traceHeaders);
    }
    try {
        $output = curl_exec($ch);
    } finally {
        $httpSpan->finish();
        curl_close($ch);
    }

    return json_decode($output, true);
}

/**
 * 构建菜单项目
 * @param $pid
 * @param $type
 * @param $name
 * @param $path
 * @param $icon
 * @param $isMenu
 * @param $sort
 * @param $status
 * @return array
 */
function makeMenuItem($pid, $type, $name, $path, $icon = '', $isMenu = 1, $sort = 0, $status = 1)
{
    return [
        'pid' => $pid,
        'type' => $type,
        'name' => $name,
        'path' => $path,
        'icon' => $icon,
        'is_menu' => $isMenu,
        'sort' => $sort,
        'status' => $status,
        'create_time' => now()
    ];
}

/**
 * 检测登陆
 * @return void
 */
function pcLoginCheck()
{
    if (empty(session('home_user_id'))) {

        if (request()->isAjax()) {
            exit(json_encode(['code' => 403, 'data' => [], 'msg' => '请先登录']));
        } else {
            exit(header(("location:/index/login/index")));
        }
    }
}

/**
 * 检测是否有店铺
 * @param $array
 */
function isSellerCheck($array){

    if($array['seller_id']){

        exit(header(("location:/merchant/#/login")));

    }

}

/**
 * 金额转换
 * @param $num
 * @return mixed|string
 */
function convert($num)
{
    if ($num >= 100000000) {
        $num = round($num / 100000000, 1) . '亿+';
    } else if ($num >= 10000000) {
        $num = round($num / 10000000, 1) . '万+';
    } else if ($num >= 10000) {
        $num = round($num / 10000, 1) . '万+';
    } else if ($num >= 1000) {
        $num = round($num / 1000, 1) . '千+';
    }
    return $num;
}

/**
 * 重新组装数组
 * @param $input
 * @param $num
 * @return array
 */
function changeArray($input, $num = 2)
{
    $rows = array_chunk($input, $num); // 将输入数组按照$num个元素一组分组

    $result = [];
    foreach ($rows as $row) {
        $result[] = array_merge($row); // 将每组元素合并为二维数组
    }

    return $result;
}

/**
 * 生成范围日期
 * @param $startDate
 * @param $endDate
 * @return array
 */
function generateDateRange($startDate, $endDate)
{
    $currentDate = clone $startDate;
    $dateArray = [];

    while ($currentDate <= $endDate) {
        $dateArray[] = $currentDate->format('Y-m-d');
        $currentDate->add(new DateInterval('P1D')); // 添加一天
    }

    return $dateArray;
}

/**
 * 计算时长
 * @param $seconds
 * @return string
 */
function changeTimeType($seconds)
{
    if ($seconds > 3600) {
        $hours = intval($seconds / 3600);
        $minutes = $seconds % 3600;
        $time = $hours . ":" . gmstrftime('%M:%S', $minutes);
    } else {
        $time = gmstrftime('%H:%M:%S', $seconds);
    }

    return $time;
}

/**
 * 格式化时间距离
 * @param $givenTime
 * @return array
 */
function getFormatTime($givenTime)
{
    $currentTime = time();
    // 计算时间差（以秒为单位）
    $timeDifference = $givenTime - $currentTime;
    // 计算天数
    $days = floor($timeDifference / (60 * 60 * 24));
    // 计算剩余小时数
    $hours = floor(($timeDifference % (60 * 60 * 24)) / (60 * 60));
    // 计算剩余分钟数
    $minutes = floor(($timeDifference % (60 * 60)) / 60);
    // 计算剩余秒数
    $seconds = $timeDifference % 60;

    return compact('days', 'hours', 'minutes', 'seconds');
}

/**
 * 格式化错误
 * @param $e
 * @return string
 */
function formatError($e)
{
    return $e->getFile() . '|' . $e->getLine() . '|' . $e->getMessage();
}

/**
 * 验证手机号
 * @param $phoneNumber
 * @return bool
 */
function isValidPhoneNumber($phoneNumber)
{
    // 中国大陆手机号码的正则表达式
    $pattern = '/^1[3-9]\d{9}$/';

    // 使用 preg_match 函数进行匹配
    if (preg_match($pattern, $phoneNumber)) {
        return true; // 匹配成功，返回 true
    } else {
        return false; // 匹配失败，返回 false
    }
}

/**
 * 格式化人数
 * @param $population
 * @return mixed|string
 */
function formatPopulation($population)
{
    if ($population >= 10000) {
        return round($population / 10000, 1) . "万";
    } else {
        return $population;
    }
}

/**
 * 检测上传图片是否包含有非法代码
 * @param $image
 * @return bool
 */
function checkIllegal($image)
{
    if (file_exists($image)) {
        $resource = fopen($image, 'rb');
        $fileSize = filesize($image);
        fseek($resource, 0);

        if ($fileSize > 512) { // 取头和尾
            $hexCode = bin2hex(fread($resource, 512));
            fseek($resource, $fileSize - 512);
            $hexCode .= bin2hex(fread($resource, 512));
        } else { // 取全部
            $hexCode = bin2hex(fread($resource, $fileSize));
        }

        fclose($resource);
        /* 匹配16进制中的 <% ( ) %> */
        /* 匹配16进制中的 <? ( ) ?> */
        /* 匹配16进制中的 <script | /script> 大小写亦可*/
        if (preg_match("/(3c25)|(3c3f.*?706870)|(3C534352495054)|(2F5343524950543E)|(3C736372697074)|(2F7363726970743E)/is", $hexCode)) {
            return false;
        }
    }

    return true;
}


function write_log($filename, $content) {
    $log_dir = '/www/wwwroot/test.dzyjzj.com/';
    $full_path = $log_dir . $filename;

    // 检查目录是否可写
    if (!is_writable($log_dir)) {
        error_log("日志目录不可写: " . $log_dir);
        return false;
    }

    // 添加时间戳
    $content = "[" . date('Y-m-d H:i:s') . "] " . $content . PHP_EOL;

    // 写入文件
    return file_put_contents($full_path, $content, FILE_APPEND);
}


if (!function_exists('add_seller_log')) {
    /**
     * 记录商家操作日志
     * @param int $seller_id 商户ID
     * @param int $goods_id 商品ID
     * @param int $type 操作类型
     * @param string $content 操作内容
     * @return bool
     */
    function add_seller_log($seller_id, $goods_id,  $type, $content = '', $sku='')
    {
        try {
            // 从配置文件获取操作类型映射
            $typeMap = config('logtype.type', []);

            // 如果没有传入内容，使用配置中的操作类型描述
            if (empty($content) && isset($typeMap[$type])) {
                $content = $typeMap[$type];
            }

            $data = [
                'seller_id' => $seller_id,
                'goods_id' => $goods_id,
                'sku' => $sku,
                'type' => $type,
                'content' => $content,
                'ctime' => date('Y-m-d H:i:s'),
                'is_new' => 1 // 默认未读取
            ];

            $ison = \think\facade\Db::name('seller')->where('id',$seller_id)->value('is_con');

            // 使用Db类插入数据
            if($ison == 0 ){
                return \think\facade\Db::name('seller_log')->insert($data) !== false;
            }else{
                return false;
            }


        } catch (\Exception $e) {
            // 记录错误日志，但不影响主流程
            \think\facade\Log::error('记录商家操作日志失败：' . $e->getMessage());
            return false;
        }
    }
}

if (!function_exists('get_seller_log_type')) {
    /**
     * 获取操作类型映射数组
     * @return array
     */
    function get_seller_log_type()
    {
        return config('logtype.type', []);
    }
}

if (!function_exists('add_goods_log')) {
    /**
     * 按商品 id 记录操作日志（后台/商户端通用）。
     * 自动从 sp_goods 补出 SKU 与所属商户，免去每个调用点各查一遍。
     *
     * @param int|string|array $goodsIds 单个 id、逗号串或 id 数组
     * @param int $type 操作类型（见 config/logtype.php）
     * @param string $content 操作内容，为空时用类型名
     */
    function add_goods_log($goodsIds, int $type, string $content = ''): void
    {
        try {
            $ids = is_array($goodsIds) ? $goodsIds : explode(',', (string) $goodsIds);
            $ids = array_values(array_unique(array_filter(array_map('intval', $ids))));
            if (empty($ids)) {
                return;
            }

            $rows = \think\facade\Db::name('goods')
                ->whereIn('id', $ids)
                ->field('id,seller_id,sku')
                ->select()
                ->toArray();

            foreach ($rows as $row) {
                add_seller_log((int) $row['seller_id'], (int) $row['id'], $type, $content, (string) $row['sku']);
            }
        } catch (\Throwable $e) {
            // 日志失败不能影响主流程
            \think\facade\Log::error('记录商品操作日志失败：' . $e->getMessage());
        }
    }
}
if (!function_exists("webUrl")) {
    /**
     * 规范化网址，自动补全协议前缀，保证可直接复制访问
     */
    function webUrl($url)
    {
        $url = trim($url);
        if ($url === "") {
            return "";
        }
        if (preg_match("#^(https?://|[a-zA-Z][a-zA-Z0-9+.\\-]*://)#i", $url)) {
            return $url;
        }
        return "http://" . $url;
    }
}

if (!function_exists("cateLiveCatePid")) {
    /**
     * 取分类的 pid（0 表示一级分类）。同请求内静态缓存，同一分类只查一次。
     * 返回 null 表示该分类 id 在 sp_goods_cate 中不存在。
     */
    function cateLiveCatePid($cateId)
    {
        static $cache = [];
        $cateId = (int) $cateId;
        if (array_key_exists($cateId, $cache)) {
            return $cache[$cateId];
        }
        try {
            $pid = \think\facade\Db::name('goods_cate')->where('id', $cateId)->value('pid');
        } catch (\Throwable $e) {
            $pid = null;
        }
        return $cache[$cateId] = ($pid === null ? null : (int) $pid);
    }
}
if (!function_exists("cateMemberWhere")) {
    /**
     * 分类成员判定，返回原生 SQL 片段。
     *
     * sp_goods.cate_ids 的集合恒等于 {cate_id, cate_pid}（已对全库 13.2 万行校验：两列都必在
     * cate_ids 内、且 cate_ids 无第三个元素；cate_pid 恒为一级分类，唯一例外见下）。因此按分类筛选改写为：
     *   一级分类（pid=0）→ cate_pid = id OR cate_id = id
     *   非一级分类       → cate_id  = id
     * 一级分类的 OR 分支是为「商品只挂了一级分类」的行（buildGoodsCateIds 对只选一级的分类写
     * cate_id=一级id、cate_pid=0，无子分类的一级分类只能这么选）：只按 cate_pid 查会漏掉这些商品
     * （2026-10-21 实测全库 2,882 件在售，其中连接器 409 有 2,845 件在分类页「消失」）。
     * 两者都是普通 B-Tree 索引（idx_cate_pid / idx_cate），避免 JSON_CONTAINS 无法用索引导致的全表扫描
     * （分类 409 这类一级分类覆盖 10 万+ 商品，原写法单查询约 1.5s，改写后约 0.5s）。
     *
     * 分类 id 不存在或 <= 0 时退回原 JSON_CONTAINS 写法，行为与旧实现完全一致。
     *
     * @param int|string $cateId
     * @param string $alias 表别名（不带点）
     */
    function cateMemberWhere($cateId, $alias = "")
    {
        $cateId = (int) $cateId;
        $prefix = $alias !== "" ? rtrim($alias, ".") . "." : "";
        $pid = cateLiveCatePid($cateId);
        if ($pid === 0) {
            return "(" . $prefix . "cate_pid = " . $cateId . " OR " . $prefix . "cate_id = " . $cateId . ")";
        }
        if ($pid !== null && $pid > 0) {
            return $prefix . "cate_id = " . $cateId;
        }
        return "JSON_CONTAINS(" . $prefix . "cate_ids, '" . $cateId . "')";
    }
}
if (!function_exists("cateMemberWhereIn")) {
    /**
     * 多个分类 id 的成员判定（OR），用于分类 id 集合筛选
     * @param array $cateIds
     * @param string $alias
     */
    function cateMemberWhereIn(array $cateIds, $alias = "")
    {
        $parts = [];
        foreach ($cateIds as $cid) {
            $parts[] = cateMemberWhere($cid, $alias);
        }
        return $parts ? "(" . implode(" OR ", $parts) . ")" : "0";
    }
}
if (!function_exists("buildGoodsCateIds")) {
    /**
     * 由提交的分类结构 [[top]] 或 [[top,leaf]] 生成
     * cate_id(主末级)/cate_pid(主一级)/cate_ids(JSON 全量分类数组，含各叶+其一级)
     */
    function buildGoodsCateIds($cateArr)
    {
        $ids = [];
        $top = 0;
        $leaf = 0;
        foreach ((array) $cateArr as $vo) {
            if (!is_array($vo)) {
                continue;
            }
            if (count($vo) < 2) {
                $top = 0;
                $leaf = (int) $vo[0];
            } else {
                $top = (int) $vo[0];
                $leaf = (int) $vo[1];
            }
            if ($leaf > 0) {
                $ids[] = $leaf;
            }
            if ($top > 0) {
                $ids[] = $top;
            }
        }
        $ids = array_values(array_unique($ids));
        return [
            'cate_id' => $leaf,
            'cate_pid' => $top,
            'cate_ids' => json_encode($ids, JSON_UNESCAPED_SLASHES),
        ];
    }
}
if (!function_exists('goodsCatePath')) {
    /**
     * 商品详情页面包屑的分类路径：一级(cate_pid) → 二级(cate_id)。
     * 口径与旧站 app/index/view/default/goods/detail.html 的 {$cinfo} 一致（旧站同样是一级 + 二级）。
     *
     * @param int $pid sp_goods.cate_pid（一级分类，0 表示商品只挂了一个分类）
     * @param int $cid sp_goods.cate_id（末级分类）
     * @return array [['id'=>409,'name'=>'连接器'], ['id'=>491,'name'=>'HDMI连接器']]
     */
    function goodsCatePath(int $pid, int $cid): array
    {
        $ids = array_values(array_unique(array_filter([$pid, $cid], fn($v) => $v > 0)));
        if (!$ids) {
            return [];
        }
        $names = \app\model\goods\GoodsCate::whereIn('id', $ids)->column('name', 'id');
        $out = [];
        foreach ($ids as $id) {
            if (isset($names[$id])) {
                $out[] = ['id' => (int) $id, 'name' => (string) $names[$id]];
            }
        }
        return $out;
    }
}
if (!function_exists('goodsAttrRows')) {
    /**
     * 商品「参数信息」展示行：**以规格勾选（sp_goods_rule_selected）为主，sp_goods.attrs 补其未覆盖的额外参数**。
     *
     * 规格是逻辑真源、参数展示是它的投影。历史数据（尤其旧站迁过来的商品）只有规格关联、attrs 为空，
     * 按老口径「详情页只读 attrs」就会显示「参数完善中」，明明筛得到却看不到参数。
     *
     * @param array $goodsIds  商品 id 列表
     * @param array $attrsById 可选 [goods_id => attrs 数组]；不传则内部查 sp_goods.attrs
     * @param bool  $withPack  是否由 sp_goods.bzdw（包装单位）派生一行「包装/方式」
     * @param bool  $withBrand 是否由 sp_goods.seller_id（供应商）派生一行「品牌」
     * @return array [goods_id => [['name'=>规格项名, 'value'=>选中值(多个用、连接)], ...]]
     */
    function goodsAttrRows(array $goodsIds, array $attrsById = [], bool $withPack = false, bool $withBrand = false): array
    {
        $goodsIds = array_values(array_unique(array_filter(array_map('intval', $goodsIds))));
        if (!$goodsIds) {
            return [];
        }

        $rows = \think\facade\Db::name('goods_rule_selected')->alias('s')
            ->leftJoin('goods_rule_item i', 'i.id = s.item_id')
            ->leftJoin('goods_rule_option o', 'o.id = s.val_id')
            ->whereIn('s.goods_id', $goodsIds)
            ->field('s.goods_id, i.title, i.sort_order, IF(s.val_name <> "", s.val_name, o.value) AS val_name')
            ->order('i.sort_order asc, i.id asc, s.val_id asc')
            ->select()->toArray();

        // 「包装/方式」由商品字段 bzdw 派生：规格模板里那个同名项全站没人勾过，
        // 而 bzdw（包装单位：编带/管装/托盘…）填了 12.8 万条，参数信息该显示它。
        // 占位值 `--`/`-`/空 视为没填。
        $packById = [];
        if ($withPack) {
            foreach (\think\facade\Db::name('goods')->whereIn('id', $goodsIds)->column('bzdw', 'id') as $gid => $bzdw) {
                $bzdw = trim((string) $bzdw);
                if ($bzdw !== '' && $bzdw !== '--' && $bzdw !== '-') {
                    $packById[(int) $gid] = $bzdw;
                }
            }
        }

        // 「品牌」= 商品所属供应商名（sp_goods.seller_id → sp_seller.name）。
        // 规格模板里那个「品牌」项是品牌名录（全站没有商品勾过它），真源是商品的 seller_id。
        $brandById = [];
        if ($withBrand) {
            $brandRows = \think\facade\Db::name('goods')->alias('g')
                ->leftJoin('seller s', 's.id = g.seller_id')
                ->whereIn('g.id', $goodsIds)
                ->field('g.id, s.name')->select()->toArray();
            foreach ($brandRows as $r) {
                $name = trim((string) $r['name']);
                if ($name !== '') {
                    $brandById[(int) $r['id']] = $name;
                }
            }
        }

        $byTitle = [];
        foreach ($rows as $r) {
            $gid = (int) $r['goods_id'];
            $title = trim((string) $r['title']);
            $val = trim((string) $r['val_name']);
            if ($title === '' || $val === '') {
                continue;
            }
            if (!isset($byTitle[$gid][$title])) {
                $byTitle[$gid][$title] = [];
            }
            if (!in_array($val, $byTitle[$gid][$title], true)) {
                $byTitle[$gid][$title][] = $val;
            }
        }

        if (!$attrsById) {
            $attrsById = [];
            foreach (\think\facade\Db::name('goods')->whereIn('id', $goodsIds)->column('attrs', 'id') as $gid => $at) {
                $attrsById[$gid] = json_decode($at ?? '[]', true) ?: [];
            }
        }

        $out = [];
        foreach ($goodsIds as $gid) {
            $list = [];
            foreach (($byTitle[$gid] ?? []) as $title => $vals) {
                $list[] = ['name' => $title, 'value' => implode('、', $vals)];
            }
            $have = array_column($list, 'name');
            // 规格勾选里没有「品牌」时，用供应商名补一行（真勾了则以勾选值为准，不重复）
            if ($withBrand && isset($brandById[$gid]) && !in_array('品牌', $have, true)) {
                $list[] = ['name' => '品牌', 'value' => $brandById[$gid]];
                $have[] = '品牌';
            }
            // 规格勾选里没有「包装/方式」时，用 bzdw 补一行（真勾了则以勾选值为准，不重复）
            if ($withPack && isset($packById[$gid]) && !in_array('包装/方式', $have, true)) {
                $list[] = ['name' => '包装/方式', 'value' => $packById[$gid]];
                $have[] = '包装/方式';
            }
            foreach (($attrsById[$gid] ?? []) as $a) {
                $n = trim((string) ($a['name'] ?? ''));
                $v = trim((string) ($a['value'] ?? ''));
                if ($n === '' || $v === '' || in_array($n, $have, true)) {
                    continue;
                }
                // attrs 里的「包装/方式」是上次写穿的残留，bzdw 才是这份数据的真源：
                // bzdw 为空就让它消失，有值则上面已按 bzdw 补过，这里不再取旧值
                if ($withPack && $n === '包装/方式') {
                    continue;
                }
                // 「品牌」同理：以商品的供应商（seller_id）为准，attrs 里的旧值是残留
                if ($withBrand && $n === '品牌') {
                    continue;
                }
                $list[] = ['name' => $n, 'value' => $v];
                $have[] = $n;
            }
            $out[$gid] = $list;
        }
        return $out;
    }
}

if (!function_exists('packRuleMap')) {
    /**
     * 「包装/方式」映射缓存（一次装载，长驻脚本也快）：
     *   tplByCid    [分类id => 规格模板id]        （cid→tpl 当前 1:1）
     *   itemByTpl   [规格模板id => 规格项id]      （title = 包装/方式 的项，91+ 个模板各一份）
     *   optByItemVal[规格项id\0值 => 规格值id]    （选项文本就是 编带/管装/托盘…）
     */
    function packRuleMap(): array
    {
        static $map = null;
        if ($map === null) {
            $tplByCid = [];
            foreach (\think\facade\Db::name('goods_rule_tpl')->field('id,cid')->select() as $t) {
                $tplByCid[(int) $t['cid']] = (int) $t['id'];
            }
            $itemByTpl = [];
            foreach (\think\facade\Db::name('goods_rule_item')->where('title', '包装/方式')->field('id,rule_tpl_id')->select() as $i) {
                $itemByTpl[(int) $i['rule_tpl_id']] = (int) $i['id'];
            }
            $optByItemVal = [];
            if ($itemByTpl) {
                foreach (\think\facade\Db::name('goods_rule_option')->whereIn('rule_item_id', array_values($itemByTpl))
                    ->field('id,rule_item_id,value')->select() as $o) {
                    $optByItemVal[(int) $o['rule_item_id'] . "\0" . $o['value']] = (int) $o['id'];
                }
            }
            $map = ['tplByCid' => $tplByCid, 'itemByTpl' => $itemByTpl, 'optByItemVal' => $optByItemVal];
        }
        return $map;
    }
}

if (!function_exists('goodsPackRuleTarget')) {
    /**
     * 商品「包装/方式」在规格勾选表里的落点：['item_id','tpl_id','category_id','val_id','val_name']，解析不出返回 null。
     *
     * 这份数据的真源是 `sp_goods.bzdw`（后台编辑器的「包装单位」下拉）。规格模板里那个「包装/方式」项
     * 选项值就是 编带/管装/托盘/袋装/盒装，与 bzdw 同一套词表；但全站没有商品勾过它（数据都在 bzdw 里），
     * 所以分类页筛选按规格勾选表算时这一栏恒为 0（全灰）。这里把 bzdw 映射成一行规格勾选（镜像）供筛选/计数用。
     *
     * 模板按「主末级分类 cate_id → 主一级分类 cate_pid」依次找，保证 item 落在该商品自己的分类模板链上
     * ——面板统计按「分类链上的模板」取 item 集合，挂到别的分类模板上会统计不到。
     * bzdw 为空/占位(`--`/`-`)/选项表里没有该值（如 卷装/袋/盒/管）时返回 null：该商品包装维度筛不出来。
     */
    function goodsPackRuleTarget(array $goods): ?array
    {
        $bzdw = trim((string) ($goods['bzdw'] ?? ''));
        if ($bzdw === '' || $bzdw === '--' || $bzdw === '-') {
            return null;
        }
        $m = packRuleMap();
        foreach ([(int) ($goods['cate_id'] ?? 0), (int) ($goods['cate_pid'] ?? 0)] as $cid) {
            if ($cid <= 0) {
                continue;
            }
            $tplId = $m['tplByCid'][$cid] ?? 0;
            $itemId = $tplId ? ($m['itemByTpl'][$tplId] ?? 0) : 0;
            $valId = $itemId ? ($m['optByItemVal'][$itemId . "\0" . $bzdw] ?? 0) : 0;
            if ($valId) {
                return [
                    'item_id' => $itemId, 'tpl_id' => $tplId, 'category_id' => $cid,
                    'val_id' => $valId, 'val_name' => $bzdw,
                ];
            }
        }
        return null;
    }
}

if (!function_exists('syncGoodsPackRule')) {
    /**
     * 把商品的 bzdw 同步成一行「包装/方式」规格勾选（镜像，供分类页筛选/计数）。
     * 保存商品时调用（dealOther 写 attrs 之后）；bzdw 解析不出目标时清掉历史行。
     */
    function syncGoodsPackRule(int $goodsId): void
    {
        $goods = \think\facade\Db::name('goods')->where('id', $goodsId)
            ->field('id,cate_id,cate_pid,bzdw')->find();
        if (!$goods) {
            return;
        }
        $itemIds = array_values(packRuleMap()['itemByTpl']);
        if (!$itemIds) {
            return;
        }
        $target = goodsPackRuleTarget($goods);
        if (!$target) {
            \think\facade\Db::name('goods_rule_selected')->where('goods_id', $goodsId)
                ->whereIn('item_id', $itemIds)->delete();
            return;
        }
        $existing = \think\facade\Db::name('goods_rule_selected')->where('goods_id', $goodsId)
            ->where('item_id', $target['item_id'])->find();
        $row = [
            'val_id' => $target['val_id'], 'val_name' => $target['val_name'],
            'tpl_id' => $target['tpl_id'], 'category_id' => $target['category_id'],
        ];
        if ($existing) {
            \think\facade\Db::name('goods_rule_selected')->where('id', $existing['id'])->update($row);
        } else {
            \think\facade\Db::name('goods_rule_selected')->insert(
                array_merge($row, ['goods_id' => $goodsId, 'item_id' => $target['item_id']])
            );
        }
        // 同一商品挂在别的模板「包装/方式」项上的老行清掉，避免同一项两行
        \think\facade\Db::name('goods_rule_selected')->where('goods_id', $goodsId)
            ->whereIn('item_id', $itemIds)->where('item_id', '<>', $target['item_id'])->delete();
    }
}

if (!function_exists('brandOriginNames')) {
    /**
     * 「品牌归属地」的词表：sp_goods.shudi 的取值 → 规格值文本（与规格模板里那三个选项同名）。
     */
    function brandOriginNames(): array
    {
        return [1 => '进口品牌', 2 => '国产品牌', 3 => '台产品牌'];
    }
}

if (!function_exists('brandOriginRuleMap')) {
    /**
     * 「品牌归属地」映射缓存（结构同 packRuleMap）：tplByCid / itemByTpl / optByItemVal，
     * 项标题 = 品牌归属地（立创筛选面重建时建了 91 个模板各一份）。
     */
    function brandOriginRuleMap(): array
    {
        static $map = null;
        if ($map === null) {
            $tplByCid = [];
            foreach (\think\facade\Db::name('goods_rule_tpl')->field('id,cid')->select() as $t) {
                $tplByCid[(int) $t['cid']] = (int) $t['id'];
            }
            $itemByTpl = [];
            foreach (\think\facade\Db::name('goods_rule_item')->where('title', '品牌归属地')->field('id,rule_tpl_id')->select() as $i) {
                $itemByTpl[(int) $i['rule_tpl_id']] = (int) $i['id'];
            }
            $optByItemVal = [];
            if ($itemByTpl) {
                foreach (\think\facade\Db::name('goods_rule_option')->whereIn('rule_item_id', array_values($itemByTpl))
                    ->field('id,rule_item_id,value')->select() as $o) {
                    $optByItemVal[(int) $o['rule_item_id'] . "\0" . $o['value']] = (int) $o['id'];
                }
            }
            $map = ['tplByCid' => $tplByCid, 'itemByTpl' => $itemByTpl, 'optByItemVal' => $optByItemVal];
        }
        return $map;
    }
}

if (!function_exists('goodsBrandOriginTarget')) {
    /**
     * 商品「品牌归属地」在规格勾选表里的落点，解析不出返回 null。
     *
     * 真源是 `sp_goods.shudi`（后台编辑器的「品牌属地」下拉，1/2/3 = 进口品牌/国产品牌/台产品牌），
     * 而分类页面板只统计「该商品分类模板链上的」规格项——所以必须落到商品自己分类的模板上，
     * 挂到别的分类模板上会统计不到。分类模板里没有这个项（或没有该值的选项）时返回 null：
     * 这类商品在这一维度上筛不出来（与「包装/方式」同样的边界）。
     */
    function goodsBrandOriginTarget(array $goods): ?array
    {
        $name = brandOriginNames()[(int) ($goods['shudi'] ?? 0)] ?? '';
        if ($name === '') {
            return null;
        }
        $m = brandOriginRuleMap();
        foreach ([(int) ($goods['cate_id'] ?? 0), (int) ($goods['cate_pid'] ?? 0)] as $cid) {
            if ($cid <= 0) {
                continue;
            }
            $tplId = $m['tplByCid'][$cid] ?? 0;
            $itemId = $tplId ? ($m['itemByTpl'][$tplId] ?? 0) : 0;
            $valId = $itemId ? ($m['optByItemVal'][$itemId . "\0" . $name] ?? 0) : 0;
            if ($valId) {
                return [
                    'item_id' => $itemId, 'tpl_id' => $tplId, 'category_id' => $cid,
                    'val_id' => $valId, 'val_name' => $name,
                ];
            }
        }
        return null;
    }
}

if (!function_exists('syncGoodsBrandOriginRule')) {
    /**
     * 把商品的 shudi 同步成一行「品牌归属地」规格勾选（镜像，供分类页筛选/计数）。
     * 保存商品时调用（dealOther 写 attrs 之后）；解析不出目标时清掉历史行。
     */
    function syncGoodsBrandOriginRule(int $goodsId): void
    {
        $goods = \think\facade\Db::name('goods')->where('id', $goodsId)
            ->field('id,cate_id,cate_pid,shudi')->find();
        if (!$goods) {
            return;
        }
        $itemIds = array_values(brandOriginRuleMap()['itemByTpl']);
        if (!$itemIds) {
            return;
        }
        $target = goodsBrandOriginTarget($goods);
        if (!$target) {
            \think\facade\Db::name('goods_rule_selected')->where('goods_id', $goodsId)
                ->whereIn('item_id', $itemIds)->delete();
            return;
        }
        $existing = \think\facade\Db::name('goods_rule_selected')->where('goods_id', $goodsId)
            ->where('item_id', $target['item_id'])->find();
        $row = [
            'val_id' => $target['val_id'], 'val_name' => $target['val_name'],
            'tpl_id' => $target['tpl_id'], 'category_id' => $target['category_id'],
        ];
        if ($existing) {
            \think\facade\Db::name('goods_rule_selected')->where('id', $existing['id'])->update($row);
        } else {
            \think\facade\Db::name('goods_rule_selected')->insert(
                array_merge($row, ['goods_id' => $goodsId, 'item_id' => $target['item_id']])
            );
        }
        // 同一商品挂在别的模板「品牌归属地」项上的老行清掉，避免同一项两行
        \think\facade\Db::name('goods_rule_selected')->where('goods_id', $goodsId)
            ->whereIn('item_id', $itemIds)->where('item_id', '<>', $target['item_id'])->delete();
    }
}

if (!function_exists('posterFolderName')) {
    /**
     * posterFolderName：把期刊名清洗成可做目录名的字符串
     * 用途：期刊海报按「期刊名称」分目录存放（public/storage/new_poster/<期刊名>/）
     * 规则：去掉路径分隔符与 Windows 非法字符、压空格、去首尾点号；空名兜底「未命名期刊_<id>」，最长 60 字
     */
    function posterFolderName(string $name, int $id = 0): string
    {
        // 去首尾空白，避免目录名带空格
        $name = trim($name);
        // 去掉会破坏路径的字符（含路径分隔符与空字节）
        $name = str_replace(['\\', '/', ':', '*', '?', '"', '<', '>', '|', "\0"], '', $name);
        // 连续空白压成一个空格，方便在 FTP/宝塔里看
        $name = preg_replace('/\s+/u', ' ', $name);
        // 去掉首尾的点与空白（Windows 不允许目录名以点结尾）
        $name = trim($name, " .\t\n\r");
        // 名称为空（或全是非法字符）时用 id 兜底，保证目录唯一可辨
        if ($name === '') {
            $name = '未命名期刊' . ($id > 0 ? '_' . $id : '');
        }
        // 目录名过长在部分文件系统/面板上会有问题，截到 60 字
        if (mb_strlen($name) > 60) {
            $name = mb_substr($name, 0, 60);
        }

        return $name;
    }
}

if (!function_exists('ensurePosterDir')) {
    /**
     * ensurePosterDir：确保某本期刊的海报目录存在，返回目录名
     * 调用方：期刊新增/编辑保存后、海报上传接口（上传前先建目录）
     */
    function ensurePosterDir(string $name, int $id = 0): string
    {
        // 先算目录名
        $folder = posterFolderName($name, $id);
        // 绝对路径：public/storage/new_poster/<目录名>
        $dir = app()->getRootPath() . 'public' . DS . 'storage' . DS . 'new_poster' . DS . $folder;
        // 不存在就建，并发时 mkdir 失败也无所谓（另一方已建）
        if (!is_dir($dir)) {
            @mkdir($dir, 0755, true);
        }

        return $folder;
    }
}
