<?php

namespace app\service;

use think\facade\Log;
use think\Image;
use TCPDF;
use setasign\Fpdi\Tcpdf\Fpdi;

/**
 * 商品图/PDF 实时水印
 *
 * 思路：对外地址统一使用 /storage/watermark_image_cache/<原 /storage 下的相对路径>。
 * 该目录下磁盘已存在的文件由 Apache 直接当静态资源返回；不存在的由 .htaccess
 * 重写到 index/apiImg/watermark，由本服务现场「读原图 → 打水印 → 落缓存 → 输出」。
 * 因此存量商品无需预先批量重算，只对真正被访问的图片/PDF 生成一次。
 *
 * 命名：缓存文件一律为 <name>_watermark.<ext>（图片、PDF 都加后缀），便于和源目录里的
 * 原文件区分；serve() 会把该后缀去掉后找原图，未加后缀的旧缓存地址 301 到新命名。
 *
 * 只映射「普通用户可见」的字段（列表主图 logoimg、水印版 PDF epdf）；管理员侧的
 * 原图字段（slider_image / ppdf）保持原样，沿用旧站「管理员看无水印原图」的口径。
 */
class WatermarkService
{
    /** 对外缓存 URL 前缀（对应 public/storage/watermark_image_cache） */
    public const CACHE_URL_PREFIX = '/storage/watermark_image_cache';

    /** 原图 URL 前缀 */
    public const STORAGE_URL_PREFIX = '/storage';

    /** 水印算法版本：并入缓存地址的版本令牌，算法变更时改它即可让浏览器放弃旧缓存 */
    public const WM_VERSION = '-w10';

    /**
     * shuiyin.png 图案自身的平铺晶格基向量（单位 px，由图案中水印单元位点测得）。
     * 铺满整图时按这两个向量在所有格点处叠加素材。
     */
    private static $tileV1 = [200, -116];
    private static $tileV2 = [185, 90];

