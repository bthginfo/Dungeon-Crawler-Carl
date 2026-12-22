import { defineConfig } from 'vite'
export default defineConfig({
  oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } } as any,
  build: { target: 'es2022', chunkSizeWarningLimit: 1500 },
  server: { host: true, port: 5173 },
})
