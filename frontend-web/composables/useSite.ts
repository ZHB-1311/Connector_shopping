// 站点公共数据：分类树、导航等（全局缓存于 useState，SSR 首屏一次加载）。
export function useSite() {
  const cates = useState<any[]>('site-cates', () => [])
  const loaded = useState<boolean>('site-loaded', () => false)

  async function load(force = false) {
    if (loaded.value && !force) return
    try {
      const list = await apiGet<any[]>('/api/goodsCate/index')
      cates.value = Array.isArray(list) ? list : []
      loaded.value = true
    } catch {
      /* ignore */
    }
  }

  const topCates = computed(() => cates.value.filter((c) => Number(c.pid) === 0))

  function childrenOf(id: number) {
    return cates.value.filter((c) => Number(c.pid) === Number(id))
  }

  return { cates, topCates, childrenOf, load }
}
