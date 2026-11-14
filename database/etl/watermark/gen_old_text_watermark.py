# -*- coding: utf-8 -*-
"""
gen_old_text_watermark.py —— 用旧站 PDF 水印逻辑生成一张等价的 PNG 水印图

对应旧站代码 D:\repos\dzyjzj.com\app\admin\service\GoodsService.php::addPdfWatermark()（批量导入 ImportService 同款）：
  SetFont('stsongstdlight', 'B', 60) → STSong-Light 无粗体变体，TCPDF 实际按常规字重渲染（B 是摆设）
  SetTextColor(200,200,200) + SetAlpha(0.3) → 文字灰度 200、不透明度 30%
  Rotate(45, 页面中心) + Text(0, 页高/2) → 文字沿「过页面中心的 45° 上斜对角线」排布，
      起笔点在左边缘（x=0）、基线过垂直中点，视觉上从左下往右上（↗）

本脚本把上述矢量文字渲染等价成一张「整页大小、透明底」的水印 PNG，
另出一张白底预览图便于直接查看印在纸上的效果。

用法：
  python gen_old_text_watermark.py                 # 默认 A4 竖版 200DPI，输出到脚本所在目录
  python gen_old_text_watermark.py --w-pt 841.89 --h-pt 595.28   # 横版（A4 landscape）
"""
import argparse
from PIL import Image, ImageDraw, ImageFont

# 旧站 Text() 的原文（两遍域名、中间恰好两个空格，勿改成一个）
TEXT_DEFAULT = 'WWW.DZYJZJ.COM  WWW.DZYJZJ.COM'


# pt2px：把 PDF 的 pt 单位换算成像素（1pt = 1/72 英寸，按输出 DPI 放大）
def pt2px(pt, dpi):
    return pt * dpi / 72.0


# build：按旧站几何关系合成一整页的水印图层（RGBA 透明底）
def build(width_pt, height_pt, dpi, text, font_path, opacity, gray):
    # 画布尺寸 = 页面 pt 尺寸 × DPI 比例
    W = int(round(pt2px(width_pt, dpi)))
    H = int(round(pt2px(height_pt, dpi)))
    # 全透明底，水印文字画在独立图层上再旋转，避免白底混入
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    # 60pt 字号与旧站 SetFont 一致；SimSun 近似 STSong-Light 的宋体拉丁字形
    # 旧站的 'B' 对 CID 字体不生效（无粗体变体、无描边），所以这里也不加粗
    font = ImageFont.truetype(font_path, int(round(pt2px(60, dpi))))
    # SetAlpha(0.3) 换算成 0~255 的像素 alpha
    alpha = int(round(255 * opacity))
    # TCPDF Text(0, 页高/2)：起笔点在左边缘、基线在垂直中点；
    # anchor='ls' 表示 x=文字左端、y=基线，与 TCPDF 的 Text() 语义一致
    draw.text((0, H / 2.0), text, font=font, fill=(gray, gray, gray, alpha), anchor='ls')
    # Rotate(45, 页面中心)：绕中心逆时针转 45°，水平基线变成「过中心的 45° 上斜线」，
    # 起笔点 (0, H/2) 随之落到左下区域，整行文字 ↗ 贯穿页面（与 fr_watermark.png 实测方向一致）
    return layer.rotate(45, resample=Image.BICUBIC, center=(W / 2.0, H / 2.0))


def main():
    ap = argparse.ArgumentParser()
    # 页面尺寸按 PDF pt 给（A4 = 595.28 x 841.89 pt），横版传 841.89 / 595.28
    ap.add_argument('--w-pt', type=float, default=595.28)
    ap.add_argument('--h-pt', type=float, default=841.89)
    # 输出分辨率：200DPI 时 A4 竖版约 1654x2339，够打印也够屏显
    ap.add_argument('--dpi', type=int, default=200)
    ap.add_argument('--text', default=TEXT_DEFAULT)
    ap.add_argument('--alpha', type=float, default=0.3, help='不透明度 0~1，对应旧站 SetAlpha')
    ap.add_argument('--gray', type=int, default=200, help='文字灰度，对应旧站 SetTextColor')
    ap.add_argument('--font', default='C:/Windows/Fonts/simsun.ttc')
    ap.add_argument('--out', default='old_text_watermark_a4p.png')
    ap.add_argument('--preview', default='old_text_watermark_a4p_preview.png')
    args = ap.parse_args()

    wm = build(args.w_pt, args.h_pt, args.dpi, args.text, args.font, args.alpha, args.gray)
    # 成品：透明底 RGBA，可整页叠加到 PDF/图片上
    wm.save(args.out)
    # 白底预览：按 alpha 预乘贴到白纸上，模拟真实印刷效果
    bg = Image.new('RGB', wm.size, (255, 255, 255))
    bg.paste(wm, mask=wm.split()[3])
    bg.save(args.preview)
    print('watermark:', args.out, wm.size)
    print('preview  :', args.preview)


if __name__ == '__main__':
    main()
