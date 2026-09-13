// Nuxt3 前台配置：SSR + 同源 /api（开发经 devProxy 代理到线上后端）。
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
      ]
    }
  }
})
