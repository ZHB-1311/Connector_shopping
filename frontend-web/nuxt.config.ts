// Nuxt3 前台配置：SSR + 同源 /api（开发经 devProxy 代理到线上后端）。
// 视觉：直接复用旧 PC 主题样式（/statics/home/default/css/*），按旧模板结构还原。
// 仅加载全局基础样式；各页面专属 CSS 用 usePageCss() 按页加载，避免跨页选择器冲突。
const baseCss = [
  '/statics/js/layui/css/layui.css',
  '/statics/home/default/css/bootstrap.min.css',
  '/statics/home/default/css/meanmenu.min.css',
  '/statics/home/default/css/style.css',
  '/statics/home/default/css/iconfont.css',
  '/statics/home/default/css/iconfont1.css',
  '/statics/home/default/css/all.min.css',
  '/statics/home/default/swiper/swiper-bundle.min.css',
  '/statics/home/default/css/animate.css'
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
      link: baseCss.map((href) => ({ rel: 'stylesheet', href }))
    }
  }
})
