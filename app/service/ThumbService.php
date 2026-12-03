<?php

namespace app\service;

use think\facade\Log;

/**
 * 商品列表缩略图（按需生成 + 静态缓存）
 *
 * 背景：列表卡片图区高度只有约 190px，但原图是 935×650 的 JPG（70–100KB/张），
 * 分类页一屏 42 个商品要下 8MB 图片；服务器出口只有约 10Mbps，直接导致页面要 6–8 秒。
 *
 * 对外地址：/storage/thumb/<宽>/<原 /storage 下相对路径>.webp
 *   /storage/watermark_image_cache/product/A/img_1_watermark.jpg
 *     → /storage/thumb/400/watermark_image_cache/product/A/img_1_watermark.jpg.webp
 * 磁盘已存在的由 Apache 直接当静态资源返回；不存在时由 public/.htaccess 重写到
 * index/thumbimg（PATH_INFO=thumbimg），本服务现场缩放成 WebP 后落缓存。
 *
 * 源图以水印缓存图为准（普通用户看到的版本），水印缓存尚未生成时先让 WatermarkService 合成，
 * 因此缩略图同样带水印，不会绕过水印链路。
 */
class ThumbService
{
    /** 对外 URL 前缀（对应 public/storage/thumb） */
    public const URL_PREFIX = '/storage/thumb';

    /** 原图 URL 前缀 */
    public const STORAGE_URL_PREFIX = '/storage';

    /** 默认宽度（列表卡片约 200px 宽，2x 屏取 400） */
    public const DEFAULT_WIDTH = 400;

    /** 允许的宽度范围 */
    private const MIN_WIDTH = 80;
    private const MAX_WIDTH = 1200;

    /** 允许缩放的源文件类型 */
    private static $allowedExt = ['jpg', 'jpeg', 'png', 'gif', 'webp'];

    /** WebP 质量 */
    private static $quality = 82;

    /** 浏览器缓存时长（秒）：30 天。URL 带缩略图内容哈希，内容一变换图地址必变，可放心长缓存 */
    private static $maxAge = 2592000;

    /**
     * 把 /storage 资源地址映射为缩略图地址；非本站 storage 图片原样返回。
     * 幂等：已经是 /storage/thumb/ 地址时不再包装。
     */
    public static function url($url, int $width = self::DEFAULT_WIDTH): string
    {
        $url = (string) $url;
        if ($url === '') {
            return '';
        }
        if (preg_match('#^(https?:)?//#i', $url) || strpos($url, 'data:') === 0) {
            return $url;
        }
        if (strpos($url, self::URL_PREFIX . '/') === 0) {
            return $url;
        }
        if (strpos($url, self::STORAGE_URL_PREFIX . '/') !== 0) {
            return $url;
        }

        // 拆出查询串（版本令牌）只处理路径部分
        $suffix = '';
        $rel = substr($url, strlen(self::STORAGE_URL_PREFIX) + 1);
        if (($pos = strpos($rel, '?')) !== false) {
            $suffix = substr($rel, $pos);
            $rel = substr($rel, 0, $pos);
        }
        if (($pos = strpos($rel, '#')) !== false) {
            $rel = substr($rel, 0, $pos);
        }
        if ($rel === '' || strpos($rel, '..') !== false) {
            return $url;
        }
        $ext = strtolower(pathinfo($rel, PATHINFO_EXTENSION));
        if (!in_array($ext, self::$allowedExt, true)) {
            return $url;
        }

        $width = max(self::MIN_WIDTH, min(self::MAX_WIDTH, $width));
        // 令牌直接用「缩略图文件内容的哈希」：内容一变地址必变，浏览器 30 天强缓存自动失效。
        // 为什么不用 mtime：copy()/rsync 保留时间戳时 mtime 可能不变，会导致地址不变、旧图被继续缓存；
        // 内容哈希没有这个漏洞。哈希按文件大小+mtime 做进程内缓存，避免列表页反复读整文件。
        static $hashCache = [];
        $encodedRel = self::encodePath($rel);
        $thumbPath = self::cachePath($width, $encodedRel . '.webp');
        $stamp = is_file($thumbPath) ? (filesize($thumbPath) . '-' . filemtime($thumbPath)) : '0';
        $cacheKey = $width . '/' . $encodedRel;
        if (!isset($hashCache[$cacheKey]) || $hashCache[$cacheKey][0] !== $stamp) {
            $hash = is_file($thumbPath) ? substr((string) md5_file($thumbPath), 0, 10) : '0';
            $hashCache[$cacheKey] = [$stamp, $hash];
        }
        $suffix .= ($suffix === '' ? '?' : '&') . 'h=' . $hashCache[$cacheKey][1];
        return self::URL_PREFIX . '/' . $width . '/' . $encodedRel . '.webp' . $suffix;
    }

