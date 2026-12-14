/* The opening invitation: a parchment folio tied with jute twine around a
   bouquet of dried flowers and sealed with wax, plus the pressed-flower
   sprites that shower over the site afterwards.
   Palette comes from the pressed-flower ephemera in inspos/inspos_2:
   parchment, kraft, jute, dried-rose wine, mauve, dusty lavender, sepia ink. */

export const INK = {
  parchment: '#f2e7d1',
  kraft: '#d9c39c',
  kraftDeep: '#b8996c',
  sepia: '#6b4a2f',
  sepiaDeep: '#4a3220',
  jute: '#b8935e',
  juteDeep: '#8c6b3f',
  juteLight: '#dcc08e',
  wine: '#7c2b36',
  wineDeep: '#5a1a24',
  wineLight: '#9c4450',
  mauve: '#a8727f',
  blush: '#c79a9a',
  lavender: '#8a7a9e',
  lavenderLight: '#a596b6',
  cream: '#f4ead6',
  tan: '#c98d4e',
  ochre: '#c9a46a',
};

const f = n => +n.toFixed(2);
let seed = 3;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const reseed = s => { seed = s; };
const pick = a => a[(rnd() * a.length) | 0];

/* ---------------- Small dried-flower pieces ---------------- */

/* A gypsophila floret: a cream disc with a tan eye. */
const floret = (x, y, r) =>
  `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${INK.cream}" stroke="#cdb68e" stroke-width=".6"/>` +
  `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * .32)}" fill="${INK.ochre}"/>`;

/* A spray of baby's breath around a point, with thin branches back to it. */
function gypsophila(x, y, spread, n) {
  let br = '', fl = '';
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, d = spread * (.35 + rnd() * .65);
    const fx = x + Math.cos(a) * d, fy = y + Math.sin(a) * d * .8;
    br += `M${f(x)} ${f(y)}Q${f((x + fx) / 2 + (rnd() - .5) * 6)} ${f((y + fy) / 2)} ${f(fx)} ${f(fy)}`;
    fl += floret(fx, fy, 2.6 + rnd() * 1.8);
  }
  return `<path d="${br}" stroke="#a3845a" stroke-width=".7" fill="none" opacity=".8"/>${fl}`;
}

/* A dried rose seen from above: a dark cup with curled, lighter petal edges. */
function driedRose(x, y, r, rot = 0) {
  const petal = (k, a, fill) =>
    `<path d="M0 0C${f(-r * k * .95)} ${f(-r * k * .25)} ${f(-r * k * .85)} ${f(-r * k * 1.08)} 0 ${f(-r * k)}C${f(r * k * .85)} ${f(-r * k * 1.08)} ${f(r * k * .95)} ${f(-r * k * .25)} 0 0Z" transform="rotate(${f(a)})" fill="${fill}" stroke="#4f151f" stroke-width=".6" stroke-opacity=".55"/>` +
    `<path d="M${f(-r * k * .5)} ${f(-r * k * .86)}Q0 ${f(-r * k * 1.08)} ${f(r * k * .5)} ${f(-r * k * .86)}" transform="rotate(${f(a)})" fill="none" stroke="#a54a55" stroke-width="${f(Math.max(.6, r * .06))}" stroke-linecap="round" opacity=".75"/>`;
  let s = `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})">`;
  const outer = ['#6e2430', INK.wine, '#842f3b'];
  for (let i = 0; i < 5; i++) s += petal(1, i * 72 + rnd() * 16, outer[i % 3]);
  for (let i = 0; i < 4; i++) s += petal(.68, i * 90 + 36 + rnd() * 14, i % 2 ? '#8f3742' : INK.wine);
  for (let i = 0; i < 3; i++) s += petal(.42, i * 120 + 70, '#7a2832');
  s += `<circle r="${f(r * .18)}" fill="${INK.wineDeep}"/>`;
  s += `<path d="M${f(-r * .16)} ${f(r * .04)}c${f(r * .04)}-${f(r * .18)} ${f(r * .28)}-${f(r * .17)} ${f(r * .28)} 0" fill="none" stroke="#a54a55" stroke-width="${f(Math.max(.5, r * .05))}" stroke-linecap="round"/>`;
  return s + '</g>';
}

