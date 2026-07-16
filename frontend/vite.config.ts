import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    proxy: {
      // 1. Forward backend requests to the 'backend' container
      '/api/v1': {
        target: 'http://backend:8000',
        changeOrigin: true,
      },
      // 2. Forward Better-Auth requests to the 'auth' container
      '/api/auth': {
        target: 'http://auth:3001',
        changeOrigin: true,
      },
    },
  },
})
