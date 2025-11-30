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
    cssMinify: true,
    rollupOptions: {
      output: {
        // Code splitting for better performance
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-apollo': ['@apollo/client'],
          'vendor-ui': ['framer-motion', 'react-hot-toast'],
        },
        // Optimize chunk file names
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
      },
    },
    // Chunk size warning limit (500kb)
    chunkSizeWarningLimit: 500,
  },
  server: {
    port: 3000,
    host: '0.0.0.0', // Allow external connections
    strictPort: true, // Fail if port 3000 is not available
    // HMR configuration: use production settings only when on production domain
    // For local development, use default localhost settings
    hmr: process.env.NODE_ENV === 'production' && process.env.VITE_USE_PROD_HMR === 'true' ? {
      host: 'mullaifarms.com',
      protocol: 'wss',
      clientPort: 443
    } : {
      host: 'localhost',
      protocol: 'ws',
      port: 3000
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

