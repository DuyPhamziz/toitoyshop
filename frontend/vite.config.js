import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

export default defineConfig({
  plugins: [react()],
  
  server: {
    host: true,
    allowebHosts: [
      "shiffu.id.vn",
    ],
    port: 5173,
    strictPort: false,
    open: true,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '/api'),
      },
    },
  },

  build: {
    outDir: 'dist',
    sourcemap: false,
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
      },
    },
    rollupOptions: {
      output: {
        manualChunks: {
          // Core vendor dependencies
          'vendor-core': ['react', 'react-dom', 'react-router-dom'],
          
          // State management
          'vendor-state': ['zustand', '@tanstack/react-query'],
          
          // UI libraries
          'vendor-ui': ['lucide-react', 'swiper'],
          
          // HTTP client
          'vendor-http': ['axios', 'socket.io-client'],
          
          // Layout components (shared)
            'layout': [
              './src/components/layout/footer/Footer.jsx',
              './src/app/layouts/AdminLayout.jsx',
              './src/app/layouts/UserLayout.jsx',
            ],
          
          // Product components (high-frequency)
          'products': [
            './src/features/products/pages/ProductDetailPage.jsx',
          ],
          
          // Admin pages (lazy-loaded)
          'admin': [
            './src/pages/admin/dashboard/Dashboard.jsx',
            './src/pages/admin/managerProduct/ManagerProduct.jsx',
            './src/pages/admin/managerOrder/ManagerOrder.jsx',
            './src/pages/admin/managerCustomer/ManagerCustomer.jsx',
          ],
        },
      },
    },
    chunkSizeWarningLimit: 1000,
  },

  preview: {
    port: 4173,
    strictPort: false,
  },

  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'axios',
      'react-router-dom',
      'zustand',
      '@tanstack/react-query',
      'lucide-react',
      'socket.io-client',
    ],
  },
})

