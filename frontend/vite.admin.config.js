import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

// 管理后台独立构建 → public/admin
export default defineConfig({
  plugins: [vue(), tailwindcss()],
  base: '/admin/',
  build: {
    outDir: '../public/admin',
    emptyOutDir: true,
    // 不压缩 JS/CSS，方便调试查看产物（生产如需压缩可删除此行）
    minify: false,
    sourcemap: true,
    rollupOptions: {
      input: 'admin.html',
    },
  },
  server: {
    port: 5174,
    proxy: {
      '/admin': {
        target: 'http://127.0.0.1:8081',
        changeOrigin: true,
      },
    },
  },
})
