import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import path from 'node:path'

// Build modes:
//   (default)                  web build to dist/ (browser routing, needs SPA fallback on the host)
//   --mode standalone          ONE self-contained HTML file (dist-standalone/LUDI.html) that opens by
//                              double-clicking; hash routing and a phone frame on desktop
//   --mode pwa                 installable phone app to dist-pwa/: hash routing (works on any static
//                              host), relative paths, service worker for offline start, install prompt
export default defineConfig(({ mode }) => {
  const standalone = mode === 'standalone'
  const pwa = mode === 'pwa'
  const define: Record<string, string> = {}
  if (standalone) define['import.meta.env.VITE_STANDALONE'] = JSON.stringify('true')
  if (pwa) define['import.meta.env.VITE_PWA'] = JSON.stringify('true')
  return {
    plugins: [react(), tailwindcss(), ...(standalone ? [viteSingleFile({ removeViteModuleLoader: true })] : [])],
    resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
    define,
    base: standalone || pwa ? './' : '/',
    build: standalone
      ? { outDir: 'dist-standalone', assetsInlineLimit: 100_000_000, cssCodeSplit: false, chunkSizeWarningLimit: 5000 }
      : { outDir: pwa ? 'dist-pwa' : 'dist', chunkSizeWarningLimit: 2000 },
  }
})
