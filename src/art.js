/* Drawn artwork, all plain SVG strings:
   the cusped jharokha arch, the ribbon-tied invitation, soft florals and drapes,
   the royal garden behind the hero arch, and the Rang Lageya pastel garden. */

const f = n => +n.toFixed(2);

/* Seeded random, so every drawing comes out the same on every visit. */
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const reseed = s => { seed = s; };

/* ---------------- The cusped arch ----------------
   A Rajput cusped arch in a 0..1 box (objectBoundingBox units).
   spring = where the straight sides end, lobes = scallops per side. */
export function archPath({ spring = 0.34, lobes = 4, depth = 0.32 } = {}) {
  const tMax = Math.PI / 3;
  const pt = (t, side) => {
    const x = ((1 - Math.cos(t)) / (1 - Math.cos(tMax))) * 0.5;
    const y = spring * (1 - Math.sin(t) / Math.sin(tMax));
    return [side < 0 ? x : 1 - x, y];
  };
  const centre = [0.5, spring + 0.25];
  const r4 = n => +n.toFixed(4);
  const lobe = (a, b) => {
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    let nx = b[1] - a[1], ny = -(b[0] - a[0]);
    const len = Math.hypot(nx, ny) || 1;
    nx /= len; ny /= len;
    if ((mx - centre[0]) * nx + (my - centre[1]) * ny < 0) { nx = -nx; ny = -ny; }
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) * depth;
    return `Q${r4(mx + nx * d)} ${r4(my + ny * d)} ${r4(b[0])} ${r4(b[1])}`;
  };
  const left = [], right = [];
  for (let i = 0; i <= lobes; i++) {
    const t = (i / lobes) * tMax;
    left.push(pt(t, -1));
    right.push(pt(t, 1));
  }
  let d = `M0 1V${r4(spring)}`;
  for (let i = 0; i < lobes; i++) d += lobe(left[i], left[i + 1]);
  for (let i = lobes; i > 0; i--) d += lobe(right[i], right[i - 1]);
  return d + 'V1Z';
}

/* A data: URL of the arch, for CSS masks (the hero wall's opening). */
export const archMaskUrl = (shape = {}) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1' preserveAspectRatio='none'><path d='${archPath(shape)}'/></svg>`)}")`;

/* Shared <defs>: the arch clip paths used by every .arch element. */
export function defs() {
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
    <defs>
      <clipPath id="arch" clipPathUnits="objectBoundingBox"><path d="${archPath()}"/></clipPath>
      <clipPath id="arch-soft" clipPathUnits="objectBoundingBox"><path d="${archPath({ spring: 0.26, lobes: 3 })}"/></clipPath>
    </defs>
  </svg>`;
}

/* An arch window: picture inside, a double gold outline around it. */
export function archFrame(inner, { soft = false, cls = '' } = {}) {
  const shape = soft ? archPath({ spring: 0.26, lobes: 3 }) : archPath();
  const d = shape.replace(/V1Z$/, 'V1'); // outline stays open at the bottom
  return `<div class="arch ${cls}">
    <div class="arch-pic" style="clip-path:url(#${soft ? 'arch-soft' : 'arch'})">${inner}</div>
    <svg class="arch-line" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
      <path class="l1" d="${d}" pathLength="1"/>
    </svg>
    <svg class="arch-line outer" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
      <path class="l2" d="${d}" pathLength="1"/>
    </svg>
  </div>`;
}

/* ---------------- Little botanical pieces ---------------- */
const LEAF = 'M0 0C6-8 20-10 30 0C20 10 6 8 0 0Z';
const leaf = (x, y, len, deg, fill, op = 1) =>
  `<path d="${LEAF}" transform="translate(${f(x)} ${f(y)}) rotate(${f(deg)}) scale(${f(len / 30)})" fill="${fill}" opacity="${op}"/>`;

/* A soft garden rose: a ring of petals around a cupped centre. */
function rose(x, y, r, outer, inner, line) {
  let s = `<g transform="translate(${f(x)} ${f(y)})">`;
  for (let i = 0; i < 6; i++) {
    const a = i * 60 + rnd() * 14;
    s += `<ellipse cx="0" cy="${f(-r * 0.42)}" rx="${f(r * 0.5)}" ry="${f(r * 0.44)}" transform="rotate(${f(a)})" fill="${outer}"/>`;
  }
  s += `<circle r="${f(r * 0.56)}" fill="${inner}"/>`;
  s += `<path d="M${f(-r * .3)} ${f(r * .05)}c${f(r * .1)}-${f(r * .32)} ${f(r * .5)}-${f(r * .3)} ${f(r * .5)} 0M${f(-r * .14)} ${f(r * .12)}c${f(r * .06)}-${f(r * .16)} ${f(r * .26)}-${f(r * .14)} ${f(r * .26)} 0" fill="none" stroke="${line}" stroke-width="${f(Math.max(.6, r * .045))}" stroke-linecap="round" opacity=".4"/>`;
  return s + '</g>';
}

/* A five-petal blossom (jasmine, bougainvillea bract, small florals). */
function blossom(x, y, r, petal, centre, n = 5, rot = 0) {
  let s = `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})">`;
  for (let i = 0; i < n; i++) s += `<ellipse cx="0" cy="${f(-r * .55)}" rx="${f(r * .42)}" ry="${f(r * .58)}" transform="rotate(${f(i * 360 / n)})" fill="${petal}"/>`;
  return s + `<circle r="${f(r * .22)}" fill="${centre}"/></g>`;
}

