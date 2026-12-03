import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8787',
        changeOrigin: true,
      },
    },
  },
  build: {
    chunkSizeWarningLimit: 800,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'three-core',
              test: /node_modules[\\/]three[\\/]build[\\/]/,
              priority: 30,
            },
            {
              name: 'three-addons',
              test: /node_modules[\\/]three[\\/]examples[\\/]jsm[\\/]/,
              priority: 30,
            },
            {
              name: 'react-three-fiber',
              test: /node_modules[\\/]@react-three[\\/]fiber[\\/]/,
              priority: 30,
            },
            {
              name: 'react-three-drei',
              test: /node_modules[\\/]@react-three[\\/]drei[\\/]/,
              priority: 30,
            },
            {
              name: 'three-support',
              test:
                /node_modules[\\/](?:three-stdlib|camera-controls|maath|meshline|three-mesh-bvh|troika-three-text|troika-three-utils|stats-gl|@monogrid[\\/]gainmap-js)[\\/]/,
              priority: 25,
            },
            {
              name: 'motion',
              test:
                /node_modules[\\/](?:framer-motion|motion-dom|motion-utils)[\\/]/,
              priority: 20,
            },
            {
              name: 'react',
              test:
                /node_modules[\\/](?:react|react-dom|scheduler|react-reconciler)[\\/]/,
              priority: 20,
            },
            {
              name: 'icons',
              test: /node_modules[\\/]lucide-react[\\/]/,
              priority: 20,
            },
            {
              name: 'state',
              test: /node_modules[\\/]zustand[\\/]/,
              priority: 20,
            },
            {
              name: 'vendor',
              test: /node_modules[\\/]/,
              priority: 10,
            },
          ],
        },
      },
    },
  },
  test: {
    environment: 'node',
    include: ['src/tests/**/*.test.ts', 'src/tests/**/*.test.tsx'],
  },
})
