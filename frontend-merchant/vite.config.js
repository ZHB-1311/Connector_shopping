import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

// 构建产物输出到 dist；部署时整目录覆盖 public/backend（见 README.md）
export default defineConfig({
  base: './',
  plugins: [vue()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) }
  },
  build: {
    outDir: 'dist',
    assetsDir: 'js',
    chunkSizeWarningLimit: 2000
  },
  server: {
    host: '0.0.0.0',
    port: 5176,
    proxy: {
      '/merchant': { target: 'https://new.dzyjzj.com', changeOrigin: true, secure: false },
      '/login': { target: 'https://new.dzyjzj.com', changeOrigin: true, secure: false },
      '/admin': { target: 'https://new.dzyjzj.com', changeOrigin: true, secure: false },
      '/addons': { target: 'https://new.dzyjzj.com', changeOrigin: true, secure: false }
    }
  }
})
