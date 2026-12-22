/* ---------------- The Road to Us ----------------
   The couple drive from Mangalam Residency to Green Valley as guests scroll. One watercolour
   panorama is the whole street; one scroll-driven timeline (GSAP ScrollTrigger, smoothed by the
   page's Lenis scroll) moves the car along it. The section is a tall block with a sticky stage,
   like the hero: stop scrolling and the drive stops, scroll back and it retraces.

   Everything is measured in the panorama's own pixels (2172 × 724). The car is 470 px wide with
   its tyres on the road at y = 680, at the same scale all the way.

   - The car starts in front of the Mangalam Residency gate. It pulls away, cruises, and slows
     to a stop beside the Green Valley entrance, beneath (never over) the sign.
   - The camera is a function of the car's position alone: it eases in as the car pulls away,
     then pans exactly with it (the car holds its place on screen), and eases out to frame the
     arrival, so the car rolls forward on screen into its parking spot. Reversing retraces exactly.
   - The wheels turn by the distance driven (angle = distance / radius), so they slow with the
     car, stop when it stops and turn backwards when it backs up.
   - The loose end of Isha's dupatta ripples in the wind of the drive: a soft, uneven wave that
     grows towards the tip, its strength following the car's speed and its phase the distance
     driven. When the car stops (or the scroll pauses) it settles back to the painted shape.

   With reduced motion nothing here runs: the two entrances stay as stills in the page flow. */
import { gsap } from 'gsap';
import { CAR_PARTS as P } from './road-car-parts.js';

const W = 2172, H = 724;                // the panorama
const CAR = 470;                        // car width on the panorama (CSS puts its top at y = 502, tyres on y = 680)
const K = CAR / P.size[0];              // car-image px -> panorama px
const GATE = 420;                       // centre of the Mangalam Residency gate
const X0 = GATE - CAR / 2;              // the car's start (its left edge)
const PLAQUE = [1345, 1640];            // the Green Valley sign's lettering
const SKY_MAX = 150;                    // rows of sky that may be cropped off on wide screens
const GV_LABEL = [1000, 1150];          // view centre: Mangalam until here, Green Valley after

// Where the beats sit along the scroll (0 = section reaches the top, 1 = it ends).
const DRIVE = [0.03, 0.84];
const NAMES = [0.84, 0.92];             // "Isha & Aman · #IAMinlove", then a short hold

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const seg = (p, [a, b]) => clamp((p - a) / (b - a), 0, 1);
const smooth = k => k * k * (3 - 2 * k);

// The car's progress over the drive: pull away (constant acceleration), cruise, then a longer,
// gentle stop (constant deceleration). Smooth in position and speed.
const ACC = 0.16, DEC = 0.26;
const VMAX = 1 / (1 - ACC / 2 - DEC / 2);
const drive = t => {
  if (t < ACC) return VMAX * t * t / (2 * ACC);
  if (t <= 1 - DEC) return VMAX * (t - ACC / 2);
  const u = 1 - t;
  return 1 - VMAX * u * u / (2 * DEC);
};

// The dupatta's ripple, as a vertical offset (in its image's px) for each column.
const DUP_PAD = 40;                     // canvas room above and below the painted fabric (car px)

