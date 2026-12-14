import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'motion':       ['motion'],
          'ui':           ['@radix-ui/react-dialog', '@radix-ui/react-tabs', '@radix-ui/react-toast', '@radix-ui/react-tooltip', '@radix-ui/react-slot', 'vaul'],
          'i18n':         ['i18next', 'react-i18next'],
          'query':        ['@tanstack/react-query'],
          'pdf':          ['@react-pdf/renderer'],
        },
      },
    },
  },
  server: {
    port: 3000,
    // Vite's default host ('localhost') resolves to whatever getaddrinfo
    // returns first — ::1-only on this box — leaving IPv4 clients (and
    // some browser/proxy setups) unable to reach it. Bind both.
    host: true,
    proxy: {
      '/api': {
        // 127.0.0.1, not 'localhost' — Node resolves 'localhost' to ::1 first on
        // some hosts, and the gateway only binds the IPv4 wildcard (0.0.0.0).
        target: 'http://127.0.0.1:4000',
        changeOrigin: true,
      },
      // Audio uploads go directly to the RAG service (bypasses the JSON gateway)
      '/rag': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/rag/, ''),
      },
    },
  },
  preview: {
    port: 3000,
    host: true,
  },
})
