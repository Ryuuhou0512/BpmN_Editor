import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // 🌟 當你在 React 呼叫 '/api' 時，Vite 會幫你轉發到真正的 C# 後端
      '/api': {
        target: 'https://localhost:44399',
        changeOrigin: true,
        secure: false, // 因為 localhost 通常是自簽憑證，需忽略憑證檢查
        rewrite: (path) => path.replace(/^\/api/, '') // 去掉路徑中的 /api
      }
    }
  }
})
