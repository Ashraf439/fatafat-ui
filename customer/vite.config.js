import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
  ],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          // Libraries change far less often than app code: separate chunks stay cached across deploys.
          groups: [
            { name: 'react-vendor', test: /node_modules[\/](react|react-dom|react-router|react-router-dom|scheduler)[\/]/ },
            { name: 'radix', test: /node_modules[\/]@radix-ui[\/]/ },
            { name: 'query', test: /node_modules[\/]@tanstack[\/]/ },
            { name: 'map', test: /node_modules[\/](leaflet|react-leaflet|@react-leaflet)[\/]/ },
          ],
        },
      },
    },
  },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  // The backend's CORS allow-list expects the customer app on 5174 (restaurant app: 5173).
  server: { port: 5174, strictPort: true },
  preview: { port: 5174, strictPort: true },
})