    /** 允许打水印的类型 */
    private static $allowedExt = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'pdf'];

    /** 浏览器缓存时长（秒） */
    private static $maxAge = 2592000; // 30 天

    /** PDF 超过该字节数直接回退原文件（避免逐页重绘超时/爆内存） */
    private static $pdfMaxBytes = 20971520; // 20MB

    /** ghostscript 可执行文件；存在则 PDF 优先走它（能读压缩交叉引用表/多数加密的 PDF） */
    private static $gsBinary = '/usr/bin/gs';

    /**
     * 把原始 /storage 地址映射为水印缓存地址；非本站 storage 资源原样返回。
     * 幂等：已经是缓存地址、或已是水印副本（*_watermark.*）时不再包装，避免二次打水印。
     */
    public static function mapUrl($url)
    {
        $url = (string) $url;
        if ($url === '') {
            return '';
        }
        // 已经是缓存地址（logoimg 现在就存这个）→ 路径原样，但按原图 mtime 重算版本令牌：
        // 令牌不能写死在库里，否则换图后浏览器会一直吃 30 天强缓存里的旧图。
        if (strpos($url, self::CACHE_URL_PREFIX . '/') === 0) {
            return self::refreshCacheUrl($url);
        }
        // 绝对 URL / data URI → 原样
        if (preg_match('#^(https?:)?//#i', $url) || strpos($url, 'data:') === 0) {
            return $url;
        }
        if (strpos($url, self::STORAGE_URL_PREFIX . '/') !== 0) {
            return $url;
        }

        // 拆出查询串 / 片段，只对路径部分做映射
        $suffix = '';
        $rel = ltrim(substr($url, strlen(self::STORAGE_URL_PREFIX)), '/');
        foreach (['?', '#'] as $mark) {
            if (($pos = strpos($rel, $mark)) !== false) {
                $suffix = substr($rel, $pos) . $suffix;
                $rel = substr($rel, 0, $pos);
            }
        }

        if (!self::isWatermarkable($rel)) {
            return $url;
        }

        return self::cacheUrlFor($url) . $suffix . self::versionToken($rel);
    }

    /**
     * 源地址 → 水印缓存地址（**不含版本令牌**）；不可映射时返回空串。
     * 写库时用它（logoimg 直接存缓存地址，见 GoodsService::archiveGoodsImages），
     * 读取时统一走 mapUrl() 补上版本令牌，避免把 mtime 写死进数据库。
     */
    public static function cacheUrlFor($url): string
    {
        $url = (string) $url;
        if ($url === '' || preg_match('#^(https?:)?//#i', $url) || strpos($url, 'data:') === 0) {
            return '';
        }
        if (strpos($url, self::STORAGE_URL_PREFIX . '/') !== 0) {
            return '';
        }
        $rel = ltrim(substr($url, strlen(self::STORAGE_URL_PREFIX)), '/');
        foreach (['?', '#'] as $mark) {
            if (($pos = strpos($rel, $mark)) !== false) {
                $rel = substr($rel, 0, $pos);
            }
        }
        if (!self::isWatermarkable($rel)) {
            return '';
        }
        return self::CACHE_URL_PREFIX . '/' . self::encodePath(self::watermarkName($rel));
    }

    /** 能否映射到水印缓存：/storage 下的图片/PDF，且不是缓存地址或已带水印后缀的副本 */
    private static function isWatermarkable(string $rel): bool
    {
        if ($rel === '' || strpos($rel, '..') !== false) {
            return false;
        }
        if (strpos($rel, self::STORAGE_URL_PREFIX . '/') === 0) {
            return false;
        }
        $ext = strtolower(pathinfo($rel, PATHINFO_EXTENSION));
        if (!in_array($ext, self::$allowedExt, true)) {
            return false;
        }
        // 已是水印副本 → 不再包装
        return strpos(basename($rel), '_watermark') === false;
    }

    /**
     * 版本令牌：取原图 mtime。原图被替换（例如缩略图升级为高清图）后地址随之变化，
     * 客户端不会继续命中 30 天强缓存里的旧图；服务端按同一路径出图（查询串会被忽略）。
     */
    private static function versionToken(string $rel): string
    {
        $ver = @filemtime(self::sourcePath(rawurldecode($rel)));
        return $ver ? '?v=' . $ver . self::WM_VERSION : '';
    }

    /**
     * 缓存地址 → 按原图 mtime 重算版本令牌（路径与编码保持不变，丢掉旧令牌/片段）。
     */
    private static function refreshCacheUrl(string $url): string
    {
        $path = substr($url, strlen(self::CACHE_URL_PREFIX) + 1);
        foreach (['?', '#'] as $mark) {
            if (($pos = strpos($path, $mark)) !== false) {
                $path = substr($path, 0, $pos);
            }
        }
        // 缓存名带 _watermark 后缀，剥掉后才是原图相对路径（可能被百分号编码）
        $srcRel = self::stripWatermarkName(rawurldecode($path));
        // 存量 logoimg 可能带裸 `+` / 裸 `%`（SKU 含 + 或 % 的商品），统一按 URL 规范编码输出；
        // encodePath 对已是 `%xx` 的序列幂等，不会二次编码。
        $base = self::CACHE_URL_PREFIX . '/' . self::encodePath($path);
        $ver = @filemtime(self::sourcePath($srcRel));
        return $ver ? $base . '?v=' . $ver . self::WM_VERSION : $base;
    }

    /**
     * 在原图相对路径的文件名后插入 _watermark：
     * product/303254/datasheet.pdf → product/303254/datasheet_watermark.pdf
     */
    private static function watermarkName(string $rel): string
    {
        [$dir, $base, $ext] = self::splitRel($rel);
        $name = $base . '_watermark' . ($ext !== '' ? '.' . $ext : '');
        return $dir === '' ? $name : $dir . '/' . $name;
    }

    /**
     * 反过来：按缓存名（可能带 _watermark 后缀）还原原图相对路径。
     * 不带后缀时原样返回。
     */
    private static function stripWatermarkName(string $rel): string
    {
        $suffix = '_watermark';
        [$dir, $base, $ext] = self::splitRel($rel);
        if (strlen($base) <= strlen($suffix) || substr($base, -strlen($suffix)) !== $suffix) {
            return $rel;
        }
        $name = substr($base, 0, -strlen($suffix)) . ($ext !== '' ? '.' . $ext : '');
        return $dir === '' ? $name : $dir . '/' . $name;
    }

    /** [目录, 去扩展名的文件名, 扩展名] */
    private static function splitRel(string $rel): array
    {
        $dir = strpos($rel, '/') !== false ? rtrim(dirname($rel), '/') : '';
        return [$dir, pathinfo($rel, PATHINFO_FILENAME), pathinfo($rel, PATHINFO_EXTENSION)];
    }

    /**
     * 路径百分号编码：空格/非 ASCII/其他不安全字符按字节转 %XX，
     * 保留 `/` 与已是合法 `%xx` 的序列（避免二次编码成 %25xx）。
     * 字面量的 `%`（如 SKU `...PA66+30%`，后面不是两位十六进制）必须编码成 %25——
     * 裸 `%` 出现在 URL 路径里会被 Apache 直接判 400。
     * `+` 不进白名单——路径里的 `+` 虽合法，但经 urldecode 语义的下游会被当成空格，
     * 统一编码成 %2B 最稳（服务端 rawurldecode 会还原）。
     */
    private static function encodePath(string $path): string
    {
        return preg_replace_callback(
            '/%(?![0-9A-Fa-f]{2})|[^A-Za-z0-9\-_.~!$&\'()*,;=:@\/%]/',
            static function ($m) {
                return $m[0][0] === '%' ? '%25' : rawurlencode($m[0]);
            },
            $path
        );
    }

    /**
     * 处理可能是 JSON 字符串 / 数组 / 纯字符串的字段值，递归映射。
     */
    public static function mapValue($value)
    {
        if (is_array($value)) {
            foreach ($value as $k => $v) {
                $value[$k] = self::mapValue($v);
            }
            return $value;
        }
        if (is_string($value) && $value !== '' && $value[0] === '[') {
            $arr = json_decode($value, true);
            if (is_array($arr)) {
                return json_encode(self::mapValue($arr), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
            }
        }
        return self::mapUrl($value);
    }

    /**
     * 缓存文件绝对路径
     */
    public static function cachePath(string $rel): string
    {
        return self::rootPath() . '/storage/watermark_image_cache/' . $rel;
    }

    /**
     * 原图绝对路径
     */
    public static function sourcePath(string $rel): string
    {
        return self::rootPath() . '/storage/' . $rel;
    }

    private static function rootPath(): string
    {
        return rtrim(app()->getRootPath(), '/\\') . '/public';
    }

    private static function shuiyinPath(): string
    {
        return self::rootPath() . '/statics/home/default/image/shuiyin.png';
    }

    /**
     * 合成并输出。$rel 为 /storage/ 下的相对路径（如 product/2929/img_1.jpg）。
     */
    public static function serve(string $rel): void
    {
        $rel = ltrim(str_replace('\\', '/', $rel), '/');
        // 去掉可能附带的前缀/查询串，防目录穿越
        if (($pos = strpos($rel, '?')) !== false) {
            $rel = substr($rel, 0, $pos);
        }
        if ($rel === '' || strpos($rel, '..') !== false || strpos($rel, self::STORAGE_URL_PREFIX . '/') === 0) {
            self::abort404();
        }

        $cacheAbs  = self::cachePath($rel);
        // 缓存名可能是 <name>_watermark.<ext>（PDF）；原图用去掉后缀的名字
        $sourceRel = $rel;
        if (!is_file(self::sourcePath($sourceRel))) {
            $stripped = self::stripWatermarkName($rel);
            if ($stripped !== $rel) {
                $sourceRel = $stripped;
            }
        }
        $sourceAbs = self::sourcePath($sourceRel);

        // PDF/大图合成可能较慢（ghostscript 逐页重绘），放宽脚本时限
        @set_time_limit(180);

        // 命中缓存 → 直接输出
        if (is_file($cacheAbs)) {
            self::output($cacheAbs);
        }

        // 旧地址（未带 _watermark 后缀）：301 到新命名，避免在缓存里重建未加后缀的副本
        // （这些响应带 30 天强缓存，旧页面/浏览器可能仍持有旧地址）
        if (in_array(strtolower(pathinfo($rel, PATHINFO_EXTENSION)), self::$allowedExt, true)
            && stripos(basename($rel), '_watermark') === false
            && is_file(self::sourcePath($rel))) {
            header('Location: ' . self::CACHE_URL_PREFIX . '/' . self::encodePath(self::watermarkName($rel)), true, 301);
            exit;
        }

        // 原图不存在 → 404（前端有 onerror 兜底）
        if (!is_file($sourceAbs)) {
            Log::warning('watermark source missing: ' . $sourceAbs);
            self::abort404();
        }

        try {
            self::ensureDir(dirname($cacheAbs));
            self::generate($sourceAbs, $cacheAbs);
        } catch (\Throwable $e) {
            // 生成失败（如 PDF 免费解析器不支持压缩/加密格式）：
            // 回退为「原文件复制进缓存」，让后续请求走静态返回，避免每次下载都重复解析并刷日志。
            // 装了可用的 PDF 工具后，清空 watermark_image_cache 即可重新生成。
            Log::warning('watermark generate failed, fallback to original: ' . $e->getMessage(), ['rel' => $rel]);
            try {
                self::ensureDir(dirname($cacheAbs));
                copy($sourceAbs, $cacheAbs);
            } catch (\Throwable $e2) {
                self::output($sourceAbs);
            }
        }

        self::output($cacheAbs);
    }

    /**
     * 确保某张原图的水印缓存文件存在（只落盘、不输出），返回缓存文件绝对路径。
     * 源图不存在时返回 null。供 ThumbService 生成缩略图前调用——缩略图要基于带水印的版本，
     * 否则列表页会绕过水印链路露出无水印原图。
     */
    public static function ensureCacheFile(string $rel)
    {
        $rel = ltrim(str_replace('\\', '/', $rel), '/');
        if ($rel === '' || strpos($rel, '..') !== false || strpos($rel, self::STORAGE_URL_PREFIX . '/') === 0) {
            return null;
        }
        $rel = rawurldecode($rel);
        $cacheAbs = self::cachePath(self::watermarkName($rel));
        if (is_file($cacheAbs)) {
            return $cacheAbs;
        }
        $sourceAbs = self::sourcePath($rel);
        if (!is_file($sourceAbs)) {
            return null;
        }

        @set_time_limit(180);
        try {
            self::ensureDir(dirname($cacheAbs));
            self::generate($sourceAbs, $cacheAbs);
        } catch (\Throwable $e) {
            Log::warning('watermark generate failed (ensureCacheFile): ' . $e->getMessage(), ['rel' => $rel]);
            try {
                self::ensureDir(dirname($cacheAbs));
                copy($sourceAbs, $cacheAbs);
            } catch (\Throwable $e2) {
                return $sourceAbs;
            }
        }
        return is_file($cacheAbs) ? $cacheAbs : $sourceAbs;
    }

    /**
     * 生成水印文件到 $cacheAbs
     */
    private static function generate(string $sourceAbs, string $cacheAbs): void
    {
        $ext = strtolower(pathinfo($sourceAbs, PATHINFO_EXTENSION));
        $tmp = $cacheAbs . '.tmp' . getmypid();

        try {
            if (in_array($ext, ['jpg', 'jpeg', 'png', 'gif'], true)) {
                self::watermarkImage($sourceAbs, $tmp);
            } elseif ($ext === 'pdf') {
                // 超大 PDF 逐页重绘既慢又可能超内存/超时，直接走回退（缓存原文件）
                if (filesize($sourceAbs) > self::$pdfMaxBytes) {
                    throw new \RuntimeException('PDF 过大，跳过水印: ' . filesize($sourceAbs));
                }
                self::pdfWatermark($sourceAbs, $tmp);
            } elseif ($ext === 'webp') {
                // think-image 对 webp 支持取决于 GD 版本，失败则退回原图
                if (is_file(self::shuiyinPath())) {
                    self::watermarkImage($sourceAbs, $tmp);
                } else {
                    copy($sourceAbs, $tmp);
                }
            } else {
                copy($sourceAbs, $tmp);
            }

            // 原子落位
            if (!@rename($tmp, $cacheAbs)) {
                copy($tmp, $cacheAbs);
                @unlink($tmp);
            }
        } catch (\Throwable $e) {
            if (is_file($tmp)) {
                @unlink($tmp);
            }
            throw $e;
        }
    }

    /**
     * 给图片打水印：先把 shuiyin.png 按晶格铺满成「与图等大」的水印版，再交给 think-image 合成。
     *
     * 为什么不能直接 Image::water(shuiyin)：water() 默认把水印贴到右下角，
     * 只有当原图恰为 935×650（= shuiyin.png 尺寸）时才刚好铺满整图；其它尺寸（如立创 1320×1320）
     * 只会覆盖右下角一块。铺满后再贴，任意尺寸都得到与旧站一致的满幅平铺效果。
     */
    private static function watermarkImage(string $sourceAbs, string $outputPath): void
    {
        $size = @getimagesize($sourceAbs);
        if (!$size || $size[0] < 1 || $size[1] < 1) {
            throw new \RuntimeException('无法读取图片尺寸: ' . $sourceAbs);
        }
        $w = (int) $size[0];
        $h = (int) $size[1];

        // 统一走「左上角对齐的晶格平铺」：旧站的水印图案以图片左上角为原点铺满，
        // 若用 water() 默认贴右下角，小图（如 480×394）只能看到素材右下的一个窗口，
        // 晶格原点相对图片错位，表现为「水印偏了」。buildTiledOverlay 从 (0,0) 起铺，
        // 任意尺寸都与旧站图案对齐。
        $overlay = self::buildTiledOverlay($w, $h);
        try {
            Image::open($sourceAbs)->water($overlay)->save($outputPath);
        } finally {
            @unlink($overlay);
        }
    }

    /**
     * 生成与目标图等尺寸的「铺满水印」PNG 临时文件：在所有晶格点处平铺 shuiyin.png。
     * 返回临时文件绝对路径（调用方负责 unlink）。
     *
     * 关键：必须用「直接覆盖」（`imagealphablending=false`）而不是正常叠加。GD 的 over 混合
     * 会把每张瓦片的透明度累加到饱和（一张瓦片覆盖约 15 个晶格单元，叠十几张整幅就糊成一片）；
     * 直接覆盖则是后画的瓦片整体覆盖先画的，每像素最终只保留一张瓦片的内容 → 透明度回到素材
     * 原生强度（≈0.35），且覆盖均匀。瓦片顺序按 (m,n) 简单递增，实测分块覆盖率 8–13% 均匀。
     */
    private static function buildTiledOverlay(int $w, int $h): string
    {
        $shuiyin = self::shuiyinPath();
        if (!is_file($shuiyin)) {
            throw new \RuntimeException('水印素材缺失: ' . $shuiyin);
        }
        $wm = @imagecreatefrompng($shuiyin);
        if (!$wm) {
            throw new \RuntimeException('水印素材无法读取: ' . $shuiyin);
        }
        $ww = imagesx($wm);
        $wh = imagesy($wm);

        [$dx1, $dy1] = self::$tileV1;
        [$dx2, $dy2] = self::$tileV2;

        $overlay = imagecreatetruecolor($w, $h);
        if (!$overlay) {                             // 超大图分配失败 → 走 serve() 的回退（缓存原图）
            throw new \RuntimeException("水印画布分配失败: {$w}x{$h}");
        }
        imagesavealpha($overlay, true);
        imagealphablending($overlay, false);         // 直接覆盖，避免透明度累加饱和
        imagefill($overlay, 0, 0, imagecolorallocatealpha($overlay, 0, 0, 0, 127));

        // 瓦片锚点须落在 [-ww, w] × [-wh, h]；由向量跨度反推 m/n 上界即可覆盖
        $lim = (int) ceil(max(($w + $ww) / (abs($dx1) + abs($dx2)), ($h + $wh) / (abs($dy1) + abs($dy2)))) + 2;
        for ($m = -$lim; $m <= $lim; $m++) {
            for ($n = -$lim; $n <= $lim; $n++) {
                $px = $m * $dx1 + $n * $dx2;
                $py = $m * $dy1 + $n * $dy2;
                if ($px + $ww <= 0 || $px >= $w || $py + $wh <= 0 || $py >= $h) {
                    continue;
                }
                imagecopy($overlay, $wm, $px, $py, 0, 0, $ww, $wh);
            }
        }
        imagedestroy($wm);

        $tmp = tempnam(sys_get_temp_dir(), 'wmov');   // 内容判定类型，无需 .png 后缀
        imagepng($overlay, $tmp);
        imagedestroy($overlay);
        return $tmp;
    }

    /**
     * PDF 打水印：优先 ghostscript（能读压缩交叉引用表/多数加密的 PDF，覆盖 FPDI 免费版读不了的），
     * ghostscript 不可用或失败时退回 FPDI+TCPDF（与后台 addPdfWatermark 一致）。
     */
    private static function pdfWatermark(string $sourceAbs, string $outputPath): void
    {
        // 注：本站 php-fpm 的 disable_functions 禁掉了 exec 等进程函数、且 open_basedir 不含
        // /usr/bin，所以这里正常走不到（function_exists('exec') 为 false）。无法同步用 gs 的
        // PDF 由运行时回退（缓存原文件）标记，再由 root 定时任务 database/etl/watermark_pdf_gs.sh
        // 用 ghostscript 补成水印版；若将来放开了 exec，此分支会自动生效。
        if (function_exists('exec') && @is_executable(self::$gsBinary)) {
            try {
                self::pdfWatermarkByGs($sourceAbs, $outputPath);
                if (is_file($outputPath) && filesize($outputPath) > 0) {
                    return;
                }
                Log::warning('ghostscript 未产出文件，改用 FPDI');
            } catch (\Throwable $e) {
                Log::warning('ghostscript 水印失败，改用 FPDI: ' . $e->getMessage());
                if (is_file($outputPath)) {
                    @unlink($outputPath);
                }
            }
        }
        self::pdfWatermarkByFpdi($sourceAbs, $outputPath);
    }

    /**
     * 用 ghostscript 逐页叠加 45° 平铺灰色文字水印（pdfwrite 保持矢量/清晰度）
     *
     * 复刻旧站观感：60pt 字 + 行距 150pt 的平铺斜线（行距/字号是从旧站页面图上量得的：
     * 垂直间距约 380px @2.5px/pt ≈ 152pt，字号 60pt）。
     * PostScript 没有透明度——旧站是「RGB(200) + 透明」压白底后约 226 灰（0.89），
     * 这里用 setgray 近似；字体只能用 Helvetica-Bold（gs 侧没有宋体），
     * 所以这条分支只能做到近似，基准是 FPDI 分支的逐像素复刻。
     */
    private static function pdfWatermarkByGs(string $sourceAbs, string $outputPath): void
    {
        $ps = '<< /BeginPage { gsave 0.89 setgray '
            . '/s currentpagedevice /PageSize get 1 get 842 div def '
            . '/Helvetica-Bold findfont 60 s mul scalefont setfont '
            . 'currentpagedevice /PageSize get aload pop 2 div exch 2 div exch translate '
            . '45 rotate '
            . '-800 s mul 190 s mul 800 s mul { /yy exch def -1100 s mul yy moveto '
            . '(W W W . D Z Y J Z J . C O M   W W W . D Z Y J Z J . C O M) show } for '
            . 'grestore } bind >> setpagedevice';

        $cmd = escapeshellarg(self::$gsBinary)
            . ' -q -dNOPAUSE -dBATCH -dSAFER -dAutoRotatePages=/None'
            . ' -sDEVICE=pdfwrite'
            . ' -sOutputFile=' . escapeshellarg($outputPath)
            . ' -c ' . escapeshellarg($ps)
            . ' -f ' . escapeshellarg($sourceAbs) . ' 2>&1';

        $output = [];
        $code = 0;
        exec($cmd, $output, $code);

        if ($code !== 0 || !is_file($outputPath) || filesize($outputPath) === 0) {
            throw new \RuntimeException('ghostscript 退出码 ' . $code . '：' . implode(' | ', array_slice($output, -3)));
        }
    }

    /**
     * 用 FPDI+TCPDF 叠 45° 平铺灰色水印
     *
     * 观感对齐旧站页面上的水印（满页平铺、不是单条斜线）：60pt stsongstdlight 粗体、
     * 灰度 RGB(200)、行距 150pt、45° 平铺铺满整页。字号与行距是从旧站页面图量得的
     * （垂直间距约 380px，图 2105px 宽对应 A4 横向 842pt ≈ 2.5px/pt → 约 152pt）。
     */
    private static function pdfWatermarkByFpdi(string $sourceAbs, string $outputPath): void
    {
        $pdf = new Fpdi();
        $pdf->setPrintHeader(false);
        $pdf->setPrintFooter(false);

        $pageCount = $pdf->setSourceFile($sourceAbs);

        for ($pageNo = 1; $pageNo <= $pageCount; $pageNo++) {
            $templateId = $pdf->importPage($pageNo);
            $size = $pdf->getTemplateSize($templateId);

            $orientation = $size['width'] > $size['height'] ? 'L' : 'P';
            $pdf->AddPage($orientation, [$size['width'], $size['height']]);
            $pdf->useTemplate($templateId, 0, 0, $size['width'], $size['height'], true);

            // 用核心字体 helvetica（gs 侧也只有 Helvetica，两边才能长得一模一样）；
            // 参数来自旧站水印 PSD（fr工程图水印.psd，1871x1323 = A4 横向）：小写 www.dzyjzj.com、
            // 非粗体 30pt、字距很开、RGB(194) + 24% 透明、斜向 18°、平行线间距约 120pt
            $pdf->SetFont('helvetica', '', 30);
            $pdf->SetTextColor(194, 194, 194);
            $pdf->SetAlpha(0.5);

            $x = $size['width'] / 2;
            $y = $size['height'] / 2;
            $diag = sqrt($size['width'] * $size['width'] + $size['height'] * $size['height']);

            // 绕页面中心旋转 18° 后竖向平铺：每 120pt 一行，行起点从「中心 - 对角线」开始，
            // 字符串按对角线长度重复够次数，保证整页铺满、四角都盖到
            $pdf->Rotate(18, $x, $y);
            $unit = 'w w w . d z y j z j . c o m   ';
            $unitW = $pdf->GetStringWidth($unit);
            $str = str_repeat($unit, (int) ceil($diag * 1.4 / max($unitW, 1)));
            for ($off = -$diag; $off <= $diag; $off += 120) {
                $pdf->Text($x - $diag, $y + $off, $str);
            }
            $pdf->Rotate(0);
        }

        $pdf->Output($outputPath, 'F');
    }

    private static function ensureDir(string $dir): void
    {
        if (!is_dir($dir)) {
            mkdir($dir, 0755, true);
        }
    }

    private static function output(string $file): void
    {
        if (!is_file($file)) {
            self::abort404();
        }
        $mime = function_exists('mime_content_type') ? (mime_content_type($file) ?: 'application/octet-stream') : 'application/octet-stream';
        header('Content-Type: ' . $mime);
        header('Content-Length: ' . filesize($file));
        header('Cache-Control: public, max-age=' . self::$maxAge);
        readfile($file);
        exit;
    }

    private static function abort404(): void
    {
        http_response_code(404);
        exit;
    }
}
