// 元素进入视口检测
import { onMounted, onUnmounted, ref } from 'vue'

export function useInView(options = { threshold: 0.3 }) {
  const el = ref(null)
  const isVisible = ref(false)
  let observer = null

  onMounted(() => {
    if (!el.value) return
    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          isVisible.value = true
          observer.disconnect()
        }
      })
    }, options)
    observer.observe(el.value)
  })

  onUnmounted(() => observer && observer.disconnect())

  return { el, isVisible }
}
