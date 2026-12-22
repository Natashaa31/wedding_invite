/* ---------------- The Road to Us ----------------
   A drive from Mangalam Residency to Green Valley, played by scrolling (GSAP ScrollTrigger,
   smoothed by the page's Lenis scroll). The section is a tall block with a sticky stage, like
   the hero: stop scrolling and the car stops, scroll back and it reverses.

   Each stop is a "world" in the scenes' own pixels. Both paintings share the same road line,
   so the car (the supplied PNG, moved as one layer) keeps its wheels on y = 905 at one scale
   in both. A per-scene camera frames the entrance, follows the car, and on narrow screens
   pulls back for the arrival so the Green Valley sign and the whole car fit.

   With reduced motion nothing here runs: the two stops stay as stills in the page flow. */
import { gsap } from 'gsap';

const W = 1680, H = 944;                // scene size, in its own pixels
const CAR = 605;                        // car width in scene pixels (as in the CSS)
const PARK = 500, STOP = 626;           // car's left edge: parked at the gate / stopped at Green Valley
const GATE = 802;                       // centre of the Mangalam Residency gate
const ARRIVAL = [172, 1250];            // the arrival shot: from the sign's left edge to past the car
const MIN_VIEW = 720;                   // narrowest slice of a scene shown (phones), in scene pixels

// Where each beat sits along the scroll (0 = section reaches the top, 1 = section ends).
const T = {
  leave: [0.08, 0.38],                  // pulls away from the gate and drives out of frame
  wipe: [0.38, 0.52],                   // Green Valley sweeps in, left to right, behind the car
  arrive: [0.44, 0.80],                 // enters from the left and slows to a stop
  pullBack: [0.60, 0.84],               // narrow screens: widen to the arrival shot
  names: [0.80, 0.88],                  // "Isha & Aman · #IAMinlove", then a short hold
};

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const seg = (p, [a, b]) => clamp((p - a) / (b - a), 0, 1);
const lerp = (a, b, k) => a + (b - a) * k;
const easeIn = k => k * k;                       // matched pair: leaves at the speed it arrives
const easeOut = k => 1 - (1 - k) * (1 - k);
const smooth = k => k * k * (3 - 2 * k);

export function initRoad({ reduce }) {
  const section = document.getElementById('road');
  if (!section || reduce) return;
  section.classList.add('drive');

  const stage = document.getElementById('roadStage');
  const [one, two] = ['#roadStop1', '#roadStop2'].map(s => section.querySelector(s));
  const worlds = [one, two].map(f => f.querySelector('.road-world'));
  const cars = [one, two].map(f => f.querySelector('.road-car'));
  const names = document.getElementById('roadNames');
  // One live location label over the stage, in place of the stills' captions.
  const places = [one, two].map(f => f.querySelector('.road-label'));
  const live = document.createElement('p');
  live.className = 'road-label road-live';
  live.innerHTML = places[0].innerHTML;
  live.setAttribute('aria-live', 'polite');
  const liveName = live.lastChild;
  stage.append(live);

  let L = null;
  const layout = () => {
    const sw = stage.clientWidth, sh = stage.clientHeight;
    const nav = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 64;
    // Fill the stage where the screen is wide enough; otherwise a band across the middle that
    // still shows a recognisable slice of each entrance, with room for the words above and below.
    let s = Math.max(sw / W, Math.min(sh / H, sw / MIN_VIEW));
    const band = s * H < sh - 1;
    if (band) s = Math.min(s, (sh - nav - 150) / H);
    // the band's middle stays put; when it narrows for the arrival, the words follow its edges
    const middle = band ? Math.min(sh - s * H / 2, sh / 2 + 40) : sh - s * H / 2;
    L = { sw, sh, s, band, middle, view: sw / s };
    stage.classList.toggle('band', band);
  };
  const top = s => L.middle - H * s / 2;

  const place = (i, cam, s, carX, base) => {
    worlds[i].style.transform = `translate3d(${-cam * s}px, ${top(s)}px, 0) scale(${s})`;
    cars[i].style.transform = `translate3d(${carX - base}px, 0, 0)`;
  };

  const render = p => {
    if (!L) layout();
    const { view, sw } = L;

    // 1 · Mangalam Residency: parked at the gate, then away to the right.
    const x1 = lerp(PARK, W + 8, easeIn(seg(p, T.leave)));
    const camMin = clamp(GATE - view / 2, 0, W - view);
    const cam1 = clamp(x1 + CAR / 2 - view / 2, camMin, W - view);
    place(0, cam1, L.s, x1, PARK);

    // 2 · Green Valley: in from the left, slowing to a stop just past the sign.
    const k = smooth(seg(p, T.pullBack));
    const wide = Math.max(view, ARRIVAL[1] - ARRIVAL[0]);
    const viewNow = lerp(view, wide, k);
    const s2 = sw / viewNow;
    const x2 = lerp(-CAR - 8, STOP, easeOut(seg(p, T.arrive)));
    const follow = clamp(x2 + CAR / 2 - viewNow / 2, 0, W - viewNow);
    const settle = clamp((ARRIVAL[0] + ARRIVAL[1]) / 2 - viewNow / 2, 0, W - viewNow);
    place(1, lerp(follow, settle, k), s2, x2, STOP);

    const w = seg(p, T.wipe);
    two.style.setProperty('--wipe', `${w * 116}%`);
    two.style.visibility = w > 0 ? 'visible' : 'hidden';
    one.style.visibility = w < 1 ? 'visible' : 'hidden';   // gone once Green Valley covers it
    const sNow = w > 0.5 ? s2 : L.s;
    stage.style.setProperty('--band-top', `${top(sNow)}px`);
    stage.style.setProperty('--band-bottom', `${top(sNow) + H * sNow}px`);

    // the label changes place halfway through the sweep, dipping out and back in
    const here = places[w >= 0.5 ? 1 : 0].lastChild.textContent;
    if (liveName.textContent !== here) liveName.textContent = here;
    live.style.opacity = String(w > 0 && w < 1 ? Math.abs(w - 0.5) * 2 : 1);

    const n = seg(p, T.names);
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
}
