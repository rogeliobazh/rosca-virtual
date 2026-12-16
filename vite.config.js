import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  server: { port: 5180 },
  // Hashed bundles go to /static so their immutable cache rule in
  // public/_headers never overlaps the artwork under /assets/img.
  build: { assetsDir: 'static' },
})
