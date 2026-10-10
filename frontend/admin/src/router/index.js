import { createRouter, createWebHashHistory } from 'vue-router'
import { useUserStore } from '@/store/user'
import { registerMenuRoutes } from './dynamic'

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
        component: () => import('@/views/dashboard/index.vue'),
        meta: { title: '首页概览', icon: 'Odometer' }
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

  // 已登录：还原内存态菜单并注册动态路由（新增的会被 addRoute 去重）
  if (token) {
    userStore.hydrate()
    if (userStore.menu.length) {
      const added = registerMenuRoutes(userStore.menu, router)
      // 刷新 / 直达深链接时，本次导航在动态路由注册之前就已解析成「无匹配」，
      // 此时直接 return true 不会重新解析，<router-view> 会渲染空白。
      // 仅当本次确实新注册了路由、且当前目标没匹配到任何路由时，重定向一次让它重新匹配
      // （added 为 0 时不再重定向，避免死循环）。
      if (added > 0 && !to.matched.length) {
        return { path: to.path, query: to.query, hash: to.hash, replace: true }
      }
    }
  }
  return true
})

export default router