/* A hanging lilac / wisteria raceme. */
function raceme(x, y, len, colors) {
  let s = `<path d="M${f(x)} ${f(y)}q${f(len * .08)} ${f(len * .5)} 0 ${f(len)}" stroke="#8aa88f" stroke-width="1" fill="none" opacity=".6"/>`;
  const n = Math.round(len / 5);
  for (let i = 0; i < n; i++) {
    const t = i / n, w = (1 - t) * len * .17 + 2;
    const cx = x + Math.sin(t * 3) * 2 + (rnd() - .5) * w, cy = y + t * len;
    s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(2.2 + (1 - t) * 2.4)}" fill="${colors[i % colors.length]}" opacity="${f(.75 + rnd() * .25)}"/>`;
  }
  return s;
}

/* A bougainvillea spray: papery bracts in clusters of three, among leaves. */
function bougainvillea(cx, cy, spread, count, palette = ['#e98fb2', '#f2adc6', '#d9729b', '#f7c6d6']) {
  let s = '';
  for (let i = 0; i < count; i++) {
    const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * spread;
    const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * .7;
    if (rnd() < .35) s += leaf(x, y, 12 + rnd() * 10, rnd() * 360, rnd() < .5 ? '#8fb795' : '#a9cba9', .9);
    else s += blossom(x, y, 5 + rnd() * 5, palette[(rnd() * palette.length) | 0], '#fbeedd', 3, rnd() * 120);
  }
  return s;
}

/* Decorative floral cluster: roses, buds, leaves and lilac sprigs (used in corners). */
export function florals({ w = 320, h = 320, s = 11, tone = 'blush' } = {}) {
  reseed(s);
  const sets = {
    blush: [['#f4c7cb', '#fbe2e1', '#d99aa2'], ['#f9d9c3', '#fdeee2', '#dfa785'], ['#fbeee4', '#fff8f1', '#d7b9a6']],
    lilac: [['#dccbeb', '#efe5f6', '#a98fc7'], ['#f4c7cb', '#fbe2e1', '#d99aa2'], ['#fbeee4', '#fff8f1', '#d7b9a6']],
  }[tone];
  let leaves = '', roses = '', sprigs = '';
  for (let i = 0; i < 22; i++) {
    const x = rnd() * w * .9, y = rnd() * h * .9;
    leaves += leaf(x, y, 26 + rnd() * 30, rnd() * 360, ['#a9c9ad', '#bcd8bf', '#94b89b', '#c9dfc4'][i % 4], .85);
  }
  for (let i = 0; i < 4; i++) sprigs += raceme(30 + rnd() * (w - 60), 20 + rnd() * h * .5, 40 + rnd() * 40, ['#cdb9e3', '#dccbeb', '#b9a2d6']);
  for (let i = 0; i < 7; i++) {
    const c = sets[i % 3];
    roses += rose(30 + rnd() * (w - 60), 30 + rnd() * (h - 60), 16 + rnd() * 18, c[0], c[1], c[2]);
  }
  let buds = '';
  for (let i = 0; i < 14; i++) buds += blossom(rnd() * w, rnd() * h, 4 + rnd() * 4, i % 2 ? '#fffaf2' : '#f6d4d6', '#e9c98f');
  return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">${leaves}${sprigs}${roses}${buds}</svg>`;
}

