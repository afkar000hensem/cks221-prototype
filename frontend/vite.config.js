import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [react()],
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: { name: 'DyslexiLearn', short_name: 'DyslexiLearn' },
      workbox: { globPatterns: ['**/*.{js,css,html,png,svg,mp3,woff2}'] },
    }),
  ],
  server: { proxy: { '/api': 'http://localhost:3000' } },
})