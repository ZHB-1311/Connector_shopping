import { createRouter, createWebHistory } from 'vue-router'
import DefaultLayout from '../layouts/DefaultLayout.vue'

const routes = [
  {
    path: '/',
    component: DefaultLayout,
    children: [
      { path: '', name: 'home', component: () => import('../pages/home/HomePage.vue') },
      { path: 'goods', name: 'goods', component: () => import('../pages/goods/GoodsList.vue') },
      { path: 'goods/:id', name: 'goods-detail', component: () => import('../pages/goods/GoodsDetail.vue') },
      { path: 'replace', name: 'replace', component: () => import('../pages/replace/ReplacementPage.vue') },
      { path: 'supply', name: 'supply', component: () => import('../pages/supply/SupplyPage.vue') },
      { path: 'about', name: 'about', component: () => import('../pages/about/AboutPage.vue') },
      { path: 'purchase', name: 'purchase', component: () => import('../pages/purchase/PurchasePage.vue') },
      { path: 'user', name: 'user-center', component: () => import('../pages/user/UserCenter.vue') },
      { path: 'login', name: 'login', component: () => import('../pages/user/LoginPage.vue') },
    ],
  },
]

const router = createRouter({
  history: createWebHistory('/portal/'),
  routes,
})

export default router
