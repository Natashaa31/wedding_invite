import { defineConfig, loadEnv } from 'vite';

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

// In `npm run dev`, run the Vercel functions in /api (the photo uploads) on the dev server,
// so uploads can be tried locally with the same environment variables in .env.local (never
// committed): see docs/photo-uploads.md.
// On Vercel the same files run as serverless functions and this plugin isn't used.
const devApi = {
  name: 'dev-api',
  apply: 'serve',
  configureServer(server) {
    Object.assign(process.env, loadEnv('development', process.cwd(), ''));
    server.middlewares.use(async (req, res, next) => {
      const route = req.url.split('?')[0].match(/^\/api\/([a-z0-9/-]+)$/);
      if (!route || route[1].split('/').some(p => p.startsWith('_'))) return next();
      try {
        const mod = await server.ssrLoadModule(`/api/${route[1]}.js`);
        const handler = mod[req.method];
        if (!handler) { res.statusCode = 405; return res.end(); }
        const chunks = [];
        for await (const c of req) chunks.push(c);
        const request = new Request(`http://${req.headers.host}${req.url}`, {
          method: req.method, headers: req.headers, body: chunks.length ? Buffer.concat(chunks) : undefined,
        });
        const response = await handler(request);
        res.statusCode = response.status;
        response.headers.forEach((v, k) => res.setHeader(k, v));
        res.end(Buffer.from(await response.arrayBuffer()));
      } catch (err) {
        if (err?.code === 'ERR_LOAD_URL' || /Failed to load url/.test(err?.message)) return next();
        console.error(err);
        res.statusCode = 500; res.end('Server error');
      }
    });
  },
};

// base './' keeps every URL relative, so the built site works from any folder
// (GitHub Pages project URL, a custom domain, or opening dist/ on a server).
export default defineConfig({
  base: './',
  plugins: [linkPreview, devApi],
  build: { outDir: 'dist', assetsInlineLimit: 0 },
});
