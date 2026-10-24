// 购物车角标：复用站点配置里的 type1Cart / cartAmount（随登录态变化）。
// 加加入购物车统一走这里：未登录跳登录页，成功后刷新角标。
export function useCart() {
  const { config, load } = useSite()
  const { loggedIn } = useAuth()

  const count = computed(() => Number(config.value?.type1Cart || 0))
  const amount = computed(() => Number(config.value?.cartAmount || 0))

  async function refresh() {
    await load(true)
  }

  /** 加入购物车；num 缺省用最小起订量。返回 ok/msg，调用方自行提示。 */
  async function addToCart(goods: any, num?: number): Promise<{ ok: boolean; msg?: string }> {
    if (!loggedIn.value) {
      await navigateTo('/login')
      return { ok: false }
    }
    const n = Number(num ?? goods?.moq ?? 1) || 1
    try {
      await apiPost('/api/cart/add', { goods_id: goods?.id, num: n })
      await refresh()
      return { ok: true }
    } catch (e: any) {
      return { ok: false, msg: e?.message || '加入购物车失败' }
    }
  }

  return { count, amount, refresh, addToCart }
}
