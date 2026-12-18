import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: process.env.BASE || '/mawsim-coffee/',
  plugins: [react()],
  build: {
    target: ['es2020', 'safari15'],
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: { manualChunks: { three: ['three'], motion: ['gsap', 'lenis'] } }
    }
  }
})
