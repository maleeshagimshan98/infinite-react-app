/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import path from 'node:path';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  root: './',
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
      '~bootstrap': './node_modules/bootstrap',
    },
  },
  build: {
    outDir: './dist/',
    emptyOutDir: true,
  },
  // Vitest reuses everything above (the @/ alias, the React plugin, import.meta.env).
  // See Docs/guides/testing/README.md.
  test: {
    environment: 'jsdom',
    include: ['src/**/*.spec.{ts,tsx}'],
    setupFiles: ['./src/test/setup.ts'],
    restoreMocks: true,
    unstubEnvs: true,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.spec.{ts,tsx}', 'src/test/**', 'src/main.tsx', 'src/**/index.ts'],
      reporter: ['text', 'html'],
    },
  },
});
