/// <reference types="vitest/config" />
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    target: 'baseline-widely-available',
  },
  test: {
    environment: 'happy-dom',
    include: ['tests/**/*.test.ts'],
    pool: 'forks',
  },
});
