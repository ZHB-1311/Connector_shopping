import { collectPageLeaves, resolveEndpoint } from '@/utils/menu'

// 已注册过的路由 key 集合，避免重复 addRoute
const registered = new Set()

export function resetDynamicRoutes() {
  registered.clear()
}

// 把后端菜单叶子注册为 layout(root) 下的子路由。
// 叶子统一落到通用列表页 ListPage；屏幕描述放进 meta.screen，
// 含后端 auth/component 推导出的列表接口 endpoint。
export function registerMenuRoutes(menu, router) {
  const leaves = collectPageLeaves(menu)
  for (const leaf of leaves) {
    const cleanPath = String(leaf.path).replace(/^\//, '').split('?')[0]
    if (!cleanPath || registered.has(cleanPath)) continue
    const meta = leaf.meta || {}
    registered.add(cleanPath)
    router.addRoute('root', {
      path: cleanPath,
      name: cleanPath.split('/').join('-'),
      component: () => import('@/views/dynamic/ListPage.vue'),
      meta: {
        title: meta.title || String(leaf.name || '').split('/')[0] || cleanPath,
        screen: {
          title: meta.title || String(leaf.name || '').split('/')[0] || cleanPath,
          component: leaf.component,
          auth: leaf.auth,
          endpoint: resolveEndpoint(leaf)
        }
      }
    })
  }
}