/* A single fine sprig in gold line, for section headings. */
export function goldSprig() {
  return `<svg class="sprig" viewBox="0 0 160 24" aria-hidden="true" focusable="false">
    <path d="M4 12H66M94 12H156" stroke="currentColor" stroke-width=".8"/>
    <path d="M80 4c4 4 4 12 0 16-4-4-4-12 0-16zM68 12c4-3 8-3 10 0-2 3-6 3-10 0zM92 12c-4-3-8-3-10 0 2 3 6 3 10 0z" fill="none" stroke="currentColor" stroke-width=".9"/>
    <circle cx="80" cy="12" r="1.4" fill="currentColor"/>
  </svg>`;
}

/* ---------------- The invitation: emerald and antique gold ---------------- */
const GOLD = '#b38d50';

/* Lotus line drawing centred on (0,0), used on the hero arch. */
const lotus = (scale = 1) => `<g transform="scale(${scale})" fill="none" stroke="${GOLD}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M0-22c8 8 8 26 0 34-8-8-8-26 0-34z"/>
  <path d="M-4 10c-14-2-24-12-26-26 12 2 22 10 26 20M4 10c14-2 24-12 26-26-12 2-22 10-26 20"/>
  <path d="M-10 12c-14 4-28 0-36-8M10 12c14 4 28 0 36-8"/>
  <path d="M-30 16H30"/>
  <circle cx="0" cy="-28" r="2" fill="${GOLD}" stroke="none"/>
</g>`;

/* Shared gold gradients for the invitation ornaments (one hidden <svg>). */
export function goldDefs() {
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
    <linearGradient id="gfill" x1="0" x2=".3" y1="0" y2="1">
      <stop offset="0" stop-color="#f6e4ad"/><stop offset=".45" stop-color="#d4ab5c"/><stop offset="1" stop-color="#94692b"/>
    </linearGradient>
    <linearGradient id="gline" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0" stop-color="#f1d793"/><stop offset=".5" stop-color="#c89a4b"/><stop offset="1" stop-color="#e7c77f"/>
    </linearGradient>
  </defs></svg>`;
}

const G_STROKE = 'stroke="url(#gline)" fill="none" stroke-linecap="round" stroke-linejoin="round"';
const gLeaf = (x, y, len, deg) =>
  `<path d="M0 0C7-9 22-11 32 0C22 11 7 9 0 0Z" transform="translate(${f(x)} ${f(y)}) rotate(${f(deg)}) scale(${f(len / 32)})" fill="url(#gfill)"/>`;
const gFlower = (x, y, r, n = 8) => {
  let s = `<g transform="translate(${f(x)} ${f(y)})">`;
  for (let i = 0; i < n; i++) s += `<ellipse cx="0" cy="${f(-r * .58)}" rx="${f(r * .3)}" ry="${f(r * .5)}" transform="rotate(${f(i * 360 / n)})" fill="url(#gfill)"/>`;
  return s + `<circle r="${f(r * .32)}" fill="#8a6128"/><circle r="${f(r * .18)}" fill="#f3dd9f"/></g>`;
};
const gBud = (x, y, r, deg) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(deg)})">
  <path d="M0 ${f(r)}C${f(-r * .9)} ${f(r * .2)} ${f(-r * .5)} ${f(-r)} 0 ${f(-r * 1.3)}C${f(r * .5)} ${f(-r)} ${f(r * .9)} ${f(r * .2)} 0 ${f(r)}Z" fill="url(#gfill)"/>
  <path d="M0 ${f(r)}V${f(-r * .7)}" stroke="#8a6128" stroke-width=".8" opacity=".6"/></g>`;
/* An acanthus scroll: a sweeping stem that curls into a spiral, with leaves along it. */
const gScroll = (x, y, s, deg = 0, flip = false) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(deg)}) scale(${flip ? -s : s} ${s})">
  <path d="M0 0C18-24 52-28 68-8 80 8 70 26 54 25 42 24 38 12 47 7 53 4 58 10 55 15" ${G_STROKE} stroke-width="${f(2.2 / s)}"/>
  ${gLeaf(16, -16, 20, -60)}${gLeaf(36, -24, 18, -10)}${gLeaf(60, -20, 14, 40)}
