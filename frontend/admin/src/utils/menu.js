// 把后端登录返回的菜单树转换为「侧边栏结构」与「可动态注册的路由叶子」。
// 后端菜单节点结构（实测）：
//   { id, pid, name:'菜单标题/component', auth, path, icon, hidden:1|2, meta:{title,icon,type:'menu'|'iframe',hidden}, component, children[] }
// 约定：hidden===1 表示不展示的操作路由（新增/编辑等弹窗页），隐藏；余下作为可见菜单。

// 可见性：隐藏操作路由。容器节点（有 children 且无 component）作为子菜单分组。
export function visibleChildren(node) {
  if (!node || !Array.isArray(node.children)) return []
  return node.children.filter((c) => Number(c.hidden) !== 1 && !(c.meta && c.meta.hidden === true))
}

// 后端 sp_admin_node.icon 为空的菜单，按标题兜底一个 Element Plus 图标，
// 避免侧边栏这些条目「有文字没图标」。图标名需存在于 @element-plus/icons-vue。
const titleIconFallback = {
  平台参数: 'Tools',
  期刊分类: 'Collection',
  海报列表: 'Picture',
  期刊列表: 'Reading',
  BOM管理: 'Memo',
  报价单管理: 'Tickets',
  信息单管理: 'List',
  用户管理: 'User',
  商户类目: 'List',
  分销员: 'User',
  主题风格: 'Brush',
  管理员管理: 'UserFilled',
  短信设置: 'ChatDotRound'
}

function getMeta(node) {
  const m = node.meta || {}
  const title = m.title || String(node.name || '').split('/')[0] || ''
  return {
    title,
    icon: m.icon || node.icon || titleIconFallback[title] || '',
    type: m.type || 'menu'
  }
}

// 是否为「真实页面」叶子：有 component 且是菜单（非 iframe/外链）
export function isPageLeaf(node) {
  const t = getMeta(node).type
  if (t === 'iframe') return false
  if (node.component && String(node.component).trim() !== '') return true
  return false
}

// 是否是外链/iframe（点击应新开标签，而非前端路由）
export function isExternal(node) {
  const p = String(node.path || '')
  const t = getMeta(node).type
  if (t === 'iframe') return true
  return /^https?:\/\//.test(p)
}

// 由 auth / component 推导后台接口地址：
//   auth:'goods/index' -> '/admin/goods/index'
//   auth:'addons/census/admin.census/goods' -> '/addons/census/admin.census/goods'
//   auth 为空 -> 由 component 'goods/index' 兜底 '/admin/goods/index'
export function resolveEndpoint(node) {
  const auth = String(node.auth || '').trim()
  if (auth) {
    if (/^addons\//.test(auth)) return '/' + auth.replace(/^addons\//, 'addons/')
    if (!/^\//.test(auth)) return '/admin/' + auth
    return auth
  }
  const comp = String(node.component || '').trim().replace(/^\//, '')
  if (comp) return '/admin/' + comp.split('?')[0]
  return ''
}

// 递归拉平出「可注册为动态路由」的页面叶子，供 addRoute 使用。
// 注意：这里**不过滤 hidden**——hidden=1 的节点只是不出现在侧边栏，但仍需可路由访问
// （旧后台即如此：hidden 仅控制菜单展示）。侧边栏展示由 buildMenuTree 单独过滤。
export function collectPageLeaves(nodes) {
  const out = []
  const walk = (list) => {
    for (const n of list) {
      if (isPageLeaf(n) && n.path && !isExternal(n)) {
        out.push(n)
      }
      if (n.children && n.children.length) walk(n.children)
    }
  }
  walk(nodes)
  return out
}

// 组装 el-menu 需要的结构：{ title, icon, path?, external, isGroup, children:[] }
// 只保留可见节点；容器成为分组（递归）。
export function buildMenuTree(nodes) {
  const build = (list) =>
    list
      .map((n) => {
        const { title, icon } = getMeta(n)
        const kids = build(visibleChildren(n))
        const hasPage = isPageLeaf(n)
        const isGroup = !hasPage && kids.length > 0
        const node = { title, icon, path: n.path || '', external: isExternal(n), isGroup }
        if (hasPage) node.isPage = true
        if (kids.length) node.children = kids
        return node
      })
      .filter((n) => n.isGroup || n.isPage || (n.children && n.children.length))
  return build(nodes)
}
