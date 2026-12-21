import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Mientras programo: lo que empiece por /api lo pasa al servidor de Express
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
})