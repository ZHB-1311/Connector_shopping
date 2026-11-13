#!/usr/bin/env python3
# build_overlay.py：把旧站水印 PSD 转成站点用的 fr_watermark.png
#
# 为什么需要预处理：
#   1) PSD 的合成层是「RGB194 + alpha 最大 61/255」，直接给 TCPDF 会淡到看不见
#      ——TCPDF 会先压白底再套 alpha（等于透明作用两次），所以要把颜色写成最终灰、
#      把 alpha 写成覆盖率。
#   2) PSD 里字母带柔化阴影，叠出来发虚。这里对 alpha 做一次「阈值 + 提对比」，
#      把低透明度的阴影裁掉，只留字形本体（默认 t=0.45、增益 1.6，可按需调）。
#
# 用法：
#   python3 build_overlay.py <fr工程图水印.psd 的合成图层.png> <输出.png>
# 说明：PSD 需要先导出合成图（RGBA PNG）；生成后 scp 到服务器同路径并 bump WM_VERSION。
import sys
import numpy as np
from PIL import Image

TARGET_GRAY = 240.0   # 压白底后的目标灰度
SHADOW_CUT = 0.45     # 低于该比例的 alpha 视为阴影，直接裁掉
GAIN = 1.6            # 字形本体的对比增益

src = sys.argv[1]
dst = sys.argv[2]

im = np.asarray(Image.open(src).convert('RGBA')).astype(np.float32)
a = im[..., 3]
denom = max(float(a.max()), 1.0)
x = a / denom

# 裁阴影 + 提对比
cov = np.clip((x - SHADOW_CUT) / (1 - SHADOW_CUT) * GAIN, 0, 1)
# 换算成「目标灰」所需的覆盖率（原图最大压白底 = 255-(255-194)*denom/255）
max_dark = (255.0 - 194.0) * (denom / 255.0)
cov = np.clip(cov * max_dark / (255.0 - TARGET_GRAY), 0, 1)

rgb = np.full(a.shape, int(TARGET_GRAY), dtype=np.uint8)
out = np.dstack([rgb, rgb, rgb, (cov * 255).round().astype(np.uint8)])
Image.fromarray(out, 'RGBA').save(dst)
print('saved', dst, 'alpha max', int(out[..., 3].max()))
