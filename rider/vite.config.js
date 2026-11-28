import { fileURLToPath, URL } from 'node:url'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { defineConfig } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'

/**
 * Emits /sw.js from src/pwa/sw.template.js with this build's file list and a version hash.
 * Font subsets other than Latin are skipped: browsers only fetch them for those scripts.
 */
function serviceWorker() {
  return {
    name: 'rider-service-worker',
    apply: 'build',
    generateBundle(_options, bundle) {
      const files = Object.keys(bundle)
        .filter((f) => f.startsWith('assets/'))
        .filter((f) => /\.(js|css)$/.test(f) || /latin.*\.woff2$/.test(f))
        .sort()
      const version = createHash('sha256').update(files.join('|')).digest('hex').slice(0, 12)
      const template = readFileSync(fileURLToPath(new URL('./src/pwa/sw.template.js', import.meta.url)), 'utf8')
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: template
          // Match the code tokens, not the mentions in the template's header comment.
          .replace('"rider-__VERSION__"', JSON.stringify(`rider-${version}`))
          .replace('...__PRECACHE__]', `...${JSON.stringify(files.map((f) => `/${f}`))}]`),
      })
    },
  }
}

export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
    serviceWorker(),
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'react-vendor', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/ },
            { name: 'map', test: /node_modules[\\/](leaflet|react-leaflet|@react-leaflet)[\\/]/ },
          ],
        },
      },
    },
  },
  // The backend's CORS and WebSocket allow-lists expect the rider app on 5176.
  // host: true so a phone on the same Wi-Fi can open the dev server.
  server: { port: 5176, strictPort: true, host: true },
  preview: { port: 5176, strictPort: true, host: true },
})
