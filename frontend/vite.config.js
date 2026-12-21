
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { resolve } from 'path'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    apply: 'serve',
  },

  plugins: [react()],

  build: {
    outDir: resolve(__dirname, '../backend/public'),
    emptyOutDir: true,
  },
})
