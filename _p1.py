import io

p = 'app/admin/service/ProductExchangeService.php'
s = io.open(p, encoding='utf-8').read()

# ---------- 1) resourceOwner：只认子目录，平铺不再回退用文件名前缀 ----------
old = """    /**
     * 资源文件归属哪个商品：
     *   ① 文件在子目录里 → 用**子目录名**（相对所选文件夹的第一段），文件名前缀不参与；
     *   ② 与 Excel 平铺 → 用文件名 `_关键字` 前面的前缀。
     */
    private function resourceOwner(string $relPath, ?array $parsed = null): string
    {
        $rel = str_replace('\\\\', '/', trim($relPath));
        $parts = array_values(array_filter(explode('/', ltrim($rel, '/')), fn ($v) => $v !== '' && $v !== '.'));
        if (count($parts) > 1 && trim($parts[0]) !== '') {
            return trim($parts[0]);
        }
        return (string) ($parsed['sku'] ?? '');
    }"""
assert old in s, 'resourceOwner not found'

new = """    /**
     * 资源文件归属哪个商品：**只看文件所在的子目录名**（相对所选文件夹的第一段，= 商品料号）。
     *
     * 平铺在所选文件夹根下的图片一律不算（返回空串 → 由调用方报错拒绝）：
     * 文件名前缀写什么、写错、不写都不影响归属，归属完全由文件夹决定。
     */
    private function resourceOwner(string $relPath): string
    {
        $rel = str_replace('\\\\', '/', trim($relPath));
        $parts = array_values(array_filter(explode('/', ltrim($rel, '/')), fn ($v) => $v !== '' && $v !== '.'));
        return count($parts) > 1 ? trim($parts[0]) : '';
    }"""
s = s.replace(old, new, 1)

# ---------- 2) storeImportResource：平铺文件明确拒绝 ----------
old = """        $sku = $this->resourceOwner($relPath, $parsed);
        if ($sku === '') {
            throw new \\RuntimeException('认不出这张图属于哪个商品：文件名里没有料号，又不在以料号命名的子文件夹里。'
                . '请把图片放进以商品料号命名的子文件夹（如 批量上传测试123/），或在文件名前面加上料号（如 批量上传测试123_img.jpg）');
        }"""
assert old in s, 'owner error not found'
new = """        $sku = $this->resourceOwner($relPath);
        if ($sku === '') {
            throw new \\RuntimeException('平铺在文件夹里的图片不导入：请新建一个以商品料号命名的子文件夹（如 批量上传测试123/），把图片放进去再导');
        }"""
s = s.replace(old, new, 1)

# ---------- 3) storeImportResource 文档 ----------
old = """     * 资源先落到暂存区""" if False else None
old2 = """        // 归属哪个商品：**优先看文件所在的子目录**（子目录名 = 商品料号），文件名前缀不参与判断；
        // 与 Excel 平铺时才退回用文件名前缀。"""
new2 = """        // 归属哪个商品：**只看文件所在的子目录**（子目录名 = 商品料号）。
        // 文件名前缀可有可无、写错也没关系；平铺在所选文件夹根下的图片不导入。"""
assert old2 in s, 'store comment not found'
s = s.replace(old2, new2, 1)

io.open(p, 'w', encoding='utf-8', newline='\n').write(s)
print('service ok')
