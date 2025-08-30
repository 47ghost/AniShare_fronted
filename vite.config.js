import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  server: {
    proxy: {
      '/api': {
        // 开发环境：将API请求代理到你的服务器地址
        // TODO: 将下面的地址替换为你的实际后端服务器地址
        // 例如: 'http://your-server-ip:8080' 或 'https://your-domain.com'
        target: 'http://111.229.121.216:8080', // 这里需要修改为你的服务器地址
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '')
      }
    }
  }
})
