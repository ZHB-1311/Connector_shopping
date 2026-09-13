import { collectPageLeaves, resolveEndpoint } from '@/utils/menu'
import { customScreens } from '@/screens/customScreens'
import { namedAsyncComponent } from './keepAlive'

// 已注册过的路由 key 集合，避免重复 addRoute
const registered = new Set()

export function resetDynamicRoutes() {
  registered.clear()
}

// 把后端菜单叶子注册为 layout(root) 下的子路由。
// 优先级：若该叶子的 component 在 customScreens 登记了定制页，则用定制源码页；
// 否则回退到通用列表页 ListPage.vue（只读或靠 crudRegistry 的增删改）。
// 屏幕描述放进 meta.screen，含后端 auth/component 推导出的列表接口 endpoint。
export function registerMenuRoutes(menu, router) {
  const leaves = collectPageLeaves(menu)
  for (const leaf of leaves) {
    const cleanPath = String(leaf.path).replace(/^\//, '').split('?')[0]
    if (!cleanPath || registered.has(cleanPath)) continue
    const meta = leaf.meta || {}
    registered.add(cleanPath)

    const customImporter = customScreens[leaf.component] || null
    const inner = customImporter || (() => import('@/views/dynamic/ListPage.vue'))
    const routeName = cleanPath.split('/').join('-')
    const component = namedAsyncComponent(routeName, inner)

    router.addRoute('root', {
      path: cleanPath,
      name: routeName,
      component,
      meta: {
        title: meta.title || String(leaf.name || '').split('/')[0] || cleanPath,
        cacheName: routeName,
        screen: {
          title: meta.title || String(leaf.name || '').split('/')[0] || cleanPath,
          component: leaf.component,
          auth: leaf.auth,
          endpoint: resolveEndpoint(leaf),
          custom: !!customImporter
        }
      }
    })
  }
}
