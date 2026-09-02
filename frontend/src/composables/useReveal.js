// 滚动显现：元素进入视口时添加 .reveal-visible
// 兼容异步渲染（列表数据加载后）的元素：用 MutationObserver 监听新增的 .reveal
import { onMounted, onUnmounted } from 'vue'

export function useReveal() {
  let io = null
  let mo = null

  const observeExisting = (root = document) => {
    if (!io) return
    root.querySelectorAll('.reveal:not(.reveal-visible)').forEach((el) => io.observe(el))
  }

  onMounted(() => {
    // 浏览器不支持时直接全部显示，避免内容永久不可见
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.reveal').forEach((el) => el.classList.add('reveal-visible'))
      return
    }

    io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-visible')
            io.unobserve(entry.target)
          }
        })
      },
      // threshold 必须为 0：高于 0 时，高度超过视口数倍的元素（长列表/整块 section）
      // 永远达不到该可见比例，会停留在 opacity:0，表现为「页面空白、点击没反应」
      { threshold: 0, rootMargin: '0px 0px -5% 0px' }
    )
    observeExisting()

    // 异步加载（如接口返回后渲染的列表）新增的 .reveal 元素也能被观测，
    // 否则它们会停留在 opacity:0 而不可见
    mo = new MutationObserver((mutations) => {
      let need = false
      for (const m of mutations) {
        m.addedNodes.forEach((n) => {
          if (n.nodeType === 1 && (n.classList?.contains('reveal') || n.querySelector?.('.reveal'))) {
            need = true
          }
        })
      }
      if (need) observeExisting()
    })
    mo.observe(document.body, { childList: true, subtree: true })
  })

  onUnmounted(() => {
    io && io.disconnect()
    mo && mo.disconnect()
  })

  return { observe: observeExisting }
}