/* A five-petal pressed blossom. */
function pressedBlossom(x, y, r, petal, eye, rot = 0, n = 5) {
  let s = `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})">`;
  for (let i = 0; i < n; i++) s += `<ellipse cx="0" cy="${f(-r * .55)}" rx="${f(r * .42)}" ry="${f(r * .6)}" transform="rotate(${f(i * 360 / n)})" fill="${petal}" stroke="${INK.sepia}" stroke-width=".35" stroke-opacity=".35"/>`;
  return s + `<circle r="${f(r * .24)}" fill="${eye}"/></g>`;
}

/* A slender dried leaf with a midrib. */
const driedLeaf = (x, y, len, deg, fill) =>
  `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(deg)}) scale(${f(len / 40)})">
    <path d="M0 0C10-9 28-9 40 0C28 9 10 9 0 0Z" fill="${fill}"/>
    <path d="M1 0H37" stroke="${INK.sepia}" stroke-width=".8" opacity=".45"/></g>`;

/* A lavender sprig along a stem end, from (x0,y0) to (x1,y1). */
function lavender(x0, y0, x1, y1) {
  let s = `<path d="M${f(x0)} ${f(y0)}L${f(x1)} ${f(y1)}" stroke="#8c7a5a" stroke-width="1.1"/>`;
  const n = 9;
  for (let i = 0; i < n; i++) {
    const t = .35 + (i / n) * .65;
    const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
    const ang = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI;
    const side = i % 2 ? 1 : -1, sz = 2.2 + (1 - t) * 2.4;
    s += `<ellipse cx="${f(x + side * 2)}" cy="${f(y)}" rx="${f(sz * .6)}" ry="${f(sz)}" transform="rotate(${f(ang + 90 + side * 25)} ${f(x + side * 2)} ${f(y)})" fill="${i % 3 ? INK.lavender : INK.lavenderLight}"/>`;
  }
  return s;
}

/* ---------------- The bouquet ----------------
   viewBox -150 -260 300 400, tied at (0,0); stems run down to about y=130. */
export function bouquetArt() {
  reseed(11);
  const heads = [];
  for (let i = 0; i < 16; i++) {
    const a = Math.PI * (1.08 + (i / 15) * .84) + (rnd() - .5) * .12;
    const k = .55 + rnd() * .45;
    heads.push([Math.cos(a) * 112 * k, -150 + Math.sin(a) * 92 * k]);
  }
  for (let i = 0; i < 6; i++) heads.push([(rnd() - .5) * 120, -150 + (rnd() - .5) * 60]);
  let stems = '';
  const stem = (hx, hy) => {
    const bx = (rnd() - .5) * 26, by = 112 + rnd() * 24, tx = (rnd() - .5) * 10;
    return `<path d="M${f(bx)} ${f(by)}L${f(tx)} 0Q${f(tx + hx * .1)} -50 ${f(hx)} ${f(hy)}" stroke="${pick(['#8c6b45', '#a3845a', '#7a5a3a'])}" stroke-width="${f(1 + rnd() * .9)}" fill="none" stroke-linecap="round"/>`;
  };
  heads.forEach(([x, y]) => { stems += stem(x, y); });
  const roses = [[-40, -150, 19, 10], [32, -176, 17, -20], [6, -116, 15, 40], [-70, -112, 12, 5]];
  roses.forEach(([x, y]) => { stems += stem(x, y); });
  const lav = [[-72, -236, -56, -168], [80, -226, 62, -160], [-10, -254, -6, -186]];
  let lavs = '';
  lav.forEach(([x1, y1, x0, y0]) => { stems += stem(x0, y0); lavs += lavender(x0, y0, x1, y1); });

  let leaves = '';
  [[-8, -20, 46, 205], [8, -26, 44, -25], [-12, -54, 40, 230], [12, -60, 38, -50], [0, -78, 34, 250]].forEach(([x, y, l, d], i) => {
    leaves += driedLeaf(x, y, l, d, i % 2 ? '#b39466' : '#9c7c52');
  });

  let gyp1 = '', gyp2 = '';
  heads.forEach(([x, y], i) => {
    const g = gypsophila(x, y, 18 + rnd() * 10, 7 + ((rnd() * 5) | 0));
    if (i % 3) gyp1 += g; else gyp2 += g;
  });

  let rs = '';
  roses.forEach(([x, y, r, rot]) => { rs += driedRose(x, y, r, rot); });

  let small = '';
  [[-96, -150], [92, -138], [56, -214], [-58, -206]].forEach(([x, y], i) => {
    small += i % 2
      ? pressedBlossom(x, y, 7, INK.tan, '#8a5a2c', rnd() * 60)
      : pressedBlossom(x, y, 6.5, INK.mauve, INK.wineDeep, rnd() * 60);
  });

  const cut = [];
  for (let i = 0; i < 10; i++) cut.push(`<circle cx="${f((rnd() - .5) * 24)}" cy="${f(118 + rnd() * 18)}" r="1.1" fill="${INK.sepiaDeep}" opacity=".5"/>`);

  return `<svg viewBox="-150 -260 300 400" aria-hidden="true" focusable="false">
    ${leaves}${stems}${lavs}${gyp1}${rs}${small}${gyp2}${cut.join('')}
  </svg>`;
}

