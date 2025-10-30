import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    // Generate sourcemaps for production (useful for debugging, but increases build size)
    sourcemap: true,
    // Optimize chunk size
    rollupOptions: {
      output: {
        // Manual chunk splitting for better caching
        manualChunks: {
          // React core dependencies
          'react-vendor': ['react', 'react-dom'],
          // Firebase services
          'firebase-vendor': [
            'firebase/app',
            'firebase/auth',
            'firebase/firestore',
            'firebase/database',
            'firebase/analytics',
          ],
          // UI and animation libraries
          'ui-vendor': ['framer-motion', 'react-confetti'],
          // Utility libraries
          'utils-vendor': ['zustand', 'usehooks-ts', 'clsx', 'tailwind-merge'],
        },
      },
    },
    // Adjust chunk size warning limit (default is 500kb)
    chunkSizeWarningLimit: 600,
    // Minify using terser for better compression
    minify: 'terser',
    terserOptions: {
      compress: {
        // Remove console.log in production
        drop_console: true,
        drop_debugger: true,
        // Remove dead code
        dead_code: true,
        // Optimize conditionals
        conditionals: true,
        // Optimize booleans
        booleans: true,
      },
      mangle: {
        // Mangle variable names for smaller size
        safari10: true,
      },
    },
    // Target modern browsers for smaller bundles
    target: 'es2020',
    // CSS code splitting
    cssCodeSplit: true,
  },
  // Server configuration for development
  server: {
    port: 5173,
    strictPort: false,
    open: false,
  },
  // Preview server configuration
  preview: {
    port: 4173,
    strictPort: false,
  },
})
