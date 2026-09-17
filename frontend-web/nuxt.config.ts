// Nuxt3 前台配置：SSR + 同源 /api（开发经 devProxy 代理到线上后端）。
// 视觉：直接复用旧 PC 主题样式（/statics/home/default/css/*），按旧模板结构还原。
// 仅加载全局基础样式；各页面专属 CSS 用 usePageCss() 按页加载，避免跨页选择器冲突。
// 顺序对齐旧站 <head>：bootstrap → style → iconfont → layui。
// layui 必须排在 bootstrap 之后，否则 bootstrap 的 `ol,ul{padding-left:2rem;margin-bottom:1rem}`
// 会盖过 layui 的 `*{margin:0;padding:0}` 重置，导致全站列表多出缩进与下边距。
const baseCss = [
  '/statics/home/default/css/bootstrap.min.css',
  '/statics/home/default/css/meanmenu.min.css',
  '/statics/home/default/css/style.css',
  '/statics/home/default/css/iconfont.css',
  '/statics/js/layui/css/layui.css',
  '/statics/home/default/css/iconfont1.css',
  '/statics/home/default/css/all.min.css',
  '/statics/home/default/swiper/swiper-bundle.min.css',
  '/statics/home/default/css/animate.css'
]

export default defineNuxtConfig({
  ssr: true,
  devtools: { enabled: false },
  css: ['~/assets/css/main.css', '~/assets/css/user-center.css'],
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
