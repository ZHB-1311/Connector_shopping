import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  { path: '/login', name: 'login', component: () => import('./pages/LoginPage.vue'), meta: { public: true } },
  {
    path: '/',
    component: () => import('./layouts/AdminLayout.vue'),
    children: [
      { path: '', redirect: '/dashboard' },
      { path: 'dashboard', name: 'dashboard', component: () => import('./pages/Dashboard.vue') },
      { path: 'goods', name: 'goods', component: () => import('./pages/GoodsList.vue') },
      { path: 'purchase', name: 'purchase', component: () => import('./pages/PurchaseList.vue') },
      { path: 'supply', name: 'supply', component: () => import('./pages/SupplyList.vue') },
    ],
  },
]

const router = createRouter({
  history: createWebHashHistory('/admin/'),
  routes,
})

router.beforeEach((to) => {
  const token = localStorage.getItem('admin_token')
  if (!to.meta.public && !token) {
    return { name: 'login' }
  }
})

export default router
