import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    // Pyodide loads its own wasm assets at runtime — exclude from pre-bundling
    exclude: ['pyodide'],
  },
  server: {
    headers: {
      // Required for SharedArrayBuffer used by Pyodide
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp',
    },
  },
  build: {
    rollupOptions: {
      external: [],
    },
  },
})
