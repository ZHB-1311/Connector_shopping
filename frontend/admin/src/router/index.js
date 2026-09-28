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

  // 已登录：还原内存态菜单并注册动态路由（仅一次）
  if (token) {
    userStore.hydrate()
    if (userStore.menu.length) {
      registerMenuRoutes(userStore.menu, router)
    }
  }
  return true
})

export default router
