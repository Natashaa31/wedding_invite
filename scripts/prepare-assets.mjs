// Turns the source photos, illustration frames and videos in /artifacts
// into web-ready files under /public (WebP in two widths, videos copied as-is).
// Runs automatically before `npm run dev` and `npm run build`.
import sharp from 'sharp';
import { mkdir, copyFile, readdir, stat } from 'node:fs/promises';
import { join, parse } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const src = (...p) => join(root, 'artifacts', ...p);
const out = (...p) => join(root, 'public', ...p);

const jobs = [];
const fresh = async (from, to) => {
  try { return (await stat(to)).mtimeMs >= (await stat(from)).mtimeMs; } catch { return false; }
};
const webp = (from, name, widths, quality = 78) => widths.forEach(w => jobs.push((async () => {
  const to = out('img', `${name}-${w}.webp`);
  if (await fresh(from, to)) return;
  await sharp(from).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality }).toFile(to);
})()));

await mkdir(out('img'), { recursive: true });
await mkdir(out('media'), { recursive: true });

for (const f of await readdir(src('photos'))) {
  if (!/\.jpe?g$/i.test(f)) continue;
  webp(src('photos', f), parse(f).name.toLowerCase(), [640, 1100]);
}
for (const f of await readdir(src('art'))) {
  if (!/\.jpe?g$/i.test(f)) continue;
  webp(src('art', f), parse(f).name, [576], 82);
}
// Palace garden photographs, when supplied: artifacts/garden.* (portrait) and artifacts/garden-wide.* (landscape)
for (const f of await readdir(src())) {
  const m = f.match(/^(garden(?:-wide)?)\.(jpe?g|png|webp)$/i);
  if (m) webp(src(f), m[1].toLowerCase(), [1000, 2000], 84);
}
webp(src('PHOTO-2026-12-14-13-49-13.jpg'), 'fifty-days', [682]);
webp(src('PHOTO-2026-11-10-12-18-32.jpg'), 'invite-card', [1086]);

jobs.push(copyFile(src('VIDEO-2026-12-14-13-48-39.mp4'), out('media', 'wardrobe-planner.mp4')));
jobs.push(copyFile(src('VIDEO-2026-12-14-13-48-57.mp4'), out('media', 'boat.mp4')));

// Background music, when supplied
const song = src('music', 'wedding-song.mp3');
if (await stat(song).catch(() => null)) jobs.push(copyFile(song, out('media', 'wedding-song.mp3')));

await Promise.all(jobs);
console.log(`assets ready (${jobs.length} files checked)`);
