// toThumb：把本站原图 URL 转成 /img_cache/220/...webp 缩略图地址（与商城前台 JournalService 同一套规则），
// 列表里只下 220px 的 webp（约 10~20KB），整页图片体积大幅下降，卡顿消失。
// 非本站图 / 已是缩略图 / 解析失败 → 原样返回，保证不出现裂图。
const THUMB_W = 220
export function toThumb(url) {
  if (!url || typeof url !== 'string') return url || ''
  try {
    const u = new URL(url, window.location.origin)
    if (!/dzyjzj\.com$/i.test(u.host)) return url            // 只处理本站图片
    if (u.pathname.startsWith('/img_cache/')) return url      // 已是缩略图则不再套
    const path = decodeURIComponent(u.pathname).replace(/\.[^./\\]+$/, '') // 去扩展名
    if (!path) return url
    return `/img_cache/${THUMB_W}${path}.webp`
  } catch (e) {
    return url
  }
}
