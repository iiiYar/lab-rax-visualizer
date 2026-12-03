import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' keeps asset paths relative so the static build works on any host
// (Netlify, Vercel, GitHub Pages project sites, etc.)
export default defineConfig({
  plugins: [react()],
  base: './',
  // The archive worker imports JSZip lazily, so it has to be a module worker:
  // the default IIFE format cannot code-split.
  worker: { format: 'es' },
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    watch: { usePolling: true },
    // `npm run server` exposes the JSON API on 8787 during development.
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8787',
        // Keep the browser's Host header: the API refuses writes whose Origin
        // does not match Host.
        changeOrigin: false,
      },
    },
  },
})
