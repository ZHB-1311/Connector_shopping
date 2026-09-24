import { createRouter, createWebHashHistory } from 'vue-router'
import { useUserStore } from '@/store/user'
import { registerMenuRoutes } from './dynamic'
import { namedAsyncComponent } from './keepAlive'

const routes = [
  { path: '/login', name: 'login', component: () => import('@/views/login/index.vue') },
  {
    path: '/',
    name: 'root',
    component: () => import('@/layout/index.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'dashboard',
        component: namedAsyncComponent('dashboard', () => import('@/views/dashboard/index.vue')),
        meta: { title: '首页概览', icon: 'Odometer', cacheName: 'dashboard' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

// 全局守卫：校验登录 + 确保后端菜单已还原并注册成动态路由
router.beforeEach((to) => {
  const userStore = useUserStore()
  const token = userStore.token || localStorage.getItem('backend_token')

  // 未登录
  if (to.path !== '/login' && !token) return '/login'
  if (to.path === '/login' && token) return '/'

  // 已登录：还原内存态菜单并注册动态路由（仅一次）
  if (token) {
    userStore.hydrate()
    if (userStore.menu.length) {
      registerMenuRoutes(userStore.menu, router)
      // 动态路由注册后若当前地址仍未匹配（如直接刷新 /#/goods/index），
      // 返回 fullPath 触发重新匹配，否则页面空白。
      // 注意：仅当重新解析后确实能匹配到路由才跳转，避免对
      // 「未注册路径」（隐藏节点/未知地址）反复重定向造成死循环。
      if (to.matched.length === 0) {
        const resolved = router.resolve(to.fullPath)
        if (resolved.matched.length > 0) return to.fullPath
      }
    }
  }
  return true
})

export default router
