/* Drawn artwork: the cusped jharokha arch, the Haldi marigold scene,
   and the palace-door ornament. Everything is plain SVG strings. */

const f = n => +n.toFixed(4);

/* A Rajput cusped arch in a 0..1 box (objectBoundingBox units).
   spring = where the straight sides end, lobes = scallops per side. */
export function archPath({ spring = 0.34, lobes = 4, depth = 0.32 } = {}) {
  const tMax = Math.PI / 3;
  const pt = (t, side) => {
    const x = ((1 - Math.cos(t)) / (1 - Math.cos(tMax))) * 0.5;
    const y = spring * (1 - Math.sin(t) / Math.sin(tMax));
    return [side < 0 ? x : 1 - x, y];
  };
  const centre = [0.5, spring + 0.25];
  const lobe = (a, b) => {
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    let nx = b[1] - a[1], ny = -(b[0] - a[0]);
    const len = Math.hypot(nx, ny) || 1;
    nx /= len; ny /= len;
    if ((mx - centre[0]) * nx + (my - centre[1]) * ny < 0) { nx = -nx; ny = -ny; }
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) * depth;
    return `Q${f(mx + nx * d)} ${f(my + ny * d)} ${f(b[0])} ${f(b[1])}`;
  };
  const left = [], right = [];
  for (let i = 0; i <= lobes; i++) {
    const t = (i / lobes) * tMax;
    left.push(pt(t, -1));
    right.push(pt(t, 1));
  }
  let d = `M0 1V${f(spring)}`;
  for (let i = 0; i < lobes; i++) d += lobe(left[i], left[i + 1]);
  for (let i = lobes; i > 0; i--) d += lobe(right[i], right[i - 1]);
  return d + 'V1Z';
}

/* Shared <defs>: the arch clip path used by every .arch element. */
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

/* ---------- Haldi: marigold torans over a brass urli of turmeric ---------- */
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

function marigold(x, y, r, c1, c2) {
  let s = `<g transform="translate(${f(x)} ${f(y)})">`;
  for (let ring = 0; ring < 3; ring++) {
    const n = 11 - ring * 2, rr = r * (1 - ring * 0.28);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 360 + ring * 13 + rnd() * 8;
      s += `<ellipse cx="0" cy="${f(-rr * 0.55)}" rx="${f(rr * 0.32)}" ry="${f(rr * 0.5)}" transform="rotate(${f(a)})" fill="${ring % 2 ? c2 : c1}"/>`;
    }
  }
  return s + `<circle r="${f(r * 0.18)}" fill="#8a3b06"/></g>`;
}

