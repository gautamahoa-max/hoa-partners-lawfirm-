import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  root: 'prototype/crm',
  base: './',
  plugins: [react()],
  build: {
    outDir: '../../dist-prototype',
    emptyOutDir: true,
    assetsInlineLimit: 10000000,
    sourcemap: false,
  },
});
