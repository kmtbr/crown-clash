import { defineConfig } from 'vite';

export default defineConfig({
  root: '.',
  base: '/crown-clash/',
  build: {
    outDir: 'dist',
  },
  server: {
    open: true,
  },
});
