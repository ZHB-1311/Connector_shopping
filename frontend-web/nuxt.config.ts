// Nuxt3 前台配置：SSR + 同源 /api（开发经 devProxy 代理到线上后端）。
// 视觉：直接复用旧 PC 主题样式（/statics/home/default/css/*），按旧模板结构还原。
const themeCss = [
  '/statics/js/layui/css/layui.css',
  '/statics/home/default/css/bootstrap.min.css',
  '/statics/home/default/css/meanmenu.min.css',
  '/statics/home/default/css/style.css',
  '/statics/home/default/css/index.css',
  '/statics/home/default/css/iconfont.css',
  '/statics/home/default/css/iconfont1.css',
  '/statics/home/default/css/all.min.css',
  '/statics/home/default/swiper/swiper-bundle.min.css',
  '/statics/home/default/css/animate.css',
  '/statics/home/default/css/gong.css',
  '/statics/home/default/css/goods_cate.css',
  '/statics/home/default/css/cate.css',
  '/statics/home/default/css/search.css',
  '/statics/home/default/css/goods.css',
  '/statics/home/default/css/brand.css',
  '/statics/home/default/css/journal.css',
  '/statics/home/default/css/news.css',
  '/statics/home/default/css/store.css',
  '/statics/home/default/css/coupon.css',
  '/statics/home/default/css/coupon_center.css',
  '/statics/home/default/css/integral.css',
  '/statics/home/default/css/seckill.css',
  '/statics/home/default/css/seckill-detail.css',
  '/statics/home/default/css/purchase.css',
  '/statics/home/default/css/supply.css',
  '/statics/home/default/css/bom.css',
  '/statics/home/default/css/replace.css',
  '/statics/home/default/css/cart.css',
  '/statics/home/default/css/order.css',
  '/statics/home/default/css/user.css',
  '/statics/home/default/css/login.css',
  '/statics/home/default/css/join.css',
  '/statics/home/default/css/poster.css',
  '/statics/home/default/css/viewer.css'
]

export default defineNuxtConfig({
  ssr: true,
  devtools: { enabled: false },
  css: ['~/assets/css/main.css'],
  runtimeConfig: {
    public: {
      // 生产同源；如需指向独立域名可覆盖
      apiBase: process.env.NUXT_PUBLIC_API_BASE || ''
    }
  },
  nitro: {
    devProxy: {
      '/api': { target: 'https://new.dzyjzj.com', changeOrigin: true }
    }
  },
  app: {
    head: {
      title: '电子元器件之家',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' }
      ],
      link: themeCss.map((href) => ({ rel: 'stylesheet', href }))
    }
  }
})
