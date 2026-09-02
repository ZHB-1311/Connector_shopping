import { createRouter, createWebHistory } from 'vue-router'
import DefaultLayout from '../layouts/DefaultLayout.vue'

// 模块化路由：modules/ 下每个业务模块提供页面组件
const routes = [
  {
    path: '/',
    component: DefaultLayout,
    children: [
      { path: '', name: 'home', component: () => import('../modules/home/index.vue') },
      { path: 'goods', name: 'goods', component: () => import('../modules/goods/GoodsList.vue') },
      { path: 'goods/:id', name: 'goods-detail', component: () => import('../modules/goods/GoodsDetail.vue') },
      { path: 'replace', name: 'replace', component: () => import('../modules/replace/ReplacementPage.vue') },
      { path: 'supply', name: 'supply', component: () => import('../modules/supply/SupplyPage.vue') },
      { path: 'about', name: 'about', component: () => import('../modules/about/AboutPage.vue') },
      { path: 'purchase', name: 'purchase', component: () => import('../modules/purchase/PurchasePage.vue') },
      { path: 'coupon', name: 'coupon', component: () => import('../modules/coupon/CouponPage.vue') },
      { path: 'integral', name: 'integral', component: () => import('../modules/integral/IntegralPage.vue') },
      { path: 'seckill', name: 'seckill', component: () => import('../modules/seckill/SeckillPage.vue') },
      { path: 'store', name: 'store', component: () => import('../modules/store/StorePage.vue') },
      { path: 'journal', name: 'journal', component: () => import('../modules/journal/JournalPage.vue') },
      { path: 'journal/:id', name: 'journal-detail', component: () => import('../modules/journal/JournalDetailPage.vue') },
      { path: 'brand', name: 'brand', component: () => import('../modules/brand/BrandPage.vue') },
      { path: 'brand/:id', name: 'brand-detail', component: () => import('../modules/brand/BrandDetailPage.vue') },
      { path: 'bom', name: 'bom', component: () => import('../modules/bom/BomPage.vue') },
      { path: 'message', name: 'message', component: () => import('../modules/message/MessagePage.vue') },
      { path: 'message/:id', name: 'message-detail', component: () => import('../modules/message/MessageDetailPage.vue') },
      { path: 'quotation', name: 'quotation', component: () => import('../modules/quotation/QuotationPage.vue') },
      { path: 'quotation/create', name: 'quotation-create', component: () => import('../modules/quotation/QuotationCreatePage.vue') },
      { path: 'quotation/:id', name: 'quotation-detail', component: () => import('../modules/quotation/QuotationDetailPage.vue') },
      { path: 'user', name: 'user-center', component: () => import('../modules/user/UserCenter.vue') },
      { path: 'user/orders', name: 'user-orders', component: () => import('../modules/user/OrderListPage.vue') },
      { path: 'user/orders/:id', name: 'user-order-detail', component: () => import('../modules/user/OrderDetailPage.vue') },
      { path: 'user/address', name: 'user-address', component: () => import('../modules/user/AddressPage.vue') },
      { path: 'user/collect', name: 'user-collect', component: () => import('../modules/user/CollectPage.vue') },
      { path: 'user/footprint', name: 'user-footprint', component: () => import('../modules/user/FootprintPage.vue') },
      { path: 'user/invoice', name: 'user-invoice', component: () => import('../modules/user/InvoicePage.vue') },
      { path: 'article', name: 'article-list', component: () => import('../modules/content/ArticleListPage.vue') },
      { path: 'article/:id', name: 'article-detail', component: () => import('../modules/content/ArticleDetailPage.vue') },
      { path: 'help', name: 'help', component: () => import('../modules/content/HelpPage.vue') },
      { path: 'page/:type', name: 'page', component: () => import('../modules/content/PageDetail.vue') },
      { path: 'user/balance', name: 'user-balance', component: () => import('../modules/user/BalancePage.vue') },
      { path: 'user/profile', name: 'user-profile', component: () => import('../modules/user/ProfilePage.vue') },
      { path: 'user/refund', name: 'user-refund', component: () => import('../modules/user/RefundPage.vue') },
      { path: 'user/refund/apply', name: 'user-refund-apply', component: () => import('../modules/user/RefundApplyPage.vue') },
      { path: 'user/appraise', name: 'user-appraise', component: () => import('../modules/user/AppraisePage.vue') },
      { path: 'cart', name: 'cart', component: () => import('../modules/cart/CartPage.vue') },
      { path: 'checkout', name: 'checkout', component: () => import('../modules/order/CheckoutPage.vue') },
      { path: 'order-result', name: 'order-result', component: () => import('../modules/order/OrderResultPage.vue') },
      { path: 'login', name: 'login', component: () => import('../modules/user/LoginPage.vue') },
    ],
  },
]

const router = createRouter({
  history: createWebHistory('/portal/'),
  routes,
  scrollBehavior(to, from, savedPosition) {
    return savedPosition || { top: 0 }
  },
})

export default router
