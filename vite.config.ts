import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['apple-touch-icon.png', 'favicon.svg'],
      manifest: {
        name: 'TOEIC Thông Minh',
        short_name: 'TOEIC',
        description: 'Ôn TOEIC thông minh: thẻ ghi nhớ, ôn cách quãng, luyện theo Part.',
        lang: 'vi',
        theme_color: '#1f6f5c',
        background_color: '#f6f3ec',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png,json,woff2}'], runtimeCaching: [{ urlPattern: ({ url }: { url: URL }) => url.pathname.startsWith('/audio/') && url.pathname.endsWith('.mp3'), handler: 'CacheFirst', options: { cacheName: 'toeic-audio', cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 200 } } }] },
    }),
  ],
});
