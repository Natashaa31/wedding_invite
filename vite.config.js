import { defineConfig } from 'vite';

// The live address of the site, used for link previews: shared links only show the
// thumbnail when og:image is a full https URL. Change it here if the site moves to a
// custom domain, or override it for one build with SITE_URL=https://… npm run build
const raw = (process.env.SITE_URL || 'https://aman-and-isha-wedding.vercel.app/').trim();
const site = raw && raw.replace(/\/*$/, '/');

const linkPreview = {
  name: 'link-preview',
  transformIndexHtml(html) {
    if (!site) html = html.replace(/^<meta property="og:url".*\n/m, '');
    return html.replaceAll('__SITE_URL__', site);
  },
};

// base './' keeps every URL relative, so the built site works from any folder
// (GitHub Pages project URL, a custom domain, or opening dist/ on a server).
export default defineConfig({
  base: './',
  plugins: [linkPreview],
  build: { outDir: 'dist', assetsInlineLimit: 0 },
});
