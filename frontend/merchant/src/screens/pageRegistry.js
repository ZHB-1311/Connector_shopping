// 菜单 component → 真实业务页。未登记的菜单落到「建设中」占位页。
// 新增业务页时在这里登记（key = 后端 sp_seller_node.component）。
export const pageRegistry = {
  'index/home': () => import('@/views/home/index.vue'),
  'goods/index': () => import('@/views/goods/index.vue')
}
