// 站点公共数据：分类树 + 站点配置（页头/页脚/客服/热搜等），全局缓存于 useState。
export function useSite() {
  const cates = useState<any[]>('site-cates', () => [])
  const config = useState<any>('site-config', () => ({}))
  const loaded = useState<boolean>('site-loaded', () => false)

  async function load(force = false) {
    if (loaded.value && !force) return
    try {
      const [list, cfg] = await Promise.all([
        apiGet<any[]>('/api/goodsCate/index'),
        apiGet<any>('/api/webCommon/config')
      ])
      cates.value = Array.isArray(list) ? list : []
      config.value = cfg || {}
      loaded.value = true
    } catch {
      /* ignore */
    }
  }

  const topCates = computed(() => cates.value.filter((c) => Number(c.pid) === 0))

  function childrenOf(id: number) {
    return cates.value.filter((c) => Number(c.pid) === Number(id))
  }

  const conf = computed(() => config.value?.conf || {})
  const hotlist = computed(() => config.value?.hotlist || [])
  const links = computed(() => config.value?.links || [])
  const cus = computed(() => config.value?.cus || [])
  const footlist = computed(() => config.value?.footlist || [])
  const top = computed(() => config.value?.top || {})
  const adv = computed(() => config.value?.adv || [])
  const zm = computed(() => config.value?.zm || [])
  const sz = computed(() => config.value?.sz || [])
  const posterCount = computed(() => Number(config.value?.posterCount || 0))
  const type2Cart = computed(() => Number(config.value?.type2Cart || 0))

  return { cates, config, topCates, childrenOf, load, conf, hotlist, links, cus, footlist, top, adv, zm, sz, posterCount, type2Cart }
}
