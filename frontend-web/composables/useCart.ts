// 购物车角标：复用站点配置里的 type1Cart / cartAmount（随登录态变化）。
export function useCart() {
  const { config, load } = useSite()

  const count = computed(() => Number(config.value?.type1Cart || 0))
  const amount = computed(() => Number(config.value?.cartAmount || 0))

  async function refresh() {
    await load(true)
  }

  return { count, amount, refresh }
}
