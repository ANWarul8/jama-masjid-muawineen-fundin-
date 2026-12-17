import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const APP_BUILD_ID = `v1-${Date.now()}`;
const APP_BUILD_TIME = new Date().toISOString();

function appVersionManifestPlugin(buildId: string, builtAt: string): Plugin {
  const payload = JSON.stringify({
    buildId,
    updatedAt: builtAt,
  });

  return {
    name: 'app-version-manifest',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = req.url ? req.url.split('?')[0] : '';
        if (pathname === '/version.json' || pathname === '/api/version') {
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
          res.setHeader('Pragma', 'no-cache');
          res.setHeader('Expires', '0');
          res.end(payload);
          return;
        }
        if (
          pathname === '/sw.js' ||
          pathname === '/registerSW.js' ||
          pathname === '/manifest.webmanifest' ||
          pathname === '/sw-namaz-alerts.js'
        ) {
          res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
          res.setHeader('Pragma', 'no-cache');
          res.setHeader('Expires', '0');
        }
        next();
      });
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'version.json',
        source: payload,
      });
    },
  };
}

export default defineConfig(() => {
  return {
    define: {
      __APP_BUILD_ID__: JSON.stringify(APP_BUILD_ID),
      'import.meta.env.VITE_APP_BUILD_ID': JSON.stringify(APP_BUILD_ID),
    },
    plugins: [
      react(),
      tailwindcss(),
      appVersionManifestPlugin(APP_BUILD_ID, APP_BUILD_TIME),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'icon.svg', 'sw-namaz-alerts.js'],
        manifest: {
          id: '/',
          name: 'Muawineen Unified Hub',
          short_name: 'Muawineen',
          description:
            'Islamic digital library (Hadith, 12 Months Taqreer, Fazail-e-Amaal, Islamic Names, Feerozul Lughat), Masjid calendar, and multilingual community hub in Urdu, Hindi, and English.',
          lang: 'en',
          dir: 'ltr',
          theme_color: '#064E3B',
          background_color: '#FBF6EC',
          display: 'standalone',
          display_override: ['standalone', 'minimal-ui'],
          orientation: 'portrait',
          start_url: '/?source=pwa',
          scope: '/',
          prefer_related_applications: false,
          categories: ['books', 'education', 'lifestyle'],
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
          shortcuts: [
            {
              name: 'Kitab o Hadees',
              short_name: 'Books',
              description: 'Open Ahadis, 12 Months Taqreer, Fazail-e-Amaal, Names & Lughat',
              url: '/?source=shortcut-books',
              icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
            },
            {
              name: 'Privacy & Account',
              short_name: 'Privacy',
              description: 'View Privacy Policy and Account Data Controls',
              url: '/privacy-policy',
              icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
            },
          ],
        },
        workbox: {
          importScripts: ['/sw-namaz-alerts.js'],
          skipWaiting: true,
          clientsClaim: true,
          cleanupOutdatedCaches: true,
          maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
          // Precache only the lightweight app shell & core icons so 100 concurrent opens never pull 19MB upfront.
          // Heavy lazy chunks (CTET bank, PDF, Charts, Shopping, Calendar), Nastaleeq font & Namaz audio cache on demand below.
          globPatterns: [
            'index.html',
            'manifest.webmanifest',
            'icon.svg',
            'apple-touch-icon.png',
            'pwa-*.png',
            'favicon.ico',
            'assets/index-*.{js,css}',
            'assets/rolldown-runtime-*.js',
          ],
          navigateFallbackDenylist: [
            /^\/version\.json/,
            /^\/api\//,
            /^\/ws\//,
            /^\/src\//,
            /^\/node_modules\//,
            /^\/@/,
            /^\/sw\.js/,
            /^\/sw-namaz-alerts\.js/,
            /^\/registerSW\.js/,
            /^\/manifest\.webmanifest/,
            /^\/\.well-known\//,
            /^\/privacy-policy/,
            /^\/terms/,
            /^\/delete-account/,
            /^\/account-deletion/,
          ],
          runtimeCaching: [
            {
              urlPattern: /\/(src|node_modules|@vite|@fs|@id|\.well-known)\/.*/i,
              handler: 'NetworkOnly',
            },
            {
              urlPattern: /^\/(privacy-policy|terms|delete-account|account-deletion)$/i,
              handler: 'NetworkOnly',
            },
            {
              urlPattern: /\/version\.json.*/i,
              handler: 'NetworkOnly',
            },
            {
              urlPattern: /\/api\/.*/i,
              handler: 'NetworkOnly',
            },
            {
              urlPattern: /\/assets\/.*\.(js|css)$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'app-lazy-assets-cache-v1',
                expiration: {
                  maxEntries: 80,
                  maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days (content-hashed immutable assets)
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /\/fonts\/.*\.(woff|woff2|ttf)$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'app-local-fonts-cache-v1',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /\/audio\/.*\.(wav|mp3|ogg)$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'app-namaz-audio-cache-v1',
                expiration: {
                  maxEntries: 30,
                  maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: true,
          type: 'classic',
        },
      }),
    ],
    build: {
      target: 'es2020',
      cssCodeSplit: true,
      chunkSizeWarningLimit: 1200,
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        'lucide-react',
        'recharts',
        'jspdf',
        'html2canvas',
        'qrcode',
        'firebase/app',
        'firebase/auth',
        'firebase/firestore',
      ],
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      ...(process.env.DISABLE_HMR === 'true' ? { ws: false as const } : {}),
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
