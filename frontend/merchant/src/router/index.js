import { createRouter, createWebHashHistory } from 'vue-router'
import { useUserStore } from '@/store/user'
import { registerMenuRoutes } from './dynamic'

const routes = [
  { path: '/login', name: 'login', component: () => import('@/views/login/index.vue') },
  {
    path: '/',
    name: 'root',
    component: () => import('@/layout/index.vue'),
    redirect: '/index/home',
    children: [
      {
        path: 'index/home',
        name: 'home',
        component: () => import('@/views/home/index.vue'),
        meta: { title: '首页预览', group: '首页' }
      },
      {
        path: 'goods/index',
        name: 'goods-index',
        component: () => import('@/views/goods/index.vue'),
        meta: { title: '商品管理', group: '商品' }
      },
      {
        path: 'goods/add',
        name: 'goods-add',
        component: () => import('@/views/goods/edit.vue'),
        meta: { title: '添加商品', group: '商品' }
      },
      {
        path: 'goods/edit',
        name: 'goods-edit',
        component: () => import('@/views/goods/edit.vue'),
        meta: { title: '编辑商品', group: '商品' }
      }
    ]
  },
  { path: '/:pathMatch(.*)*', name: 'not-found', redirect: '/index/home' }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

// 全局守卫：校验登录 + 还原菜单并注册动态路由。
// 深链接/刷新时首次导航发生在动态路由注册之前，会解析成「无匹配」→ 空白；
// 注册完若本次确有新增且当前路由未匹配，重定向一次让 router 重新解析。
router.beforeEach((to) => {
  const userStore = useUserStore()
  const token = userStore.token || localStorage.getItem('admin_token')

  if (to.path !== '/login' && !token) return '/login'
  if (to.path === '/login' && token) return '/'

  if (token) {
    userStore.hydrate()
    if (userStore.menu.length) {
      const added = registerMenuRoutes(userStore.menu, router)
      if (added > 0 && !to.matched.length) {
        return { path: to.path, query: to.query, hash: to.hash, replace: true }
      }
    }
  }
  return true
})

export default router