</g>`;

/* Crest that sits on the apex of the arch. Centred on (0,0) at its base. */
export function crestArt() {
  const half = `${gScroll(-14, -8, .9, 200, false)}${gScroll(-70, -14, .62, 190, false)}${gBud(-118, -26, 8, -70)}${gLeaf(-40, -40, 22, -150)}${gFlower(-96, -44, 9, 6)}`;
  return `<svg viewBox="-150 -110 300 120" aria-hidden="true" focusable="false">
    <g>${half}</g><g transform="scale(-1 1)">${half}</g>
    <path d="M0-14C14-34 14-70 0-94-14-70-14-34 0-14Z" fill="url(#gfill)"/>
    <path d="M-4-16C-26-24-40-46-42-70-22-60-8-42-4-16ZM4-16C26-24 40-46 42-70 22-60 8-42 4-16Z" fill="url(#gfill)" opacity=".9"/>
    <path d="M0-20V-86" stroke="#8a6128" stroke-width="1" opacity=".55"/>
    ${gFlower(0, -100, 7, 6)}
    <path d="M-60 0H60" stroke="url(#gline)" stroke-width="1.6"/>
    <circle cx="0" cy="0" r="3" fill="url(#gfill)"/>
  </svg>`;
}

/* A climbing vine for either side of the arch; 60 wide, h tall. */
export function vineArt(h, side) {
  h = Math.max(120, Math.round(h));
  let stem = 'M30 0', parts = '';
  const step = 64;
  for (let y = 0, i = 0; y < h; y += step, i++) {
    const dir = i % 2 ? 1 : -1;
    stem += `C${30 + dir * 22} ${y + step * .3} ${30 + dir * 22} ${y + step * .7} 30 ${y + step}`;
    const yy = y + step * .5;
    parts += gScroll(30 + dir * 4, yy, .34, dir > 0 ? -20 : 200, dir < 0);
    parts += gLeaf(30, yy - 18, 16, dir > 0 ? -40 : 220);
    if (i % 2 === 0) parts += gFlower(30 - dir * 14, yy + 14, 6.5, 6);
    else parts += gBud(30 - dir * 12, yy + 12, 5, dir * 30);
  }
  return `<svg viewBox="0 0 60 ${h}" preserveAspectRatio="xMidYMin meet" aria-hidden="true" focusable="false" style="${side === 'r' ? 'transform:scaleX(-1)' : ''}">
    <path d="${stem}" ${G_STROKE} stroke-width="1.6"/>${parts}</svg>`;
}

/* Corner ornament for the frame around the whole screen (top-left; mirror for others). */
export function cornerArt() {
  return `<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">
    <path d="M14 196V30Q14 14 30 14H196" ${G_STROKE} stroke-width="1.8"/>
    <path d="M24 196V36Q24 24 36 24H196" ${G_STROKE} stroke-width=".8" opacity=".7"/>
    ${gFlower(44, 44, 16, 8)}
    ${gScroll(62, 40, .7, 0)}${gScroll(40, 62, .7, 90, true)}
    ${gScroll(116, 34, .45, -6)}${gScroll(34, 116, .45, 96, true)}
    ${gBud(150, 28, 6, 90)}${gBud(28, 150, 6, 180)}
    ${gLeaf(66, 66, 26, 45)}
  </svg>`;
}

/* Band that sits under the arch, at the base of the invitation. */
export function baseArt() {
  const half = `${gScroll(-16, 0, .8, 180, false)}${gScroll(-80, -2, .55, 185, false)}${gLeaf(-130, -4, 20, 180)}`;
  return `<svg viewBox="-160 -30 320 50" aria-hidden="true" focusable="false">
    <g>${half}</g><g transform="scale(-1 1)">${half}</g>${gFlower(0, 0, 13, 8)}</svg>`;
}

/* The I&A monogram in a double gold ring. */
export function monogramArt() {
  return `<svg viewBox="-40 -40 80 80" aria-hidden="true" focusable="false">
    <circle r="37" fill="none" stroke="url(#gline)" stroke-width="1.6"/>
    <circle r="32" fill="none" stroke="url(#gline)" stroke-width=".7"/>
    ${[0, 90, 180, 270].map(a => `<circle cx="0" cy="-37" r="2.4" fill="url(#gfill)" transform="rotate(${a})"/>`).join('')}
    <text x="0" y="9" text-anchor="middle" class="mono-t">I<tspan class="mono-amp">&amp;</tspan>A</text>
  </svg>`;
}

/* Gold outlines that follow the invitation's arch, drawn a little further out each time. */
export function inviteTrim(shape) {
  const d = archPath(shape).replace(/V1Z$/, 'V1');
  const layer = (cls, inset) => `<svg class="trim ${cls}" style="inset:${-inset}px;width:calc(100% + ${inset * 2}px);height:calc(100% + ${inset}px)" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="${d}" pathLength="600"/></svg>`;
  return layer('t-rim', 0) + layer('t-bead', 9) + layer('t-line', 17) + layer('t-line2', 23);
}

/* The same outline drawn just inside the ivory centre. */
export function inviteInnerLine(shape) {
  const d = archPath(shape).replace(/V1Z$/, 'V1');
  return `<svg class="inner-line" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;
}

