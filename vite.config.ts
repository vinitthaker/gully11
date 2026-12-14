import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { proxyCricbuzz } from './api/_cricbuzz.js'

// Serves /api/cricbuzz during `npm run dev`, mirroring the Vercel function,
// so the RapidAPI key is read from .env on the server and never bundled.
function cricbuzzDevProxy(env: Record<string, string>): Plugin {
  return {
    name: 'cricbuzz-dev-proxy',
    configureServer(server) {
      server.middlewares.use('/api/cricbuzz', async (req, res) => {
        const url = new URL(req.url ?? '', 'http://localhost');
        const result = await proxyCricbuzz(Object.fromEntries(url.searchParams), {
          key: env.RAPIDAPI_KEY,
          host: env.RAPIDAPI_HOST,
        });
        res.statusCode = result.status;
        res.setHeader('Content-Type', 'application/json');
        res.end(result.body);
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
  plugins: [
    cricbuzzDevProxy(env),
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'Gully11 — Fantasy IPL Ledger',
        short_name: 'Gully11',
        description: 'Track your private fantasy IPL league results and balances',
        theme_color: '#C45C1E',
        background_color: '#F5F0EB',
        display: 'standalone',
        orientation: 'portrait',
        scope: '/',
        start_url: '/',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'gstatic-fonts-cache',
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  server: {
    host: true,
    port: 5175,
  },
  };
})
