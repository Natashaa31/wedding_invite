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

// "The Road to Us": artifacts/car-journey/. The panorama is the one street the scroll pans along;
// the car is used whole for the stills, and split into body, wheels and dupatta for the drive
// (scripts/road-car.mjs: the parts are only lifted out, never repainted).
const roadDir = src('car-journey');
const roadFiles = await readdir(roadDir).catch(() => []);
const panorama = roadFiles.find(x => /^journey-panorama\.(png|webp|jpe?g)$/i.test(x));
if (panorama) webp(join(roadDir, panorama), 'road-panorama', [2172], 86);
const carFile = roadFiles.find(x => /^wedding-car\.(png|webp)$/i.test(x));
if (carFile) {
  webp(join(roadDir, carFile), 'road-car', [1400], 90);
  jobs.push((async () => {
    const from = [join(roadDir, carFile), join(root, 'scripts', 'road-car.mjs'), join(root, 'src', 'road-car-parts.js')];
    const to = out('img', 'road-car-body.webp');
    if ((await Promise.all(from.map(f => fresh(f, to)))).every(Boolean)) return;
    const { buildCarLayers } = await import('./road-car.mjs');
    await buildCarLayers(from[0], out('img'));
  })());
}

// The wardrobe planner video: artifacts/wardrobe-planner.mp4 (or the original export's name)
const planner = (await readdir(src())).find(f => /^wardrobe-planner\.mp4$/i.test(f)) || 'VIDEO-2026-12-14-13-48-39.mp4';
jobs.push(copyFile(src(planner), out('media', 'wardrobe-planner.mp4')));
// The footer photo: artifacts/footer.* (also used in the Moments gallery)
const footerSrc = (await readdir(src())).find(f => /^footer\.(jpe?g|png|webp)$/i.test(f));
if (footerSrc) webp(src(footerSrc), 'footer', [640, 1100], 76);
jobs.push(copyFile(src('VIDEO-2026-12-14-13-48-57.mp4'), out('media', 'boat.mp4')));

// The couple's logo: artifacts/logo.* on a flat background. The background is keyed out to
// transparency (so it sits on any colour), trimmed to the artwork, then sized for the page and
// the favicons. Proportions are kept throughout.
const logoSrc = (await readdir(src())).find(f => /^logo\.(jpe?g|png|webp)$/i.test(f));
if (logoSrc) jobs.push((async () => {
  const from = src(logoSrc);
  if (await fresh(from, out('img', 'logo-400.png'))) return;
  const { data, info } = await sharp(from).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const bg = [data[0], data[1], data[2]];                 // the corner pixel is the background
  const rgba = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0, j = 0; i < data.length; i += 3, j += 4) {
    const d = Math.hypot(data[i] - bg[0], data[i + 1] - bg[1], data[i + 2] - bg[2]);
    const a = Math.min(1, Math.max(0, (d - 4) / 46));      // soft edge, so the strokes stay smooth
    for (let c = 0; c < 3; c++) rgba[j + c] = a ? Math.round(Math.min(255, Math.max(0, bg[c] + (data[i + c] - bg[c]) / a))) : 0;
    rgba[j + 3] = Math.round(a * 255);
  }
  const cut = await sharp(rgba, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
  const trimmed = await sharp(cut).trim({ threshold: 1 }).png().toBuffer();
  await Promise.all([
    ...[120, 400].map(w => sharp(trimmed).resize({ width: w }).png({ compressionLevel: 9 }).toFile(out('img', `logo-${w}.png`))),
    // favicons: the mark centred on a square, transparent for tabs, cream for home screens
    sharp(trimmed).resize(64, 64, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toFile(out('favicon.png')),
    sharp(trimmed).resize(140, 140, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .extend({ top: 20, bottom: 20, left: 20, right: 20, background: { r: bg[0], g: bg[1], b: bg[2], alpha: 1 } })
      .flatten({ background: { r: bg[0], g: bg[1], b: bg[2] } }).png().toFile(out('apple-touch-icon.png')),
  ]);
})());

// Background music, when supplied
const song = src('music', 'wedding-song.mp3');
if (await stat(song).catch(() => null)) jobs.push(copyFile(song, out('media', 'wedding-song.mp3')));

await Promise.all(jobs);
console.log(`assets ready (${jobs.length} files checked)`);
