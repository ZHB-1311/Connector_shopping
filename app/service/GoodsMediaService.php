<?php
// +----------------------------------------------------------------------
// | 商品素材匹配：把 public/storage/public/<型号目录> 下的图片/PDF
// | 按「商品名 ≈ 目录名」实时匹配给商品详情（不改数据库）。
// +----------------------------------------------------------------------
namespace app\service;

class GoodsMediaService
{
    /** 素材根目录（相对 public） */
    protected string $baseDir = 'storage/public';

    /** 目录名列表缓存秒数 */
    protected int $cacheTtl = 600;

    /** 最多返回的图片 / PDF 数量 */
    protected int $maxImages = 24;
    protected int $maxPdfs = 12;

    /**
     * 按商品匹配图片与 PDF
     * @param array $goods 商品数据（至少含 name）
     * @return array{images: array, pdfs: array, dir: string}
     */
    public function matchForGoods(array $goods): array
    {
        $empty = ['images' => [], 'pdfs' => [], 'dir' => ''];
        $name = trim((string) ($goods['name'] ?? ''));
        if ($name === '') {
            return $empty;
        }

        $dirs = $this->listDirs();
        if (empty($dirs)) {
            return $empty;
        }

        $hit = $this->matchDir($name, $dirs);
        if ($hit === null) {
            return $empty;
        }

        $abs = $this->basePath() . DS . $hit;
        if (!is_dir($abs)) {
            return $empty;
        }

        $images = [];
        $pdfs = [];
        $files = @scandir($abs) ?: [];
        foreach ($files as $f) {
            if ($f === '.' || $f === '..') {
                continue;
            }
            $path = $abs . DS . $f;
            if (!is_file($path) || filesize($path) <= 0) {
                continue;
            }
            // 过滤「副本 / 调整」等重复图
            if (preg_match('/副本|调整/u', $f)) {
                continue;
            }
            $ext = strtolower(pathinfo($f, PATHINFO_EXTENSION));
            $url = '/storage/public/' . rawurlencode($hit) . '/' . rawurlencode($f);
            if (in_array($ext, ['jpg', 'jpeg', 'png'], true)) {
                $images[] = ['name' => $f, 'url' => $url];
            } elseif ($ext === 'pdf') {
                $pdfs[] = ['name' => $f, 'url' => $url];
            }
        }

        // 图片排序：产品图 > 工程图 > 其他；PDF 同理
        $rank = function (array $a): int {
            if (mb_strpos($a['name'], '产品图') !== false) return 0;
            if (mb_strpos($a['name'], '工程图') !== false) return 1;
            if (mb_strpos($a['name'], '承认书') !== false) return 2;
            return 3;
        };
        usort($images, fn($a, $b) => $rank($a) <=> $rank($b) ?: strcmp($a['name'], $b['name']));
        usort($pdfs, fn($a, $b) => $rank($a) <=> $rank($b) ?: strcmp($a['name'], $b['name']));

        return [
            'images' => array_slice($images, 0, $this->maxImages),
            'pdfs' => array_slice($pdfs, 0, $this->maxPdfs),
            'dir' => $hit,
        ];
    }

    /**
     * 列出素材根目录下的型号目录（带文件缓存）
     */
    protected function listDirs(): array
    {
        $cacheFile = app()->getRuntimePath() . 'goods_media_dirs.json';
        if (is_file($cacheFile) && (time() - filemtime($cacheFile)) < $this->cacheTtl) {
            $cached = json_decode((string) @file_get_contents($cacheFile), true);
            if (is_array($cached)) {
                return $cached;
            }
        }

        $base = $this->basePath();
        $dirs = [];
        $items = @scandir($base) ?: [];
        foreach ($items as $it) {
            if ($it === '.' || $it === '..') {
                continue;
            }
            if (is_dir($base . DS . $it)) {
                $dirs[] = $it;
            }
        }

        @file_put_contents($cacheFile, json_encode($dirs, JSON_UNESCAPED_UNICODE));
        return $dirs;
    }

    /**
     * 商品名 → 目录名：精确 > 去空格归一化 > 子串（取最长）
     */
    protected function matchDir(string $name, array $dirs): ?string
    {
        if (in_array($name, $dirs, true)) {
            return $name;
        }

        $nn = $this->norm($name);
        if ($nn === '') {
            return null;
        }
        foreach ($dirs as $d) {
            if ($this->norm($d) === $nn) {
                return $d;
            }
        }

        if (mb_strlen($nn) < 6) {
            return null;
        }
        $best = null;
        $bestLen = 0;
        foreach ($dirs as $d) {
            $nd = $this->norm($d);
            if (mb_strlen($nd) < 4) {
                continue;
            }
            if (mb_strpos($nn, $nd) !== false || mb_strpos($nd, $nn) !== false) {
                if (mb_strlen($nd) > $bestLen) {
                    $best = $d;
                    $bestLen = mb_strlen($nd);
                }
            }
        }
        return $best;
    }

    protected function norm(string $s): string
    {
        $s = mb_strtolower(trim($s));
        return (string) preg_replace('/[\s\x{3000}（）()，,、]/u', '', $s);
    }

    protected function basePath(): string
    {
        return app()->getRootPath() . 'public' . DS . str_replace('/', DS, $this->baseDir);
    }
}
