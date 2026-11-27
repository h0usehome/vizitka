import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  publicDir: false,
  plugins: [react(), tailwindcss()],
  build: {
    outDir: fileURLToPath(new URL('../../demos/form/', import.meta.url)),
    // Product photography lives next to the compiled storefront.
    emptyOutDir: false,
    rollupOptions: {
      output: {
        entryFileNames: 'assets/form.js',
        assetFileNames: 'assets/[name][extname]',
      },
    },
  },
});
