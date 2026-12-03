# normalize_loco_images：把络盟原图统一成正方形白底，供覆盖商品 first 图使用
# 处理逻辑：先去掉图片自带的纯白/近白边（减少无效留白），再等比缩放到不超出画布，
# 居中贴到正方形白底上。这样卡片 1:1 铺满时不留白、不裁切，商品主体完整可见。
import os
import glob
from PIL import Image, ImageChops

# 源目录：络盟原始图片（只读，不修改）
SRC_DIR = r'C:\Users\Administrator\Desktop\HYC查看\络盟\images'
# 输出目录：归一化结果，单独存放便于整体上传
OUT_DIR = r'C:\Users\Administrator\Desktop\HYC查看\络盟\images_normalized'
# 正方形画布边长（像素）。800 足够卡片与详情页清晰，体积也可控
CANVAS = 800
# 内容区留白：商品缩放到画布的 88%，四周各留 6%，避免贴边显得拥挤
CONTENT_RATIO = 0.88


# trim_white：裁掉图片四周近纯白的边，返回裁后的图像；整张都是白的就原样返回
def trim_white(im, threshold=248, max_ratio=0.45):
    # 转 RGB：统一后面的比较口径（少数 P 模式图也能处理）
    rgb = im.convert('RGB')
    # 以纯白为背景求差异：差异为 0 的地方就是白底
    diff = ImageChops.difference(rgb, Image.new('RGB', rgb.size, (255, 255, 255)))
    # 按像素找非白区域：阈值内的差异视为白，得到是否「有内容」的掩码
    mask = diff.point(lambda v: 255 if v > (255 - threshold) else 0)
    # getbbox 返回非白区域包围盒；没有内容返回 None
    bbox = mask.getbbox()
    if bbox is None:
        return im
    # 计算被裁掉的比例：四周合计超过 max_ratio 就不裁，避免误伤浅色商品
    w, h = rgb.size
    trimmed_w = bbox[2] - bbox[0]
    trimmed_h = bbox[3] - bbox[1]
    removed = 1.0 - (trimmed_w * trimmed_h) / float(w * h)
    if removed > max_ratio:
        return im
    # 外扩 2%，避免裁到边缘阴影
    pad_x = max(1, int(trimmed_w * 0.02))
    pad_y = max(1, int(trimmed_h * 0.02))
    box = (max(0, bbox[0] - pad_x), max(0, bbox[1] - pad_y),
           min(w, bbox[2] + pad_x), min(h, bbox[3] + pad_y))
    return im.crop(box)


# normalize_one：单张图归一化，返回是否成功
def normalize_one(src, dst):
    # 打开原图：RGBA/P 模式转 RGB，白底合成
    im = Image.open(src)
    if im.mode in ('RGBA', 'P', 'LA'):
        im = im.convert('RGBA')
        base = Image.new('RGB', im.size, (255, 255, 255))
        base.paste(im, mask=im.split()[-1])
        im = base
    else:
        im = im.convert('RGB')
    # 先去掉无效白边
    im = trim_white(im)
    # 计算内容区边长，保持正方形
    side = int(CANVAS * CONTENT_RATIO)
    # 等比缩放：长边铺满内容区。小图允许放大（小图放大会略糊，但能让各卡片商品主体大小一致，
    # 视觉整齐更重要；放大用 LANCZOS 并限制在 3 倍以内，避免过度虚化）
    scale = min(side / float(im.size[0]), side / float(im.size[1]))
    scale = min(scale, 3.0)
    # 目标尺寸至少 1 像素
    nw = max(1, int(round(im.size[0] * scale)))
    nh = max(1, int(round(im.size[1] * scale)))
    # 用 LANCZOS 缩放保证质量
    im = im.resize((nw, nh), Image.LANCZOS)
    # 新建正方形白底画布
    canvas = Image.new('RGB', (CANVAS, CANVAS), (255, 255, 255))
    # 居中粘贴
    canvas.paste(im, ((CANVAS - nw) // 2, (CANVAS - nh) // 2))
    # 保存为 JPEG：quality 90 兼顾清晰与体积
    canvas.save(dst, 'JPEG', quality=90, optimize=True, subsampling=0)
    return True


# main：批量处理目录下所有 jpg
def main():
    # 输出目录不存在就建
    if not os.path.isdir(OUT_DIR):
        os.makedirs(OUT_DIR)
    # 取所有 jpg（大小写不敏感由 glob 模式覆盖）
    files = sorted(glob.glob(os.path.join(SRC_DIR, '*.jpg')))
    ok = 0
    fail = []
    # 逐张处理，失败记录但不中断
    for f in files:
        name = os.path.basename(f)
        try:
            normalize_one(f, os.path.join(OUT_DIR, name))
            ok += 1
        except Exception as e:
            fail.append((name, str(e)))
        # 每 50 张报一次进度
        if (ok + len(fail)) % 50 == 0:
            print('  进度', ok + len(fail), '/', len(files))
    # 汇总
    print('完成 成功=%d 失败=%d' % (ok, len(fail)))
    for n, e in fail[:10]:
        print('  FAIL', n, e)


# 作为脚本直接运行时执行
if __name__ == '__main__':
    main()