/* ---------------- The jute bow ----------------
   viewBox -110 -60 220 170, knot at (0,0). */
export function bowArt() {
  const loops = [
    'M0 0C-26-40-92-50-90-10C-88 20-34 14 0 0',
    'M0 0C26-40 92-50 90-10C88 20 34 14 0 0',
    'M0 0C-12 30-30 62-52 98',
    'M0 0C10 34 26 66 44 104',
  ];
  const rope = d =>
    `<path d="${d}" stroke="${INK.jute}" stroke-width="6.5" fill="none" stroke-linecap="round"/>` +
    `<path d="${d}" stroke="${INK.juteDeep}" stroke-width="6.5" fill="none" stroke-dasharray="1.6 2.8" opacity=".55"/>` +
    `<path d="${d}" stroke="${INK.juteLight}" stroke-width="1.3" fill="none" opacity=".7" transform="translate(-.8 -1.2)"/>`;
  const fray = (x, y) => `<path d="M${x} ${y}l-3 7M${x} ${y}l1 8M${x} ${y}l4 6" stroke="${INK.juteDeep}" stroke-width="1" stroke-linecap="round"/>`;
  return `<svg viewBox="-110 -60 220 170" aria-hidden="true" focusable="false">
    ${loops.map(rope).join('')}
    ${fray(-52, 98)}${fray(44, 104)}
    <ellipse rx="10" ry="8" fill="${INK.juteDeep}"/>
    <ellipse rx="10" ry="8" fill="${INK.jute}" stroke="${INK.juteDeep}" stroke-dasharray="1.6 2.4" stroke-width="2"/>
  </svg>`;
}

/* ---------------- The wax seal ----------------
   viewBox -60 -60 120 120: an irregular puddle of wine wax with a pressed disc. */
