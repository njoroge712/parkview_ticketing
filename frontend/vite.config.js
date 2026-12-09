import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Send /api calls to the Python backend
    proxy: {
      '/api': 'http://localhost:8000',
    },
  },
})
