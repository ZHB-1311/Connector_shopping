import { visibleChildren, isPageLeaf, isExternal } from '@/utils/menu'
import { pageRegistry } from '@/screens/pageRegistry'
import Placeholder from '@/views/dynamic/Placeholder.vue'

// 已注册过的路由 path，避免重复 addRoute
const registered = new Set()

export function resetDynamicRoutes() {
  registered.clear()
}

function metaOf(node) {
  const m = node.meta || {}
  return {
    title: m.title || String(node.name || '').split('/')[0] || '',
    icon: m.icon || node.icon || '',
    type: m.type || 'menu'
  }
}

// 把后端菜单叶子注册为 layout(root) 下的子路由。
// - component 命中 pageRegistry 的用真实业务页；
// - 其余落到「建设中」占位页（不再把接口原始字段铺成表格）。
// 返回本次新注册的数量，供路由守卫在深链接首次导航时重定向一次。
export function registerMenuRoutes(menu, router) {
  let added = 0

  const walk = (list, parentTitle) => {
    for (const node of list) {
      const meta = metaOf(node)
      const title = meta.title
      if (isPageLeaf(node) && node.path && !isExternal(node)) {
        const cleanPath = String(node.path).replace(/^\//, '').split('?')[0]
        if (cleanPath && !registered.has(cleanPath) && router.resolve('/' + cleanPath).matched.length === 0) {
          registered.add(cleanPath)
          const page = pageRegistry[node.component]
          router.addRoute('root', {
            path: cleanPath,
            name: 'm-' + cleanPath.split('/').join('-'),
            component: page || Placeholder,
            meta: {
              title,
              group: parentTitle,
              screen: {
                title,
                component: node.component,
                auth: node.auth
              }
            }
          })
          added++
        }
      }
      const kids = visibleChildren(node)
      if (kids.length) walk(kids, title || parentTitle)
    }
  }

  walk(visibleChildren({ children: menu }), '')
  return added
}
