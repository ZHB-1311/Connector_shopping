import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

// 构建产物输出到 public/portal (由 nginx/PHP 服务)
export default defineConfig({
  plugins: [vue(), tailwindcss()],
  base: '/portal/',
  build: {
    outDir: '../public/portal',
    emptyOutDir: true,
    // 不压缩 JS/CSS，方便调试查看产物（生产如需压缩可删除此行）
    minify: false,
    sourcemap: true,
  },
  server: {
    host: '0.0.0.0',
    port: 8082,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8081',
        changeOrigin: true,
      },
      '/index': {
        target: 'http://127.0.0.1:8081',
        changeOrigin: true,
      },
    },
  },
})