export function initRoad({ reduce }) {
  const section = document.getElementById('road');
  if (!section || reduce) return;
  section.classList.add('drive');

  const stage = document.getElementById('roadStage');
  const track = document.getElementById('roadTrack');
  const car = document.getElementById('roadCar');
  const names = document.getElementById('roadNames');
  const wheels = [...car.querySelectorAll('.road-wheel')];
  const canvas = document.getElementById('roadDupatta');

  // Lay the car's layers out in its own pixels (as % of the car box).
  const [CW, CH] = P.size;
  const pct = (v, of) => `${(v / of) * 100}%`;
  car.style.height = `${CAR * CH / CW}px`;
  const radii = P.wheels.map(({ c: [cx, cy], r }, i) => {
    const R = Math.ceil(r + 2);         // the disc scripts/road-car.mjs cut, centred on the hub
    Object.assign(wheels[i].style, {
      left: pct(cx - R, CW), top: pct(cy - R, CH), width: pct(2 * R, CW),
      transformOrigin: '50% 50%',
    });
    return r;
  });
  const [bx, by, bw, bh] = P.dupatta.box;
  Object.assign(canvas.style, {
    left: pct(bx, CW), top: pct(by - DUP_PAD, CH), width: pct(bw, CW), height: pct(bh + 2 * DUP_PAD, CH),
  });

  // One live location label over the stage, in place of the stills' captions.
  const captions = [...section.querySelectorAll('.road-stop .road-label')];
  const [atMangalam, atGreenValley] = captions.map(l => l.lastChild.textContent);
  const live = document.createElement('p');
  live.className = 'road-label road-live';
  live.innerHTML = captions[0].innerHTML;
  live.setAttribute('aria-live', 'polite');
  const liveName = live.lastChild;
  stage.append(live);

  /* ----- framing: how much street shows, and where the camera starts and stops ----- */
  let L = null;
  const layout = () => {
    const sw = stage.clientWidth, sh = stage.clientHeight;
    const nav = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 64;
    const portrait = sw / sh < 0.9;
    let s, bandTop = 0, bandH = sh;
    if (portrait) {
      // phones: the full height of the painting as a band; the car takes about 72% of the width
      s = Math.min(sw / (CAR / 0.72), (sh - nav - 230) / H);
      bandH = H * s;
      bandTop = clamp((sh - bandH) / 2 + 36, nav + 110, sh - bandH - 90);
    } else {
      // wider screens fill the height; very wide ones crop a little sky (never the signs) so the
      // car stays about 40% of the width
      s = Math.max(sh / H, Math.min(sw / 1250, sh / (H - SKY_MAX)));
    }
    const view = sw / s;
    // departure: the gate centred (as far as the painting allows)
    const camA = clamp(GATE - view / 2, 0, W - view);
    // arrival: as far along as fits the sign's lettering, ideally showing the entrance gate too
    const camB = clamp(Math.max(PLAQUE[1] + 12 - view, 1100), camA + 1, Math.min(W - view, PLAQUE[0] - 12));
    // parking spot: the car rolls a little forward on screen as the camera stops, staying wholly
    // in the frame and beneath the sign block
    const park = clamp(camB + (X0 - camA) + 0.1 * view, 1290, camB + view - CAR - 8);
    const D = park - X0, Dc = camB - camA;
    const m = Math.max(D / Dc, 1.02);     // camera speed vs car speed while cruising (>1)
    L = { s, view, bandH, camA, camB, park, D, Dc, m, a: 1 - 1 / m };
    stage.classList.toggle('band', portrait);
    stage.style.setProperty('--band-top', `${bandTop}px`);
    stage.style.setProperty('--band-h', `${bandH}px`);
  };

  // the camera as a function of the car's progress u (0..1): quadratic ease in, a stretch where
  // it pans exactly with the car, quadratic ease out
  const camera = u => {
    const { m, a, camA, Dc } = L;
    const e = u < a ? m * u * u / (2 * a)
      : u <= 1 - a ? m * (u - a / 2)
      : 1 - m * (1 - u) * (1 - u) / (2 * a);
    return camA + Dc * clamp(e, 0, 1);
  };

  /* ----- the dupatta: a canvas copy of the fabric, rippled column by column ----- */
  const ctx = canvas.getContext('2d');
  const fabric = new Image();
  fabric.decoding = 'async';
  fabric.src = 'img/road-dupatta.webp';
  let fw = 0, fh = 0, pad = 0, ready = false;
  fabric.onload = () => {
    fw = fabric.naturalWidth; fh = fabric.naturalHeight;
    pad = Math.round(DUP_PAD * fh / bh);
    canvas.width = fw; canvas.height = fh + 2 * pad;
    ready = true; drawFabric(0, 0);
  };
  // in the fabric image's px: where it's tied at Isha (still) and where the tip is (freest)
  const anchorX = () => (P.dupatta.anchor - bx) * fw / bw;
  const tipX = () => (P.dupatta.tip - bx) * fw / bw;
  const STRIP = 2;
  const drawFabric = (amp, phase) => {
    if (!ready) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (amp < 0.01) { ctx.drawImage(fabric, 0, pad); return; }
    const ax = anchorX(), span = ax - tipX(), A = amp * fh * 0.075;
    for (let x = 0; x < fw; x += STRIP) {
      const w = clamp((ax - x) / span, 0, 1.15);
      if (w === 0) { ctx.drawImage(fabric, x, 0, fw - x, fh, x, pad, fw - x, fh); break; }
      const f = w ** 1.5;
      // two waves running back along the fabric, plus a slow lift of the tip in the wind;
      // the uneven mix of lengths and speeds keeps it from looking like a sine
      const k = x / fw;
      const dy = A * f * (0.62 * Math.sin(phase * 1.0 + k * 11.0)
        + 0.38 * Math.sin(phase * 1.73 + k * 19.0 + 1.3)
        + 0.22 * Math.sin(phase * 0.41 + 0.7)) - A * 0.55 * f * w;
      ctx.drawImage(fabric, x, 0, STRIP, fh, x, pad + dy, STRIP, fh);
    }
  };

  // The ripple runs on its own frame loop while the car moves, and for a moment after it stops
  // (it eases back to rest); then the loop ends and the fabric is drawn in its painted shape.
  let X = X0, lastX = X0, lastT = 0, env = 0, phase = 0, raf = 0;
  const tick = t => {
    const dt = lastT ? Math.min(0.1, (t - lastT) / 1000) : 1 / 60;
    lastT = t;
    const dx = X - lastX; lastX = X;
    const speed = Math.abs(dx) / dt;                     // panorama px per second
    const target = clamp(speed / 260, 0, 1);
    env += (target - env) * (1 - Math.exp(-dt / (target > env ? 0.18 : 0.28)));
    phase += (dx / K) * 0.011 + Math.sign(dx) * env * dt * 1.5;
    if (env < 0.02 && target === 0) { env = 0; drawFabric(0, 0); raf = 0; lastT = 0; return; }
    drawFabric(env, phase);
    raf = requestAnimationFrame(tick);
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };

  /* ----- one frame of the drive ----- */
  const render = p => {
    if (!L) layout();
    const { s, D } = L;
    const u = drive(seg(p, DRIVE));
    X = X0 + D * u;
    const cam = camera(u);
    track.style.transform = `translate3d(${-cam * s}px, ${L.bandH - H * s}px, 0) scale(${s})`;
    car.style.transform = `translate3d(${X}px, 0, 0)`;
    // wheels: angle = distance rolled / radius (in the car image's own px)
    const dist = (X - X0) / K;
    radii.forEach((r, i) => { wheels[i].style.transform = `rotate(${(dist / r) * (180 / Math.PI)}deg)`; });
    if (X !== lastX) wake();

    // the label follows the view: Mangalam fades out along the wall, Green Valley fades in
    const mid = cam + L.view / 2;
    const atGV = mid > GV_LABEL[1];
    const here = atGV ? atGreenValley : atMangalam;
    if (liveName.textContent !== here) liveName.textContent = here;
    live.style.opacity = String(atGV
      ? smooth(clamp((mid - GV_LABEL[1]) / 140, 0, 1))
      : 1 - smooth(clamp((mid - (GV_LABEL[0] - 200)) / 200, 0, 1)));

    const n = seg(p, NAMES);
    names.style.opacity = String(n);
    names.style.transform = `translateY(${(1 - n) * 14}px)`;
  };

  const state = { p: 0 };
  gsap.to(state, {
    p: 1,
    ease: 'none',
    onUpdate: () => render(state.p),
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.6,
      onRefresh: () => { layout(); render(state.p); },
    },
  });
  layout();
  render(0);
  lastX = X;
}