export function sealArt() {
  reseed(29);
  const pts = [];
  const N = 40;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const r = 50 + Math.sin(a * 3 + 1) * 1.8 + Math.sin(a * 7) * 1.2 + (rnd() - .5) * 2.6;
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  let d = `M${f((pts[0][0] + pts[N - 1][0]) / 2)} ${f((pts[0][1] + pts[N - 1][1]) / 2)}`;
  for (let i = 0; i < N; i++) {
    const p = pts[i], q = pts[(i + 1) % N];
    d += `Q${f(p[0])} ${f(p[1])} ${f((p[0] + q[0]) / 2)} ${f((p[1] + q[1]) / 2)}`;
  }
  let ring = '';
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * 360;
    ring += `<path d="M0-31c1.4-2 1.4-4 0-6-1.4 2-1.4 4 0 6Z" transform="rotate(${a})" fill="#e9c3b6" opacity=".38"/>`;
  }
  return `<svg viewBox="-60 -60 120 120" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="waxG" cx=".36" cy=".3" r=".8">
        <stop offset="0" stop-color="#a5444f"/><stop offset=".45" stop-color="${INK.wine}"/><stop offset="1" stop-color="${INK.wineDeep}"/>
      </radialGradient>
      <radialGradient id="waxIn" cx=".6" cy=".7" r=".75">
        <stop offset="0" stop-color="#7f2a36"/><stop offset="1" stop-color="#651c28"/>
      </radialGradient>
    </defs>
    <path d="${d}" fill="url(#waxG)"/>
    <path d="${d}" fill="none" stroke="#c2626c" stroke-width="1" opacity=".35" transform="translate(-.6 -.8)"/>
    <circle r="38" fill="url(#waxIn)"/>
    <circle r="38" fill="none" stroke="#3f0f17" stroke-width="1.6" opacity=".45" transform="translate(.8 1)"/>
    <circle r="38" fill="none" stroke="#d47c84" stroke-width="1" opacity=".35" transform="translate(-.6 -.8)"/>
    ${ring}
  </svg>`;
}

/* ---------------- Pressed botanicals on the folio ---------------- */

/* A tall pressed vine, 80 wide and h tall, for the outer edge of a flap. */
export function pressedVineArt(h) {
  reseed(17);
  h = Math.max(200, Math.round(h));
  let stem = 'M40 ' + h, parts = '';
  const step = 52;
  let i = 0;
  for (let y = h; y > 30; y -= step, i++) {
    const dir = i % 2 ? 1 : -1;
    stem += `C${40 + dir * 14} ${y - step * .3} ${40 + dir * 14} ${y - step * .7} 40 ${y - step}`;
    const yy = y - step * .5, xx = 40 + dir * 10;
    parts += driedLeaf(xx, yy, 24 + rnd() * 8, dir > 0 ? -30 - rnd() * 20 : 210 + rnd() * 20, i % 3 ? '#a88a5e' : '#b89a6c');
    parts += driedLeaf(xx, yy + 8, 18 + rnd() * 6, dir > 0 ? 20 : 160, '#9c7c52');
    if (i % 3 === 0) parts += pressedBlossom(40 - dir * 16, yy - 6, 7.5, '#efe2c6', '#b5895a', rnd() * 60);
    else if (i % 3 === 1) parts += pressedBlossom(40 - dir * 15, yy - 4, 5.5, INK.blush, INK.wine, rnd() * 60);
    else parts += gypsophila(40 - dir * 16, yy - 6, 10, 5);
  }
  parts += driedRose(40, 26, 12, 15);
  return `<svg viewBox="0 0 80 ${h}" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
    <path d="${stem}" stroke="${INK.sepia}" stroke-width="1.3" fill="none" opacity=".75"/>${parts}</svg>`;
}

