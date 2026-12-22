// Splits the supplied car (a flat PNG) into layers for "The Road to Us":
//   road-car-body.webp   the car with the two wheels and the loose end of the dupatta lifted out
//   road-wheel-{0,1}.webp each wheel as a disc centred on its hub, to be rotated
//   road-dupatta.webp    the loose end of the dupatta, to flutter
// Nothing is repainted: the wheels and fabric are cut along their own edges, and what lies
// behind them in the PNG is either transparent background or the dark wheel well.
import sharp from 'sharp';
import { CAR_PARTS as P } from '../src/road-car-parts.js';

const SCALE = 0.7085;                     // 1976 -> 1400 px, the size the page uses

const red = (r, g, b) => r > g + 30 && r > b + 22;

export async function buildCarLayers(carFile, outDir) {
  const { data, info } = await sharp(carFile).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const [W, H] = [info.width, info.height];
  if (W !== P.size[0] || H !== P.size[1]) throw new Error(`wedding-car.png must be ${P.size.join('×')}`);
  const body = Buffer.from(data);
  const px = (x, y) => (y * W + x) * 4;
  // wheels: a disc of the tyre's radius around each hub (soft 1 px edge), cut from the body
  // slightly inside that radius so the body's dark wheel well always closes over the seam
  const wheels = await Promise.all(P.wheels.map(async ({ c: [cx, cy], r }, i) => {
    const R = Math.ceil(r + 2), size = 2 * R, out = Buffer.alloc(size * size * 4);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const sx = Math.round(cx - R + x + 0.5), sy = Math.round(cy - R + y + 0.5);
      if (sx < 0 || sy < 0 || sx >= W || sy >= H) continue;
      const d = Math.hypot(cx - R + x + 0.5 - cx, cy - R + y + 0.5 - cy);
      const edge = Math.min(1, Math.max(0, r + 0.5 - d));
      const s = px(sx, sy), o = (y * size + x) * 4;
      data.copy(out, o, s, s + 3);
      out[o + 3] = Math.round(data[s + 3] * edge);
    }
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      const keep = Math.min(1, Math.max(0, d - (r - 2.5)));    // 0 inside r-2.5, fading to 1 at r-1.5
      body[px(x, y) + 3] = Math.round(body[px(x, y) + 3] * keep);
    }
    const out2 = `${outDir}/road-wheel-${i}.webp`;
    await sharp(out, { raw: { width: size, height: size, channels: 4 } })
      .resize(Math.round(size * SCALE)).webp({ quality: 90, alphaQuality: 100 }).toFile(out2);
    return { R };
  }));

  
  // the dupatta's loose end, left of the anchor and above the car (hair strands lying across it
  // near the anchor travel with it)
  const [bx, by, bw, bh] = P.dupatta.box;
  const fab = Buffer.alloc(bw * bh * 4);
  for (let x = 0; x < bw; x++) {
    // in each column the fabric reaches down to its lowest red pixel (plus its ink outline);
    // below that is the gap above the car, or the car itself
    let low = -1;
    for (let y = 0; y < bh; y++) { const s = px(bx + x, by + y); if (data[s + 3] > 40 && red(data[s], data[s + 1], data[s + 2])) low = y; }
    if (low < 0) continue;
    for (let y = 0; y <= Math.min(bh - 1, low + 3); y++) {
      const s = px(bx + x, by + y);
      if (!data[s + 3]) continue;
      if (y > low && !(data[s] > data[s + 1] + 12)) continue;      // the outline, not the car's edge
      data.copy(fab, (y * bw + x) * 4, s, s + 4);
      if (bx + x < P.dupatta.anchor) body[s + 3] = 0;           // lifted out of the body
    }
  }
  await sharp(fab, { raw: { width: bw, height: bh, channels: 4 } })
    .resize(Math.round(bw * SCALE)).webp({ quality: 90, alphaQuality: 100 }).toFile(`${outDir}/road-dupatta.webp`);

  await sharp(body, { raw: { width: W, height: H, channels: 4 } })
    .resize(Math.round(W * SCALE)).webp({ quality: 90, alphaQuality: 100 }).toFile(`${outDir}/road-car-body.webp`);
  return { wheels };
}
