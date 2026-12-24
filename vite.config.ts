import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // Relative paths, so the app works under any GitHub Pages address.
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // The person decides when to switch to a new version.
      registerType: 'prompt',
      includeAssets: ['apple-touch-icon.png'],
      workbox: { globPatterns: ['**/*.{js,css,html,png,jpg,svg,ttf,woff2}'] },
      manifest: {
        name: 'هێشتا لێرەم',
        short_name: 'هێشتا لێرەم',
        lang: 'ckb',
        dir: 'rtl',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#12262b',
        theme_color: '#12262b',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
});
