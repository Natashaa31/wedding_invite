import { defineConfig } from 'vite';

// base './' keeps every URL relative, so the built site works from any folder
// (GitHub Pages project URL, a custom domain, or opening dist/ on a server).
export default defineConfig({
  base: './',
  build: { outDir: 'dist', assetsInlineLimit: 0 },
});
