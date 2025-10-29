import { defineConfig } from 'vite'
import compression from 'vite-plugin-compression'

// Vite config focused on small bundles and faster loads
export default defineConfig(({ mode }) => ({
  build: {
    target: 'es2018',
    sourcemap: false,
    cssMinify: true,
  },
  esbuild: {
    // Remove debug statements in production bundles
    drop: mode === 'production' ? ['console', 'debugger'] : [],
  },
  plugins: [
    // Generate pre-compressed assets for optimal CDN delivery
    compression({ algorithm: 'brotliCompress', ext: '.br' }),
    compression({ algorithm: 'gzip', ext: '.gz' }),
  ],
}))
