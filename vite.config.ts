/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

/**
 * İki derleme:
 *  - varsayılan: GitHub Pages (https://yasakilac.github.io/ogrenme/)
 *  - `--mode app`: mobil uygulamaya (ogrenme-mobile) gömülen tek dosyalık sürüm.
 *    Tüm JS/CSS tek bir index.html'e girer; uygulama bunu internet olmadan açar.
 */
export default defineConfig(({ mode }) => {
  const isApp = mode === 'app';
  return {
    base: isApp ? './' : '/ogrenme/',
    plugins: [react(), tailwindcss(), ...(isApp ? [viteSingleFile()] : [])],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    build: isApp
      ? { outDir: 'dist-app', copyPublicDir: false, chunkSizeWarningLimit: 4000 }
      : { chunkSizeWarningLimit: 2500 },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
    test: {
      environment: 'jsdom',
      include: ['tests/**/*.test.{ts,tsx}'],
    },
  };
});
