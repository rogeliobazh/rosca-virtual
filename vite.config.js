import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

// In development, `npm run dev:worker` runs the Worker (API + rooms) on 8790
// and Vite proxies /api and /ws to it.
const WORKER = 'http://localhost:8790'

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  server: {
    port: 5180,
    proxy: {
      '/api': WORKER,
      '/ws': { target: WORKER, ws: true },
    },
  },
  // Hashed bundles go to /static so their immutable cache rule in
  // public/_headers never overlaps the artwork under /assets/img.
  build: { assetsDir: 'static' },
})