/* ---------------- The royal garden (hero) ----------------
   1600 × 1200, vanishing point at the centre (800, 600).
   The pool's place here matches GARDEN.pool in data.js. */
export function gardenArt() {
  reseed(23);
  const VX = 800, HZ = 612;
  const hw = y => 40 + ((y - HZ) / (1200 - HZ)) * 460; // path half-width at y
  const sc = y => (y - HZ + 30) / (1200 - HZ + 30);    // perspective scale at y

  // distant tree line
  let far = '';
  for (let x = -40; x < 1660; x += 46 + rnd() * 30) {
    const r = 38 + rnd() * 34;
    far += `<circle cx="${f(x)}" cy="${f(HZ - r * .45)}" r="${f(r)}" fill="${rnd() < .5 ? '#bcd4b8' : '#c8ddc0'}"/>`;
  }
  // large framing trees left and right
  const canopy = (cx, cy, r, n) => {
    let s = '';
    for (let i = 0; i < n; i++) {
      const a = rnd() * 6.28, d = rnd() * r;
      s += `<circle cx="${f(cx + Math.cos(a) * d)}" cy="${f(cy + Math.sin(a) * d * .7)}" r="${f(r * (.35 + rnd() * .3))}" fill="${['#9fc29f', '#b2cfac', '#8db592', '#c4dcbc'][i % 4]}"/>`;
    }
    return s;
  };
  const trees = `<rect x="168" y="520" width="18" height="200" fill="#a88b6b"/><rect x="1412" y="520" width="18" height="200" fill="#a88b6b"/>
    ${canopy(170, 440, 190, 26)}${canopy(1430, 430, 200, 26)}`;

  // the pavilion at the end of the path: an ivory chhatri with three arches
  const pav = `<g id="pav">
    <rect x="690" y="586" width="220" height="30" fill="#f2e4cc"/>
    <rect x="680" y="610" width="240" height="10" fill="#e6d3b4"/>
    <rect x="704" y="520" width="192" height="68" fill="#f7ecd9"/>
    ${[728, 778, 828].map(x => `<path d="M${x} 588V548q22-26 44 0V588Z" fill="#d6c3a3" opacity=".75"/>`).join('')}
    <rect x="698" y="512" width="204" height="10" fill="#efe0c6"/>
    <path d="M740 512q60-90 120 0Z" fill="#f8eedd"/>
    <path d="M760 512q40-60 80 0" fill="none" stroke="#e2cfae" stroke-width="2"/>
    <path d="M700 512q20-36 40 0ZM860 512q20-36 40 0Z" fill="#f8eedd"/>
  </g>`;

  // the lawn, path and reflecting pool
  const pathPts = `${VX - 40},${HZ} ${VX + 40},${HZ} ${VX + 500},1200 ${VX - 500},1200`;
  const P = { t: 720, b: 1000 };
  const pw = y => hw(y) * .55;
  const pool = `${f(VX - pw(P.t))},${P.t} ${f(VX + pw(P.t))},${P.t} ${f(VX + pw(P.b))},${P.b} ${f(VX - pw(P.b))},${P.b}`;
  const coping = `${f(VX - pw(P.t) - 8)},${P.t - 5} ${f(VX + pw(P.t) + 8)},${P.t - 5} ${f(VX + pw(P.b) + 18)},${P.b + 10} ${f(VX - pw(P.b) - 18)},${P.b + 10}`;

  // cypress rows and flower beds along the path
  let rows = '', beds = '';
  const ys = [640, 662, 692, 732, 786, 858, 952, 1076];
  ys.forEach((y, i) => {
    const s = sc(y), h = 40 + s * 300, w = 10 + s * 52;
    for (const side of [-1, 1]) {
      const x = VX + side * (hw(y) + 22 + s * 60);
      rows += `<path d="M${f(x)} ${f(y - h)}C${f(x + w * .62)} ${f(y - h * .7)} ${f(x + w * .55)} ${f(y - h * .12)} ${f(x)} ${f(y)}C${f(x - w * .55)} ${f(y - h * .12)} ${f(x - w * .62)} ${f(y - h * .7)} ${f(x)} ${f(y - h)}Z" fill="${i % 2 ? '#7fa58a' : '#89ad91'}"/>`;
      rows += `<path d="M${f(x)} ${f(y - h)}C${f(x + w * .62)} ${f(y - h * .7)} ${f(x + w * .55)} ${f(y - h * .12)} ${f(x)} ${f(y)}Z" fill="#a3c4a6" opacity=".55"/>`;
    }
    if (i > 1) {
      for (const side of [-1, 1]) {
        const x0 = VX + side * (hw(y) + 4);
        for (let k = 0; k < 4 + i * 2; k++) {
          const xx = x0 + side * rnd() * (14 + s * 70), yy = y - rnd() * s * 14;
          beds += blossom(xx, yy, 2 + s * 7, ['#f2b8c6', '#d8c4ea', '#fff4ea', '#f6c9b0'][k % 4], '#f3dca8', 5, rnd() * 60);
        }
      }
    }
  });

  // bougainvillea along the garden walls
  let bloom = '';
  bloom += `<path d="M0 660L560 600V650L0 760Z" fill="#efe1c8"/><path d="M1600 660L1040 600V650L1600 760Z" fill="#efe1c8"/>`;
  bloom += bougainvillea(220, 640, 170, 140) + bougainvillea(470, 610, 90, 70);
  bloom += bougainvillea(1380, 640, 170, 140) + bougainvillea(1130, 610, 90, 70);

  // foreground beds
  let front = '';
  for (let i = 0; i < 26; i++) {
    const side = i % 2 ? 1 : -1, x = VX + side * (560 + rnd() * 340), y = 1110 + rnd() * 90;
    front += rose(x, y, 14 + rnd() * 14, ['#f4c7cb', '#f9d9c3', '#fbeee4', '#e7d6f0'][i % 4], '#fff4ee', '#d9a0a6');
    front += leaf(x - 20, y + 8, 30, 160 + rnd() * 40, '#9cc19f') + leaf(x + 18, y + 6, 28, -20 + rnd() * 30, '#b3d3b0');
  }

  return `<svg class="garden-svg" viewBox="0 0 1600 1200" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A sunlit royal garden: bougainvillea along the walls, a long path between cypress trees and a still reflecting pool leading to an ivory pavilion">
    <defs>
      <linearGradient id="g-sky" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stop-color="#c9dfee"/><stop offset=".38" stop-color="#e9eee6"/><stop offset=".5" stop-color="#fbeedb"/><stop offset=".52" stop-color="#fde7cf"/>
      </linearGradient>
      <radialGradient id="g-sun" cx="62%" cy="26%" r="45%">
        <stop offset="0" stop-color="#fffaf0" stop-opacity=".95"/><stop offset="1" stop-color="#fff6e6" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="g-lawn" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stop-color="#d5e5c7"/><stop offset="1" stop-color="#aecda2"/>
      </linearGradient>
      <linearGradient id="g-path" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stop-color="#f4e7d1"/><stop offset="1" stop-color="#e8d3b2"/>
      </linearGradient>
      <linearGradient id="g-water" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stop-color="#e3eef2"/><stop offset=".45" stop-color="#bcd6e6"/><stop offset="1" stop-color="#9fc2da"/>
      </linearGradient>
      <clipPath id="g-pool"><polygon points="${pool}"/></clipPath>
    </defs>
    <rect width="1600" height="1200" fill="url(#g-sky)"/>
    <rect width="1600" height="1200" fill="url(#g-sun)"/>
    ${far}
    ${pav}
    <rect y="${HZ}" width="1600" height="${1200 - HZ}" fill="url(#g-lawn)"/>
    ${trees}
    ${bloom}
    <polygon points="${pathPts}" fill="url(#g-path)"/>
    <path d="M${VX - 40} ${HZ}L${VX - 500} 1200M${VX + 40} ${HZ}L${VX + 500} 1200" stroke="#d8c09b" stroke-width="3"/>
    ${[680, 760, 870, 1020].map(y => `<path d="M${f(VX - hw(y))} ${y}H${f(VX + hw(y))}" stroke="#e2cfb0" stroke-width="${f(1 + sc(y) * 2)}"/>`).join('')}
    <polygon points="${coping}" fill="#f6ecdb" stroke="#dcc6a3" stroke-width="2"/>
    <polygon points="${pool}" fill="url(#g-water)"/>
    <g clip-path="url(#g-pool)">
      <use href="#pav" transform="translate(0 ${2 * P.t - 22}) scale(1 -1)" opacity=".28"/>
      ${[760, 800, 850, 910, 960].map((y, i) => `<path d="M${f(VX - pw(y) * .7)} ${y}h${f(pw(y) * (.5 + (i % 2) * .4))}" stroke="#fff" stroke-width="${f(1 + i * .5)}" opacity=".45" stroke-linecap="round"/>`).join('')}
    </g>
    ${rows}
    ${beds}
    ${front}
  </svg>`;
}