    /**
     * 批量预生成用：确保某张 /storage 图片的缩略图落盘，返回缓存文件绝对路径（失败 null）。
     * 与 serve() 走同一条生成链路，只是不输出，供 CLI 预热脚本调用。
     */
    public static function ensureFile($url, int $width = self::DEFAULT_WIDTH)
    {
        $thumbUrl = self::url($url, $width);
        if ($thumbUrl === '' || strpos($thumbUrl, self::URL_PREFIX . '/') !== 0) {
            return null;
        }
        $path = substr($thumbUrl, strlen(self::URL_PREFIX) + 1);
        if (($pos = strpos($path, '?')) !== false) {
            $path = substr($path, 0, $pos);
        }
        $slash = strpos($path, '/');
        if ($slash === false || strtolower(substr($path, -5)) !== '.webp') {
            return null;
        }
        $w = (int) substr($path, 0, $slash);
        $path = substr($path, $slash + 1);
        $srcRel = substr($path, 0, -5);
        if ($srcRel === '' || strpos($srcRel, '..') !== false) {
            return null;
        }

        $cacheAbs = self::cachePath($w, $path);
        if (is_file($cacheAbs)) {
            return $cacheAbs;
        }
        $srcAbs = self::resolveSource($srcRel);
        if ($srcAbs === null) {
            return null;
        }
        try {
            self::ensureDir(dirname($cacheAbs));
            self::generate($srcAbs, $cacheAbs, $w);
        } catch (\Throwable $e) {
            Log::warning('thumb prewarm failed: ' . $e->getMessage(), ['src' => $srcAbs, 'w' => $w]);
            return null;
        }
        return is_file($cacheAbs) ? $cacheAbs : null;
    }

    /**
     * 处理 /storage/thumb/<宽>/<相对路径>.webp 请求（$rel 为 URL_PREFIX 之后的部分）。
     */
    public static function serve(string $rel): void
    {
        $rel = ltrim(str_replace('\\', '/', $rel), '/');
        if (($pos = strpos($rel, '?')) !== false) {
            $rel = substr($rel, 0, $pos);
        }
        if ($rel === '' || strpos($rel, '..') !== false) {
            self::abort404();
        }

        // 第一段是宽度
        $slash = strpos($rel, '/');
        if ($slash === false) {
            self::abort404();
        }
        $width = (int) substr($rel, 0, $slash);
        $path = substr($rel, $slash + 1);
        $width = max(self::MIN_WIDTH, min(self::MAX_WIDTH, $width));

        // 必须以 .webp 结尾；去掉后就是源相对路径
        if (strlen($path) <= 5 || strtolower(substr($path, -5)) !== '.webp') {
            self::abort404();
        }
        $srcRel = substr($path, 0, -5);
        if ($srcRel === '' || strpos($srcRel, '..') !== false) {
            self::abort404();
        }

        $cacheAbs = self::cachePath($width, $path);
        // 缓存存在且不比源图旧就直接输出；比源图旧说明源图被换过（换图脚本没清干净/手工覆盖），
        // 此时必须重建，否则页面会一直显示旧图 —— 这是「图片换了页面不变」最常见的根因。
        if (is_file($cacheAbs)) {
            $srcAbsForCheck = self::resolveSource($srcRel);
            $stale = $srcAbsForCheck !== null && @filemtime($srcAbsForCheck) > @filemtime($cacheAbs);
            if (!$stale) {
                self::output($cacheAbs);
            }
        }

        $srcAbs = self::resolveSource($srcRel);
        if ($srcAbs === null) {
            // 源图不存在：老数据/已删除商品图（日志里已有大量 404），直接 404
            self::abort404();
        }

        @set_time_limit(60);

        try {
            self::ensureDir(dirname($cacheAbs));
            self::generate($srcAbs, $cacheAbs, $width);
        } catch (\Throwable $e) {
            Log::warning('thumb generate failed: ' . $e->getMessage(), ['src' => $srcAbs, 'w' => $width]);
            // 生成失败（GD 不支持的色彩空间/损坏文件等）→ 302 到原图，保证页面不裂
            self::redirectToSource($srcRel);
        }

        self::output($cacheAbs);
    }

