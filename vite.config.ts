import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { contentPlugin } from './scripts/build-index.ts'

// https://vite.dev/config/
export default defineConfig({
  // The site can be served from a sub-path, such as /certrun/. Set APP_BASE for that build.
  base: process.env.APP_BASE || '/',
  plugins: [react(), tailwindcss(), contentPlugin()],
  test: {
    include: ['tests/unit/**/*.test.ts'],
  },
})
