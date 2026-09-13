// 购物车角标
export function useCart() {
  const count = useState<number>('cart-count', () => 0)

  async function refresh() {
    try {
      const n = await apiGet<any>('/api/index/cartNum')
      count.value = Number(n) || 0
    } catch {
      count.value = 0
    }
  }

  return { count, refresh }
}