    /**
     * 源图绝对路径；水印缓存图缺失时先触发水印合成。
     * @return string|null
     */
    private static function resolveSource(string $srcRel)
    {
        $abs = self::storagePath($srcRel);
        if (is_file($abs)) {
            return $abs;
        }

        // 水印缓存图尚未生成：交给 WatermarkService 现合成（同时保证缩略图带水印）
        $wmPrefix = 'watermark_image_cache/';
        // 后台「水印设置」关闭图片水印时不再触发合成，直接退到原图（关着就不该再产生缓存文件）
        if (strpos($srcRel, $wmPrefix) === 0 && WatermarkService::switchOpen('image')) {
            // 缓存名带 _watermark 后缀，WatermarkService::ensureCacheFile() 收的是「原图」相对路径
            $origRel = preg_replace('/_watermark(\.[^.]+)?$/i', '$1', substr($srcRel, strlen($wmPrefix)));
            $made = WatermarkService::ensureCacheFile($origRel);
            if ($made !== null && is_file($made)) {
                return $made;
            }
            // 水印缓存不可用 → 退回原图（优先保证不裂图）
            $origAbs = self::storagePath($origRel);
            return is_file($origAbs) ? $origAbs : null;
        }

        return null;
    }

    private static function generate(string $srcAbs, string $cacheAbs, int $width): void
    {
        $data = @file_get_contents($srcAbs);
        if ($data === false || $data === '') {
            throw new \RuntimeException('read failed: ' . $srcAbs);
        }
        $src = @imagecreatefromstring($data);
        if (!$src) {
            throw new \RuntimeException('decode failed: ' . $srcAbs);
        }

        try {
            $origW = imagesx($src);
            $origH = imagesy($src);
            if ($origW < 1 || $origH < 1) {
                throw new \RuntimeException('bad size: ' . $srcAbs);
            }
            // 不放大：原图比目标窄时按原宽输出
            $newW = min($width, $origW);
            $newH = max(1, (int) round($origH * $newW / $origW));

            $dst = imagecreatetruecolor($newW, $newH);
            if (!$dst) {
                throw new \RuntimeException('alloc failed: ' . $newW . 'x' . $newH);
            }
            // 保留透明通道（PNG/GIF/WebP 素材）
            imagealphablending($dst, false);
            imagesavealpha($dst, true);
            imagefill($dst, 0, 0, imagecolorallocatealpha($dst, 0, 0, 0, 127));

            imagecopyresampled($dst, $src, 0, 0, 0, 0, $newW, $newH, $origW, $origH);

            $tmp = $cacheAbs . '.tmp' . getmypid();
            if (!@imagewebp($dst, $tmp, self::$quality)) {
                throw new \RuntimeException('webp encode failed: ' . $srcAbs);
            }
            imagedestroy($dst);

            if (!@rename($tmp, $cacheAbs)) {
                copy($tmp, $cacheAbs);
                @unlink($tmp);
            }
        } finally {
            imagedestroy($src);
        }
    }

    private static function cachePath(int $width, string $relPath): string
    {
        return self::rootPath() . '/storage/thumb/' . $width . '/' . $relPath;
    }

    private static function storagePath(string $rel): string
    {
        return self::rootPath() . '/storage/' . $rel;
    }

    private static function rootPath(): string
    {
        return rtrim(app()->getRootPath(), '/\\') . '/public';
    }

    private static function ensureDir(string $dir): void
    {
        if (!is_dir($dir)) {
            mkdir($dir, 0755, true);
        }
    }

    /** 路径百分号编码：保留 `/`、字母数字与已是 %xx 的序列（与 WatermarkService::encodePath 同规则） */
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

    private static function redirectToSource(string $srcRel): void
    {
        $target = self::STORAGE_URL_PREFIX . '/' . self::encodePath($srcRel);
        header('Location: ' . $target, true, 302);
        exit;
    }

    private static function output(string $file): void
    {
        if (!is_file($file)) {
            self::abort404();
        }
        header('Content-Type: image/webp');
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
