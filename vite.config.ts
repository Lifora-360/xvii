import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { readdirSync, writeFileSync, readFileSync } from 'node:fs';
/* npm run build        -> dist/        installable web app (iPhone, Android, desktop)
   npm run build:single -> dist-single/ one self-contained page, also used inside the APK */
export default defineConfig(({ mode }) => {
  const single = mode === 'single';
  return { base: './', plugins: [react(), single && viteSingleFile(), !single && { name: 'pwa', transformIndexHtml: (h: string) => h.replace('content="width=device-width,initial-scale=1"', 'content="width=device-width,initial-scale=1,viewport-fit=cover"').replace('<!--pwa-->', '<style>:root{--top:env(safe-area-inset-top)}</style><link rel="manifest" href="./manifest.webmanifest"><link rel="icon" href="./icon-192.png"><link rel="apple-touch-icon" href="./icon-180.png"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="XVII">'), closeBundle() { const f = readdirSync('dist/assets').filter(x => !x.startsWith('Move')).map(x => './assets/' + x), s = readFileSync('public/sw.js', 'utf8').replace('/*FILES*/', f.map(x => JSON.stringify(x)).join(',')).replace('__V__', String(Date.now())); writeFileSync('dist/sw.js', s); } }], build: { outDir: single ? 'dist-single' : 'dist', assetsInlineLimit: single ? 1e8 : 0, copyPublicDir: !single, target: 'es2021' } };
});