/* Bougainvillea spilling over the corners of the hero arch. */
export function archBlooms(side) {
  reseed(side === 'l' ? 31 : 53);
  let s = '';
  // a trailing stem with leaves, then the flower mass
  s += `<path d="M10 10C80 40 140 120 160 240" stroke="#8a9f7d" stroke-width="2" fill="none" opacity=".7"/>`;
  s += bougainvillea(70, 60, 80, 120) + bougainvillea(140, 150, 50, 60) + bougainvillea(165, 235, 30, 26);
  return `<svg viewBox="0 0 240 300" aria-hidden="true" focusable="false" style="${side === 'r' ? 'transform:scaleX(-1)' : ''}">${s}</svg>`;
}

/* The carved edge of the sandstone arch: depth, a fine gold line and a beaded band.
   Each layer is an arch outline drawn a little further out. */
export function archCarving() {
  const d = archPath().replace(/V1Z$/, 'V1');
  const layer = (cls, inset) => `<svg class="carve ${cls}" style="inset:${-inset}px;width:calc(100% + ${inset * 2}px);height:calc(100% + ${inset}px)" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="${d}" pathLength="600"/></svg>`;
  return layer('c-depth', 0) + layer('c-gold', 10) + layer('c-bead', 20) + layer('c-out', 32) + layer('c-gold2', 42)
    + `<svg class="finial" viewBox="-40 -40 80 60" aria-hidden="true" focusable="false">${lotus(1)}</svg>`;
}

