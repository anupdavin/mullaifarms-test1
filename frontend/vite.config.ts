import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    minify: 'esbuild', // Use esbuild instead of terser
    rollupOptions: {
      output: {
        manualChunks: undefined,
      },
    },
  },
  server: {
    port: 3000,
    host: '0.0.0.0', // Allow external connections
    strictPort: false,
    hmr: {
      host: 'mullaifarms.com',
      protocol: 'wss',
      clientPort: 443
    },
    allowedHosts: [
      'mullaifarms.com',
      'api.mullaifarms.com',
      'www.mullaifarms.com',
      'localhost',
      '127.0.0.1',
      '.mullaifarms.com' // Allow all subdomains
    ],
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true
      },
      '/graphql': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        ws: true
      },
      '/uploads': {
        target: 'http://localhost:8080',
        changeOrigin: true
      }
    }
  }
})