/* A pressed spray for a flap's corner: fern, gypsophila, ginkgo and a viola. 300 × 300, rooted bottom-left. */
export function pressedSprayArt() {
  reseed(41);
  let fern = '<path d="M20 290C70 230 120 170 200 120" stroke="#8a6a45" stroke-width="1.4" fill="none"/>';
  for (let i = 1; i < 16; i++) {
    const t = i / 16;
    const x = 20 + (200 - 20) * t, y = 290 - (290 - 120) * (t * .9 + t * t * .1);
    const len = 26 * (1 - t * .7);
    fern += driedLeaf(x, y, len, -20 - 70 * (1 - t) - 40, '#a3845a') + driedLeaf(x, y, len, 70 - 40 * t, '#9c7c52');
  }
  const ginkgo = (x, y, s, rot) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    <path d="M0 0L0-34" stroke="#a3845a" stroke-width="1.4"/>
    <path d="M0-30C-26-34-34-58-26-70C-14-62 14-62 26-70C34-58 26-34 0-30Z" fill="${INK.ochre}"/>
    <path d="M0-31L-14-64M0-31L-4-68M0-31L6-68M0-31L16-64" stroke="#a87e45" stroke-width=".6" opacity=".6"/>
    <path d="M0-66V-56" stroke="#a87e45" stroke-width="1.6"/></g>`;
  const viola = (x, y, r) => `<g transform="translate(${x} ${y})">
    ${[[-r * .55, -r * .5, -20], [r * .55, -r * .5, 20], [-r * .7, r * .2, -60], [r * .7, r * .2, 60]].map(([a, b, d]) =>
      `<ellipse cx="${f(a)}" cy="${f(b)}" rx="${f(r * .55)}" ry="${f(r * .7)}" transform="rotate(${d} ${f(a)} ${f(b)})" fill="${INK.lavender}"/>`).join('')}
    <ellipse cx="0" cy="${f(r * .55)}" rx="${f(r * .7)}" ry="${f(r * .6)}" fill="${INK.lavenderLight}"/>
    <path d="M0 0l-4 8M0 0v10M0 0l4 8" stroke="#4e3a52" stroke-width=".8"/>
    <circle r="${f(r * .16)}" fill="${INK.ochre}"/></g>`;
  let gyp = '<path d="M60 290C80 240 110 200 150 170M100 222C120 205 150 196 180 196M84 250C70 220 64 200 70 176" stroke="#a3845a" stroke-width="1" fill="none"/>';
  gyp += gypsophila(150, 170, 18, 9) + gypsophila(180, 196, 16, 8) + gypsophila(70, 176, 16, 8) + gypsophila(126, 186, 12, 6);
  return `<svg viewBox="0 0 300 300" aria-hidden="true" focusable="false">
    ${fern}${ginkgo(230, 250, 1, 30)}${gyp}${viola(250, 160, 16)}${driedRose(110, 262, 15, 0)}
    ${pressedBlossom(200, 220, 8, INK.tan, '#8a5a2c', 10)}${pressedBlossom(40, 210, 7, INK.blush, INK.wine, 30)}
  </svg>`;
}

/* ---------------- Shower sprites ----------------
   Small dried flowers and petals that drift across the site, each drawn in a 64 × 64 box. */
export function showerSprites() {
  reseed(5);
  const wrap = (body, w = 1) => ({ w, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="-32 -32 64 64">${body}</svg>` });
  const petal = (fill, edge) => `<path d="M0-26C14-20 18 2 0 26C-18 2-14-20 0-26Z" fill="${fill}"/><path d="M0-22C8-14 8 8 0 22" stroke="${edge}" stroke-width="1.2" fill="none" opacity=".5"/>`;
  const sprig = () => {
    let s = '<path d="M-14 26C-6 8 0-4 4-14M-2 4C6 0 12-6 16-14M-8 14C-16 6-20-2-20-10" stroke="#a3845a" stroke-width="1.3" fill="none"/>';
    [[4, -16], [16, -16], [-20, -12], [10, -4], [-6, -6], [0, -22], [-14, -2]].forEach(([x, y]) => { s += floret(x, y, 4.2); });
    return s;
  };
  return [
    wrap(petal(INK.wine, INK.wineDeep), 3),
    wrap(petal(INK.blush, INK.mauve), 2),
    wrap(petal(INK.mauve, INK.wineDeep), 2),
    wrap(pressedBlossom(0, 0, 24, '#efe2c6', '#b5895a', 0), 2),
    wrap(pressedBlossom(0, 0, 22, INK.blush, INK.wine, 20), 2),
    wrap(pressedBlossom(0, 0, 22, INK.lavender, '#4e3a52', 10, 4), 1.5),
    wrap(pressedBlossom(0, 0, 22, INK.tan, '#8a5a2c', 0), 1.5),
    wrap(sprig(), 2),
    wrap(driedRose(0, 0, 22, 0), 1),
  ];
}