export function haldiArt() {
  seed = 7;
  const W = 576, H = 1024;
  let strands = '';
  const cols = 9;
  for (let k = 0; k < cols; k++) {
    const x = 30 + (k * (W - 60)) / (cols - 1);
    const len = 220 + Math.abs(Math.sin(k * 1.7)) * 260 + (k % 2 ? 0 : 60);
    strands += `<line x1="${f(x)}" y1="0" x2="${f(x)}" y2="${f(len)}" stroke="#6b4a12" stroke-width="1.4" opacity=".55"/>`;
    for (let y = 18; y < len; y += 26) {
      const orange = (Math.floor(y / 26) + k) % 3 === 0;
      strands += marigold(x + (rnd() - 0.5) * 3, y, 15 + rnd() * 3,
        orange ? '#ec7a12' : '#f6b41f', orange ? '#f59a1f' : '#ffd04a');
    }
    strands += `<path d="M${f(x)} ${f(len + 10)}l-5 18h10z" fill="#b6421f" opacity=".85"/>`;
  }
  // mango-leaf toran across the top
  let leaves = '';
  for (let i = 0; i < 15; i++) {
    const x = 10 + i * 40;
    leaves += `<path d="M${x} 0c-12 22-10 46 8 62 14-18 12-42-8-62z" fill="${i % 2 ? '#4f7a2a' : '#6a9636'}"/>`;
  }
  // scattered petals on the floor
  let petals = '';
  for (let i = 0; i < 46; i++) {
    const x = rnd() * W, y = 900 + rnd() * 110, a = rnd() * 180;
    petals += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="5" ry="9" transform="rotate(${f(a)} ${f(x)} ${f(y)})" fill="${i % 3 ? '#f6b41f' : '#ec7a12'}" opacity=".9"/>`;
  }
  return `<svg class="haldi-art" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Marigold garlands hanging over a brass bowl of turmeric">
    <defs>
      <radialGradient id="hg-sky" cx="50%" cy="62%" r="75%">
        <stop offset="0" stop-color="#fff2c4"/><stop offset=".55" stop-color="#fbd772"/><stop offset="1" stop-color="#eaa83a"/>
      </radialGradient>
      <linearGradient id="hg-brass" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stop-color="#f2cf73"/><stop offset=".45" stop-color="#c8902c"/><stop offset="1" stop-color="#7d5214"/>
      </linearGradient>
      <radialGradient id="hg-turmeric" cx="50%" cy="30%" r="70%">
        <stop offset="0" stop-color="#ffd23f"/><stop offset="1" stop-color="#e3930f"/>
      </radialGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#hg-sky)"/>
    <ellipse cx="288" cy="1000" rx="420" ry="120" fill="#e9a23a" opacity=".55"/>
    ${strands}
    ${leaves}
    ${petals}
    <g transform="translate(288 835)">
      <ellipse cx="0" cy="118" rx="190" ry="22" fill="#6b3b0a" opacity=".28"/>
      <path d="M-150 0c0 70 60 112 150 112S150 70 150 0z" fill="url(#hg-brass)"/>
      <ellipse cx="0" cy="0" rx="150" ry="34" fill="#b57b22"/>
      <ellipse cx="0" cy="-4" rx="132" ry="26" fill="url(#hg-turmeric)"/>
      <path d="M-104-10c24-48 70-64 104-64s80 16 104 64c-60 14-148 14-208 0z" fill="url(#hg-turmeric)"/>
      <path d="M-60-40c20-18 50-24 76-20" stroke="#fff0a8" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/>
      <path d="M-150 0c4 6 8 10 14 14M150 0c-4 6-8 10-14 14" stroke="#7d5214" stroke-width="3"/>
      <path d="M-128 46c70 26 186 26 256 0" stroke="#f2cf73" stroke-width="3" fill="none" opacity=".7"/>
      ${marigold(-150, -6, 22, '#ec7a12', '#f59a1f')}
      ${marigold(150, -6, 22, '#f6b41f', '#ffd04a')}
      ${marigold(-60, -82, 16, '#f6b41f', '#ffd04a')}
      <path d="M40-60c30-30 72-34 96-18-26 26-66 32-96 18z" fill="#4f7a2a"/>
      <path d="M52-66c28-6 52-8 80-14" stroke="#c9e08a" stroke-width="1.5" fill="none" opacity=".7"/>
    </g>
  </svg>`;
}

/* Palace door panel ornament (one leaf of the gate). */
export function doorArt(side) {
  const W = 720, H = 1000;
  const studs = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
    studs.push(`<circle cx="${110 + c * 100}" cy="${560 + r * 70}" r="8" fill="url(#stud)"/>`);
  }
  const arch = (x, y, w, h, o = {}) => `<g transform="translate(${x} ${y}) scale(${w} ${h})"><path d="${archPath(o)}" fill="${o.fill || 'none'}" stroke="#d6b062" stroke-width="1.4" vector-effect="non-scaling-stroke"/></g>`;
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="${side === 'l' ? 'xMaxYMid' : 'xMinYMid'} slice" aria-hidden="true">
    <defs>
      <radialGradient id="stud" cx="35%" cy="35%" r="70%"><stop offset="0" stop-color="#fff1c4"/><stop offset=".5" stop-color="#d4a94f"/><stop offset="1" stop-color="#7a5418"/></radialGradient>
      <linearGradient id="dwood-${side}" x1="0" x2="1"><stop offset="0" stop-color="${side === 'l' ? '#3f0815' : '#5e1022'}"/><stop offset="1" stop-color="${side === 'l' ? '#5e1022' : '#3f0815'}"/></linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#dwood-${side})"/>
    <rect x="40" y="40" width="${W - 80}" height="${H - 80}" fill="none" stroke="#c9a14f" stroke-width="2"/>
    <rect x="54" y="54" width="${W - 108}" height="${H - 108}" fill="none" stroke="#c9a14f" stroke-width=".8" opacity=".6"/>
    ${arch(120, 90, 480, 400, { fill: 'rgba(0,0,0,.2)' })}
    ${arch(190, 170, 340, 300, { spring: 0.3, lobes: 3 })}
    <path d="M360 250v170M300 330h120" stroke="#d6b062" stroke-width="1" opacity=".5"/>
    <circle cx="360" cy="330" r="22" fill="none" stroke="#d6b062" stroke-width="1.2"/>
    ${studs.join('')}
    <rect x="120" y="860" width="480" height="70" fill="none" stroke="#d6b062" stroke-width="1" opacity=".7"/>
    <rect x="${side === 'l' ? W - 18 : 0}" y="0" width="18" height="${H}" fill="#24050c" opacity=".7"/>
  </svg>`;
}
