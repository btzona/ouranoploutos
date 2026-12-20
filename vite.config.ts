import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const pagesBase = '/ouranoploutos/'

// https://vite.dev/config/
export default defineConfig(({ command, isPreview }) => ({
  plugins: [react()],
  // GitHub Pages project hosting lives at /ouranoploutos/.
  // Keep `/` for the local Vite dev server.
  base: command === 'serve' && !isPreview ? '/' : pagesBase,
}))
