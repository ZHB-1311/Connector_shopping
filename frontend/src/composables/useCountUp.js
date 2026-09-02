// 数字滚动动画：isVisible 为 true 时从 0 计数到目标值
import { onUnmounted, ref, watch } from 'vue'

export function useCountUp(target, { duration = 1600, decimals = 0 } = {}) {
  const display = ref(0)
  let raf = null

  const run = () => {
    const start = performance.now()
    const step = (now) => {
      const p = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - p, 3)
      display.value = (target * eased).toFixed(decimals)
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
  }

  const stop = () => raf && cancelAnimationFrame(raf)

  watch(
    () => target,
    () => {
      display.value = 0
      stop()
    },
    { immediate: true }
  )

  const start = () => {
    stop()
    display.value = 0
    run()
  }

  onUnmounted(stop)

  return { display, start }
}
