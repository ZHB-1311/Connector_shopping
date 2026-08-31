// 图片路径归一化：相对路径补全生产域名基址
// 后端图片实际存储于 www.dzyjzj.com，本地/其他环境需统一指向该基址
const IMG_BASE = 'https://www.dzyjzj.com'

export function imgUrl(src) {
  if (!src) return ''
  if (typeof src === 'object' && src !== null) src = Array.isArray(src) ? src[0] : src.img
  if (typeof src !== 'string') return ''
  if (/^https?:\/\//i.test(src)) return src
  if (src.startsWith('/')) return IMG_BASE + src
  return IMG_BASE + '/' + src
}

// slider_image 可能是字符串 / JSON串 / 数组，统一转成完整图片数组
export function parseImages(sliderImage) {
  let arr = sliderImage
  if (typeof sliderImage === 'string') {
    try {
      arr = JSON.parse(sliderImage)
    } catch {
      arr = [sliderImage]
    }
  }
  if (!Array.isArray(arr)) arr = arr ? [arr] : []
  return arr.map(imgUrl).filter(Boolean)
}
