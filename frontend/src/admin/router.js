import { createRouter, createWebHashHistory } from 'vue-router'

// 模块化路由：modules/ 下每个业务模块提供页面组件
const routes = [
  { path: '/login', name: 'login', component: () => import('./modules/system/LoginPage.vue'), meta: { public: true } },
  {
    path: '/',
    component: () => import('./layouts/AdminLayout.vue'),
    children: [
      { path: '', redirect: '/dashboard' },
      { path: 'dashboard', name: 'dashboard', component: () => import('./modules/dashboard/Dashboard.vue') },
      { path: 'goods', name: 'goods', component: () => import('./modules/goods/GoodsList.vue') },
      { path: 'purchase', name: 'purchase', component: () => import('./modules/purchase/PurchaseList.vue') },
      { path: 'supply', name: 'supply', component: () => import('./modules/supply/SupplyList.vue') },
      { path: 'crud/:key', name: 'crud', component: () => import('./modules/crud/CrudPage.vue') },
      { path: 'order', name: 'order', component: () => import('./modules/order/OrderList.vue') },
      { path: 'refund', name: 'refund', component: () => import('./modules/refund/RefundList.vue') },
      { path: 'finance', name: 'finance', component: () => import('./modules/finance/FinanceList.vue') },
      { path: 'user', name: 'user', component: () => import('./modules/user/UserList.vue') },
      { path: 'seller', name: 'seller', component: () => import('./modules/seller/SellerList.vue') },
      { path: 'content', name: 'content', component: () => import('./modules/content/ContentList.vue') },
      { path: 'system', name: 'system', component: () => import('./modules/system/SystemList.vue') },
      { path: 'plugin', name: 'plugin', component: () => import('./modules/system/PluginList.vue') },
      { path: 'chat', name: 'chat', component: () => import('./modules/system/ChatList.vue') },
      { path: 'log', name: 'log', component: () => import('./modules/system/SystemLog.vue') },
      { path: 'goods-import', name: 'goods-import', component: () => import('./modules/goods/GoodsImport.vue') },
      { path: 'logistics', name: 'logistics', component: () => import('./modules/logistics/LogisticsList.vue') },
      { path: 'journal', name: 'journal', component: () => import('./modules/content/JournalList.vue') },
      { path: 'quality', name: 'quality', component: () => import('./modules/goods/QualityList.vue') },
      { path: 'goodsadv', name: 'goodsadv', component: () => import('./modules/goods/GoodsAdvList.vue') },
      { path: 'message', name: 'message', component: () => import('./modules/content/MessageList.vue') },
      { path: 'sitemap', name: 'sitemap', component: () => import('./modules/content/SitemapList.vue') },
      { path: 'attachment', name: 'attachment', component: () => import('./modules/content/AttachmentList.vue') },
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
