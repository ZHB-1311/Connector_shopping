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

// useCompare：全局对比栏状态（useState 跨组件共享，页面内所有楼层与底部栏读写同一份数组）
export function useCompare() {
  return useState<CompareItem[]>('gd-compare', () => [])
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
