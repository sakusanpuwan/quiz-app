import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  // Leave the WebAssembly encoder as it is, so its .wasm file can be found.
  optimizeDeps: { exclude: ['@jsquash/webp'] },
  plugins: [
    react(),
    // Creates the web manifest (name and icons) and the service worker (offline copy of the app).
    VitePWA({
      registerType: 'prompt', // a new version waits until you tap the banner
      manifest: {
        name: 'Quiz',
        short_name: 'Quiz',
        display: 'standalone', // no Safari address bar
        background_color: '#0b1020',
        theme_color: '#0b1020',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
      workbox: {
        // Only the app itself. Questions live in the database, so they are not stored twice.
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,wasm}'],
        globIgnores: ['bank/**'],
      },
    }),
  ],
})
