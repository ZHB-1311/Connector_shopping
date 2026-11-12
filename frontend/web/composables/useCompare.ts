// 对比快照：加入对比栏那一刻从商品 detail 里抽出的字段，之后详情变动不影响已加入的项
export interface CompareItem {
  id: number
  name: string
  sku: string
  sellerId: number
  brand: string
  image: string
  pdf: string
  cate: string
  pack: string
  desc: string
  attrs: Array<{ name: string; value: string }>
}

// COMPARE_MAX：对比栏最多放 8 个商品（底部两行四列的格子数）
export const COMPARE_MAX = 8

const COMPARE_STORAGE_KEY = 'gd-compare-list'

// useCompare：全局对比栏状态（useState 跨组件共享 + sessionStorage 持久化）
// 整页刷新或新开商品详情页时从 sessionStorage 恢复，已选商品不丢、底部栏直接展示
export function useCompare() {
  const list = useState<CompareItem[]>('gd-compare', () => [])
  if (import.meta.client) {
    // 列表为空时从 sessionStorage 恢复已选商品；JSON 解析失败按空处理
    if (!list.value.length) {
      try {
        const saved = JSON.parse(sessionStorage.getItem(COMPARE_STORAGE_KEY) || '[]')
        if (Array.isArray(saved)) list.value.push(...saved)
      } catch {
        /* 存的是脏数据就当没存过 */
      }
    }
    // 任何增删都写回 sessionStorage，保证跳页/刷新后还在
    watch(
      list,
      (v) => sessionStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(v)),
      { deep: true }
    )
  }
  return list
}

// addCompare：向对比栏追加一个商品；已存在返回 'exists'（不重复加），满了返回 'full'，成功返回 'added'
export function addCompare(item: CompareItem): 'added' | 'exists' | 'full' {
  // 拿到全局数组后按 id 查重，避免同一商品被点多次占多个格子
  const list = useCompare().value
  if (list.some((i) => Number(i.id) === Number(item.id))) return 'exists'
  // 满 8 个就拒绝，提示去对比栏取消一个再加
  if (list.length >= COMPARE_MAX) return 'full'
  list.push(item)
  return 'added'
}

// updateCompare：用最新数据就地覆盖对比栏里同一商品的快照（按 id 找位置）；商品不在栏里就什么都不做
export function updateCompare(item: CompareItem) {
  // 拿到全局对比列表，按 id 定位已存在的那个快照
  const list = useCompare().value
  // 用 Number 兜底：商品 id 可能是字符串也可能是数字，统一转数字再比，避免 2869 与 '2869' 判不中
  const at = list.findIndex((i) => Number(i.id) === Number(item.id))
  // 找不到说明它已被移出对比栏，直接返回，不新增、不报错
  if (at < 0) return
  // 整体替换该位置的快照，封装/描述/图片/参数等字段随之变成最新值
  list[at] = item
}

// removeCompare：按 id 从对比栏移除一个商品（格子上「取消」与对比表头 ✕ 共用）
export function removeCompare(id: number) {
  const list = useCompare().value
  const at = list.findIndex((i) => Number(i.id) === Number(id))
  // 找不到说明已被别处删掉，静默返回即可
  if (at < 0) return
  list.splice(at, 1)
}

// clearCompare：清空对比栏（底部栏「清空所有型号」用）
export function clearCompare() {
  useCompare().value.splice(0)
}

// inCompare：判断某商品是否已在对比栏（按钮高亮/点击提示用）
export function inCompare(id: number): boolean {
  return useCompare().value.some((i) => Number(i.id) === Number(id))
}

const VIS_KEY = 'gd-compare-bar-visible'

// useCompareVisible：对比栏展开/收起开关（默认收起，不自动展开）
// 状态存 sessionStorage：点「对比」=展开、点 ✕=收起，刷新后保持用户上次的显式选择
export function useCompareVisible() {
  const visible = useState<boolean>('gd-compare-bar-visible', () => false)
  if (import.meta.client) {
    // 用 sessionStorage 里的值覆盖 SSR 带来的默认值（没存过视为收起）
    const saved = sessionStorage.getItem(VIS_KEY)
    if (saved !== null) visible.value = saved === '1'
    // 之后任何变化都写回，刷新后不丢
    watch(visible, (v) => sessionStorage.setItem(VIS_KEY, v ? '1' : '0'))
  }
  return visible
}