/* ---------------- Rang Lageya: a pastel garden carnival ---------------- */
export function rangLageyaArt() {
  reseed(5);
  const W = 576, H = 1024;
  // bunting strings
  const bunting = (y0, sag, n, phase) => {
    let s = `<path d="M-10 ${y0}Q${W / 2} ${y0 + sag * 2} ${W + 10} ${y0}" stroke="#c7a46a" stroke-width="1.2" fill="none"/>`;
    const cols = ['#f3c6cc', '#cfbbe4', '#bfe0cb', '#bcd5ea'];
    for (let i = 0; i < n; i++) {
      const t = (i + .5) / n, x = -10 + t * (W + 20);
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * y0;
      s += `<path d="M${f(x - 13)} ${f(y)}L${f(x + 13)} ${f(y + 1)}L${f(x)} ${f(y + 30)}Z" fill="${cols[(i + phase) % 4]}"/>`;
    }
    return s;
  };
  // a striped carousel canopy at the centre
  let stripes = '';
  for (let i = 0; i < 8; i++) {
    const a = -110 + i * 27.5;
    stripes += `<path d="M288 404L${f(288 + a)} 520L${f(288 + a + 27.5)} 520Z" fill="${i % 2 ? '#fdf3ec' : '#f2c3c9'}"/>`;
  }
  let scallop = '';
  for (let i = 0; i < 9; i++) scallop += `<path d="M${f(178 + i * 24.4)} 520q12.2 18 24.4 0Z" fill="${i % 2 ? '#bcd5ea' : '#cfbbe4'}"/>`;
  const carousel = `<g>
    <ellipse cx="288" cy="672" rx="150" ry="20" fill="#9cc6ad" opacity=".5"/>
    ${[196, 248, 328, 380].map(x => `<rect x="${x - 2}" y="520" width="4" height="146" fill="#cfae74"/>`).join('')}
    <rect x="160" y="650" width="256" height="18" rx="4" fill="#f7e6dc"/>
    <rect x="160" y="664" width="256" height="6" fill="#bcd5ea"/>
    ${stripes}${scallop}
    <path d="M288 404v-26" stroke="#cfae74" stroke-width="3"/><path d="M288 378l18 6-18 6z" fill="#f3c6cc"/>
    <g transform="translate(222 600)"><path d="M-14 0c0-16 30-20 34-4 10-2 14 8 6 12h-40z" fill="#fff6ef"/><rect x="-2" y="-50" width="2" height="54" fill="#cfae74"/></g>
    <g transform="translate(354 590)"><path d="M14 0c0-16-30-20-34-4-10-2-14 8-6 12h40z" fill="#e7dcf3"/><rect x="0" y="-40" width="2" height="44" fill="#cfae74"/></g>
  </g>`;

  // blush fabric tied back at both sides
  const drape = side => {
    const m = side === 'l' ? '' : `transform="translate(${W} 0) scale(-1 1)"`;
    return `<g ${m}>
      <path d="M0 0H190C170 120 120 260 70 360 60 420 74 520 40 640 30 700 10 720 0 740Z" fill="url(#rl-drape)"/>
      <path d="M40 0C60 120 50 260 36 380M96 0C108 110 86 240 56 340M140 0C140 100 110 210 72 330" stroke="#e8adb7" stroke-width="2" fill="none" opacity=".7"/>
      <path d="M58 352c24-6 36 6 30 22-6 16-30 18-44 6" fill="#d9c7ea"/>
      ${blossom(72, 366, 14, '#cfbbe4', '#f3dca8')}
    </g>`;
  };

  // hanging lilac florals along the top
  let wisteria = '';
  for (let i = 0; i < 16; i++) wisteria += raceme(20 + i * 36 + rnd() * 10, 0, 60 + rnd() * 90, ['#cfbbe4', '#dccbeb', '#b9a2d6', '#e8def4']);

  // lawn flowers and greenery
  let lawn = '';
  for (let i = 0; i < 40; i++) {
    const x = rnd() * W, y = 720 + rnd() * 300, s = .6 + (y - 720) / 300;
    lawn += leaf(x, y, 18 * s + 8, rnd() * 360, rnd() < .5 ? '#a8d2b8' : '#93c3a8');
  }
  for (let i = 0; i < 26; i++) {
    const x = rnd() * W, y = 760 + rnd() * 250, s = .6 + (y - 720) / 300;
    lawn += i % 3 === 0
      ? raceme(x, y - 40 * s, 40 * s, ['#cfbbe4', '#b9a2d6'])
      : rose(x, y, 10 * s + 6, ['#f3c6cc', '#fbe7e0', '#bcd5ea'][i % 3], '#fff7f1', '#d9a0a6');
  }
  // powder-blue urns with mint plants
  const urn = (x, y) => `<g transform="translate(${x} ${y})">
    <path d="M-26 0h52l-8 44h-36z" fill="#bcd5ea"/><path d="M-30-6h60v8h-60z" fill="#a9c6df"/>
    <path d="M-24 10h48" stroke="#fff" stroke-width="1.2" opacity=".6"/>
    ${leaf(0, -6, 40, -120, '#9cc8ad')}${leaf(0, -6, 40, -60, '#b1d6bd')}${leaf(0, -6, 34, -90, '#8fbf9f')}
    ${blossom(-12, -34, 9, '#f3c6cc', '#f3dca8')}${blossom(14, -40, 8, '#cfbbe4', '#f3dca8')}
  </g>`;

  // drifting pastel petals
  let petals = '';
  for (let i = 0; i < 26; i++) {
    const x = rnd() * W, y = 240 + rnd() * 460;
    petals += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="3.4" ry="6" transform="rotate(${f(rnd() * 180)} ${f(x)} ${f(y)})" fill="${['#f3c6cc', '#cfbbe4', '#bfe0cb', '#bcd5ea'][i % 4]}" opacity=".85"/>`;
  }

  return `<svg class="rl-art" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A pastel garden carnival: blush drapes, lilac florals, mint greenery, a striped carousel and powder-blue bunting">
    <defs>
      <linearGradient id="rl-sky" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stop-color="#cfe1f0"/><stop offset=".45" stop-color="#f1eef0"/><stop offset=".62" stop-color="#fcf3ea"/>
      </linearGradient>
      <linearGradient id="rl-lawn" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stop-color="#d4eadb"/><stop offset="1" stop-color="#b3d8c0"/>
      </linearGradient>
      <linearGradient id="rl-drape" x1="0" x2="1">
        <stop offset="0" stop-color="#f1bdc5"/><stop offset=".6" stop-color="#f7d3d8"/><stop offset="1" stop-color="#fbe4e6" stop-opacity=".9"/>
      </linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#rl-sky)"/>
    <circle cx="420" cy="250" r="160" fill="#fff9f0" opacity=".6"/>
    ${(() => { let s = ''; for (let x = -20; x < W + 40; x += 34 + rnd() * 20) { const r = 30 + rnd() * 24; s += `<circle cx="${f(x)}" cy="${f(640 - r * .3)}" r="${f(r)}" fill="${rnd() < .5 ? '#c5e2cf' : '#b6d9c2'}"/>`; } return s; })()}
    <rect y="640" width="${W}" height="${H - 640}" fill="url(#rl-lawn)"/>
    <path d="M250 1024C262 860 276 760 288 680 300 760 314 860 326 1024Z" fill="#f5ebdc" opacity=".85"/>
    ${carousel}
    ${urn(110, 720)}${urn(466, 720)}
    ${lawn}
    ${drape('l')}${drape('r')}
    ${wisteria}
    ${bunting(150, 40, 12, 0)}
    ${bunting(250, 30, 10, 2)}
    ${petals}
  </svg>`;
}
