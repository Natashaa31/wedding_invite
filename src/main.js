import '@fontsource-variable/cormorant-garamond/wght.css';
import '@fontsource-variable/cormorant-garamond/wght-italic.css';
import '@fontsource-variable/jost/wght.css';
import '@fontsource-variable/jost/wght-italic.css';
import '@fontsource/great-vibes/400.css';
import '@fontsource/tiro-devanagari-hindi/400.css';
import './styles.css';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

import { COUPLE, GARDEN, TRAVEL, FUNCTIONS, DAY_NAMES, MOMENTS } from './data.js';
import {
  defs, archPath, archFrame, archMaskUrl, archCarving, archBlooms, gardenArt, rangLageyaArt,
  goldDefs, crestArt, vineArt, cornerArt, baseArt, monogramArt, inviteTrim, inviteInnerLine,
  florals, goldSprig,
} from './art.js';

gsap.registerPlugin(ScrollTrigger);

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const img = (name, w, alt = '', extra = '') => `<img src="img/${name}-${w}.webp" alt="${esc(alt)}" ${extra}>`;
const photo = (name, alt, sizes, extra = '') =>
  `<img src="img/${name}-640.webp" srcset="img/${name}-640.webp 640w, img/${name}-1100.webp 1100w" sizes="${sizes}" alt="${esc(alt)}" ${extra}>`;

/* ---------------- Opening: drawn pieces ---------------- */
$('#defs').innerHTML = defs();
$('#goldDefs').innerHTML = goldDefs();
['TL', 'TR', 'BL', 'BR'].forEach(c => { $('#corner' + c).innerHTML = cornerArt(); });
$('#invCrest').innerHTML = crestArt();
$('#invBase').innerHTML = baseArt();
$('#invMono').innerHTML = monogramArt();

/* ---------------- Hero: the palace garden ----------------
   With GARDEN.ready the garden is a photograph whose own carved arch frames the view;
   otherwise the drawn garden shows behind a drawn sandstone wall. */
const hero = $('#top');
const scene = $('#scene'), gardenEl = $('#garden'), heroTitle = $('#heroTitle');
const photoMode = GARDEN.ready && GARDEN.images.length > 0;
const ripples = p => `<div class="pool" aria-hidden="true" style="left:${p.left}%;top:${p.top}%;width:${p.width}%;height:${p.height}%;clip-path:${p.clip || 'none'}">
    ${[0, 1, 2, 3, 4].map(i => `<i class="rip" style="--d:${i * 1.3}s;--x:${[38, 62, 48, 30, 70][i]}%;--y:${[30, 52, 74, 60, 26][i]}%"></i>`).join('')}
    <i class="shimmer"></i>
  </div>`;

let shot = null;      // the photograph in use (portrait or wide)
let box = null;       // where it sits on screen, in px
const pickShot = () => {
  const imgs = GARDEN.images;
  if (imgs.length === 1) return imgs[0];
  const wide = innerWidth / innerHeight >= 1;
  return imgs.find(i => (i.ratio >= 1) === wide) || imgs[0];
};
const renderPhoto = () => {
  const src = w => `img/${esc(shot.file)}-${w}.webp`;
  gardenEl.innerHTML = `<img class="garden-blur" src="${src(1000)}" alt="" aria-hidden="true">
    <div class="garden-art photo">
      <img src="${src(2000)}" srcset="${src(1000)} 1000w, ${src(2000)} 2000w" sizes="(max-width: 700px) 1000px, 2000px" alt="${esc(GARDEN.alt)}" fetchpriority="high">
      ${ripples(shot.pool)}
    </div>`;
};
/* Size the photograph so its arch fills a good share of the screen while the
   arch and pool (the `keep` box) always stay in view, on any crop. */
const layoutPhoto = () => {
  const next = pickShot();
  if (next !== shot) { shot = next; renderPhoto(); }
  const vw = scene.clientWidth, vh = scene.clientHeight;
  const r = shot.ratio, k = shot.keep, a = shot.arch;
  const cover = Math.max(vw / r, vh);
  const byArch = (vw / vh < 1 ? .86 : .5) * vw / (a.width / 100 * r);
  const byKeep = Math.min(vh * .94 / (k.height / 100), vw * .98 / (k.width / 100 * r));
  const H = Math.min(Math.max(cover, byArch), byKeep), W = H * r;
  let l = vw / 2 - (k.left + k.width / 2) / 100 * W;
  let t = vh / 2 - (k.top + k.height / 2) / 100 * H;
  l = W >= vw ? Math.min(0, Math.max(vw - W, l)) : (vw - W) / 2;
  t = H >= vh ? Math.min(0, Math.max(vh - H, t)) : (vh - H) / 2;
  box = { l, t, w: W, h: H };
  Object.assign($('.garden-art', gardenEl).style, { left: l + 'px', top: t + 'px', width: W + 'px', height: H + 'px' });
  gardenEl.classList.toggle('letterbox', W < vw - 1 || H < vh - 1);
  const arch = gardenArch();
  gardenEl.style.setProperty('--origin', `${arch.l + arch.w / 2}px ${arch.t + arch.h / 2}px`);
  // names and dates sit over the sky inside the arch, as live text
  const tw = arch.w * .9;
  heroTitle.style.setProperty('--tw', tw + 'px');
  heroTitle.style.width = tw + 'px';
  heroTitle.style.left = (l + shot.title.x / 100 * W - tw / 2) + 'px';
  heroTitle.style.top = (t + shot.title.y / 100 * H - heroTitle.offsetHeight / 2) + 'px';
};
/* The garden's carved opening, in screen px (scene at rest). */
const gardenArch = () => {
  if (!photoMode) {
    const r = $('#hole').getBoundingClientRect();
    return { l: r.left, t: r.top, w: r.width, h: r.height };
  }
  const a = shot.arch;
  return { l: box.l + a.left / 100 * box.w, t: box.t + a.top / 100 * box.h, w: a.width / 100 * box.w, h: a.height / 100 * box.h };
};
const gardenShape = () => photoMode ? { spring: shot.arch.spring, lobes: shot.arch.lobes } : {};

if (photoMode) {
  hero.classList.add('photo');
  $('#wall').remove();
  layoutPhoto();
} else {
  $('#garden').innerHTML = `<div class="garden-art" style="--ar:${4 / 3}">${gardenArt()}${ripples(GARDEN.drawnPool)}</div>`;
  $('#wall').style.setProperty('--arch-mask', archMaskUrl());
  $('#carving').innerHTML = archCarving();
  $('#bloomL').innerHTML = archBlooms('l');
  $('#bloomR').innerHTML = archBlooms('r');
}
$('#heroDate').textContent = COUPLE.dates;
$('#portraitDate').textContent = COUPLE.dates;
$('#portraitArch').innerHTML = archFrame(
  photo(COUPLE.portrait, 'Isha and Aman laughing together against a painted wall', '(max-width: 900px) 70vw, 34vw', `style="object-position:${esc(COUPLE.portraitFocus)}" loading="eager"`));
$('#footArch').innerHTML = archFrame('');
$('#footFloraL').innerHTML = florals({ w: 260, h: 220, s: 41, tone: 'blush' });
$('#footFloraR').innerHTML = florals({ w: 260, h: 220, s: 17, tone: 'lilac' });
$$('.sec-head .script, .moments-head .script').forEach(el => el.insertAdjacentHTML('afterend', goldSprig()));

/* ---------------- Celebrations ---------------- */
const tbc = t => `<span class="tbc">${t}</span>`;
const artFor = f => f.art === 'rang-lageya'
  ? rangLageyaArt()
  : img(f.art, 576, `Illustration for the ${f.name}`, `loading="lazy" style="object-position:${f.artPosition || '50% 100%'}"`);

$('#deck').innerHTML = FUNCTIONS.map((f, i) => `
  <article class="fn" id="fn-${f.id}" data-i="${i}" aria-labelledby="fn-${f.id}-theme fn-${f.id}-name"
    style="--c-wash:${f.palette.wash};--c-deep:${f.palette.deep}">
    <div class="fn-card">
      <div class="fn-flora" aria-hidden="true">${florals({ w: 240, h: 200, s: 60 + i * 7, tone: i % 2 ? 'lilac' : 'blush' })}</div>
      ${archFrame(artFor(f), { cls: f.artVariant ? 'art-' + f.artVariant : '' })}
      <div class="fn-text">
        <p class="fn-day"><b>${DAY_NAMES[f.day]}</b>${esc(f.date)}</p>
        <p class="fn-theme" id="fn-${f.id}-theme">${f.theme ? esc(f.theme) : ''}</p>
        <h3 class="fn-name" id="fn-${f.id}-name">${esc(f.name)}</h3>
        <p class="fn-about">${esc(f.about)}</p>
        <dl class="fn-facts">
          <div><dt>Time</dt><dd>${f.time ? esc(f.time) : tbc('To be confirmed')}</dd></div>
          <div><dt>Venue</dt><dd>${f.venue ? esc(f.venue) : tbc('To be confirmed')}${f.map ? `<br><a href="${esc(f.map)}" target="_blank" rel="noopener">Open in Maps</a>` : ''}</dd></div>
        </dl>
        <div class="fn-dress">
          <h4>Dress code${f.dress?.theme ? `<span class="fn-dress-theme">${esc(f.dress.theme)}</span>` : ''}</h4>
          ${f.dress ? `
            <dl><dt>Women</dt><dd>${esc(f.dress.women)}</dd><dt>Men</dt><dd>${esc(f.dress.men)}</dd></dl>
            <div class="swatches" role="img" aria-label="Colour palette: ${esc(f.dress.mood)}">
              ${f.dress.colors.map(c => `<i style="background:${esc(c)}"></i>`).join('')}
              ${f.dress.theme ? '' : `<span>${esc(f.dress.mood)}</span>`}
            </div>` : `<p class="fn-pending">The couple’s dress note for this one is on its way. Check back soon.</p>`}
          ${f.note ? `<p class="fn-note">${esc(f.note)}</p>` : ''}
          <button class="fn-planner" type="button" data-planner><span aria-hidden="true">▶</span>See the looks in the wardrobe planner</button>
        </div>
      </div>
    </div>
    <div class="fn-shade" aria-hidden="true"></div>
  </article>`).join('');

const shortDate = f => f.date.split(',')[1].trim().replace(' January', ' Jan');
let lastDay = 0;
$('#rail').innerHTML = FUNCTIONS.map(f => {
  const head = f.day !== lastDay ? `<p class="rail-day">${DAY_NAMES[f.day]}, ${esc(shortDate(f))}</p>` : '';
  lastDay = f.day;
  return `${head}<a href="#fn-${f.id}" data-id="${f.id}">${esc(f.theme && f.id === 'rang-lageya' ? f.theme : f.name)}</a>`;
}).join('') + `<button class="rail-planner" type="button" data-planner>Wardrobe planner</button>`;
$('#jump').innerHTML = FUNCTIONS.map(f =>
  `<a href="#fn-${f.id}" style="--c-wash:${f.palette.wash};--c-deep:${f.palette.deep}"><small>${esc(shortDate(f))}</small>${esc(f.id === 'rang-lageya' ? f.theme : f.name)}</a>`).join('');

/* ---------------- Travel ---------------- */
$('#borderHoursA').textContent = `Open ${TRAVEL.borderHours}`;
$('#borderHoursB').textContent = `from ${TRAVEL.borderHours}`;
$('#docs').innerHTML = TRAVEL.documents.map(d => `<li>${esc(d)}</li>`).join('');
$('#notAccepted').textContent = TRAVEL.notAccepted;
$('#tLow').textContent = `${TRAVEL.weather.low}°`;
$('#tHigh').textContent = `${TRAVEL.weather.high}°C`;
$('#hotelMap').innerHTML = TRAVEL.hotelMap
  ? `<a class="map-link" href="${esc(TRAVEL.hotelMap)}" target="_blank" rel="noopener">Open the hotel in Maps</a>`
  : `<span class="map-link off">Map pin coming soon</span>`;

/* ---------------- Moments: gallery (tap to reveal on touch screens) ---------------- */
const coverArt = n => `<svg viewBox="0 0 60 86" aria-hidden="true" focusable="false"><path d="M2 84V30Q6 6 30 2 54 6 58 30V84" fill="none" stroke="currentColor" stroke-width="1"/><path d="M8 84V32Q12 12 30 8 48 12 52 32V84" fill="none" stroke="currentColor" stroke-width=".6" opacity=".6"/><text x="30" y="56" text-anchor="middle">${n}</text></svg>`;
$('#gallery').innerHTML = MOMENTS.map((m, i) => {
  const media = m.video
    ? `${img(m.poster, 576, '', 'loading="lazy"')}<button class="play" type="button" data-video="media/${m.video}.mp4" aria-label="Play video: ${esc(m.caption)}"><span></span></button>`
    : m.width ? img(m.src, m.width, m.caption, 'loading="lazy"')
      : photo(m.src, m.caption, '(max-width: 700px) 46vw, 24vw', 'loading="lazy"');
  const cover = finePointer ? '' : `<button class="cover" type="button" aria-label="Reveal photo ${i + 1}: ${esc(m.caption)}">
      <span class="cover-art">${coverArt(String(i + 1).padStart(2, '0'))}</span><span class="cover-label">Tap to reveal</span></button>`;
  return `<figure class="tile${finePointer ? ' open' : ''}"><div class="ph"><div class="ph-media">${media}</div>${cover}</div><figcaption>${esc(m.caption)}</figcaption></figure>`;
}).join('') + (finePointer ? '' : `<button class="reveal-all" type="button" id="revealAll">Reveal them all</button>`);

const reveal = (tile, x = 50, y = 50) => {
  if (tile.classList.contains('open')) return;
  tile.style.setProperty('--rx', x + '%');
  tile.style.setProperty('--ry', y + '%');
  tile.classList.add('open');
  const cover = $('.cover', tile);
  const done = () => {
    cover?.remove();
    ($('.play', tile) || tile).focus?.({ preventScroll: true });
  };
  reduce ? done() : setTimeout(done, 700);
};
$('#gallery').addEventListener('click', e => {
  const c = e.target.closest('.cover');
  if (c) {
    const r = c.getBoundingClientRect();
    const x = e.clientX ? ((e.clientX - r.left) / r.width) * 100 : 50;
    const y = e.clientY ? ((e.clientY - r.top) / r.height) * 100 : 50;
    reveal(c.closest('.tile'), x, y);
    return;
  }
  if (e.target.closest('#revealAll')) {
    $$('.tile').forEach((t, i) => setTimeout(() => reveal(t), reduce ? 0 : i * 90));
    e.target.closest('#revealAll').remove();
    return;
  }
  const b = e.target.closest('.play');
  if (!b) return;
  const v = document.createElement('video');
  v.src = b.dataset.video; v.controls = true; v.playsInline = true; v.autoplay = true;
  b.parentElement.replaceChildren(v);
  v.play().catch(() => {});
});
$$('.tile').forEach(t => t.setAttribute('tabindex', '-1'));

/* ---------------- Moments: cursor trail (desktop) ---------------- */
if (finePointer && !reduce) {
  const trail = $('#trail');
  const pics = MOMENTS.filter(m => m.src && !m.width).map(m => `img/${m.src}-640.webp`);
  pics.forEach(src => { const im = new Image(); im.src = src; });
  let lx = -999, ly = -999, k = 0;
  const live = [];
  trail.addEventListener('pointermove', e => {
    const r = trail.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    if (Math.hypot(x - lx, y - ly) < 110) return;
    lx = x; ly = y;
    const el = document.createElement('img');
    el.src = pics[k++ % pics.length];
    el.alt = '';
    el.className = 'trail-img';
    el.style.left = x + 'px'; el.style.top = y + 'px';
    trail.appendChild(el);
    live.push(el);
    if (live.length > 6) live.shift().remove();
    gsap.timeline({ onComplete: () => { el.remove(); const j = live.indexOf(el); if (j > -1) live.splice(j, 1); } })
      .fromTo(el, { xPercent: -50, yPercent: -50, scale: .55, opacity: 0, rotation: gsap.utils.random(-9, 9) },
        { scale: 1, opacity: 1, duration: .45, ease: 'power3.out' })
      .to(el, { opacity: 0, scale: .9, y: 24, duration: .6, ease: 'power2.in' }, .8);
  });
}

$('#insta').href = COUPLE.instagram;
$('#insta').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="17.3" cy="6.7" r="1.1" fill="currentColor"/></svg>More on Instagram, ${esc(COUPLE.instagramHandle)}`;

/* ---------------- Countdown (guest's local date) ---------------- */
{
  const now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const start = new Date(...COUPLE.start), end = new Date(...COUPLE.end);
  const days = Math.round((start - today) / 864e5);
  $('#count').innerHTML = days > 0 ? `<b>${days}</b>${days === 1 ? 'day' : 'days'} to go`
    : today <= end ? 'The celebrations are on' : 'Thank you for celebrating with us';
}

/* ---------------- RSVP ---------------- */
if (COUPLE.rsvpUrl) {
  $('#rsvpBox').innerHTML = `<a class="btn" href="${esc(COUPLE.rsvpUrl)}" target="_blank" rel="noopener">RSVP online</a>`;
} else {
  $('#rsvpForm').addEventListener('submit', e => {
    e.preventDefault();
    const n = e.target.name.value.trim();
    $('#rsvpMsg').textContent = `Thank you${n ? ', ' + n : ''}. RSVPs aren’t open yet, so this wasn’t sent. Please reply again once the official invitation arrives.`;
  });
}

/* ---------------- Wardrobe planner film ---------------- */
const film = $('#film'), filmVideo = $('#filmVideo');
const openFilm = () => {
  if (!filmVideo.src) filmVideo.src = 'media/wardrobe-planner.mp4';
  film.showModal();
  filmVideo.play().catch(() => {});
};
$('#playPlanner').addEventListener('click', openFilm);
document.addEventListener('click', e => { if (e.target.closest('[data-planner]')) openFilm(); });
const closeFilm = () => { filmVideo.pause(); film.close(); };
$('#filmClose').addEventListener('click', closeFilm);
film.addEventListener('click', e => { if (e.target === film) closeFilm(); });
film.addEventListener('close', () => filmVideo.pause());

/* ---------------- Smooth scroll ---------------- */
let lenis = null;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.9 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || !lenis) return;
  const el = document.querySelector(a.getAttribute('href'));
  if (!el) return;
  e.preventDefault();
  lenis.scrollTo(el, { offset: a.getAttribute('href') === '#top' ? 0 : -8, duration: 1.4 });
});

/* ---------------- Nav ---------------- */
const nav = $('#nav');
const setScrolled = () => nav.toggleAttribute('data-scrolled', scrollY > 30);
addEventListener('scroll', setScrolled, { passive: true }); setScrolled();

/* ---------------- Celebrations: the tint follows the card on screen ---------------- */
const root = document.documentElement;
const themeMeta = $('meta[name=theme-color]');
const railLinks = $$('#rail a');
let current = -1;
const activate = i => {
  i = Math.max(0, Math.min(FUNCTIONS.length - 1, i));
  if (i === current) return;
  current = i;
  const f = FUNCTIONS[i];
  root.style.setProperty('--fn-wash', f.palette.wash);
  root.style.setProperty('--fn-deep', f.palette.deep);
  themeMeta.content = f.palette.wash;
  railLinks.forEach(a => a.setAttribute('aria-current', a.dataset.id === f.id));
};
activate(0);

const cards = $$('.fn');
cards.forEach((card, i) => ScrollTrigger.create({
  trigger: card, start: 'top 55%',
  onEnter: () => activate(i), onLeaveBack: () => activate(i - 1),
}));
ScrollTrigger.create({
  trigger: '#celebrations', start: 'top bottom', end: 'bottom top',
  onLeave: () => { themeMeta.content = '#fbf5ec'; },
  onLeaveBack: () => { themeMeta.content = '#fbf5ec'; },
});

if (!reduce) {
  const mm = gsap.matchMedia();
  // Stacking: the card underneath settles back softly as the next one rises over it.
  mm.add('(min-width: 901px) and (min-height: 621px)', () => {
    cards.forEach((card, i) => {
      const next = cards[i + 1];
      if (!next) return;
      gsap.timeline({ scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top+=90', scrub: true } })
        .to(card.querySelector('.fn-card'), { scale: 0.93, y: -16, ease: 'none' }, 0)
        .to(card.querySelector('.fn-shade'), { opacity: 0.6, ease: 'none' }, 0);
    });
  });
  // The artwork inside each arch drifts gently as the card arrives.
  cards.forEach(card => {
    const pic = card.querySelector('.arch-pic > *');
    gsap.fromTo(pic, { scale: 1.14, yPercent: 3 }, {
      scale: 1, yPercent: 0, ease: 'none',
      scrollTrigger: { trigger: card, start: 'top bottom', end: 'top top+=80', scrub: true },
    });
  });
  // Route line draws itself.
  gsap.fromTo('#routePath', { strokeDashoffset: 1 }, {
    strokeDashoffset: 0, ease: 'none',
    scrollTrigger: { trigger: '#route', start: 'top 80%', end: 'top 35%', scrub: true },
  });

  // Hero: walk through the arch into the garden, then the couple's portrait rises.
  gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom bottom', scrub: 0.6 },
  })
    .to('#scrollCue', { opacity: 0, duration: .06 }, 0)
    .to('#heroTitle', { opacity: 0, y: -50, duration: .22 }, 0)
    .to($('#wall') || {}, { scale: 2.6, duration: .5, ease: 'power1.in' }, 0)
    .to($('#wall') || {}, { opacity: 0, duration: .12 }, .38)
    .to('#gardenWrap', { scale: 1.3, duration: .6 }, 0)
    .fromTo('.portrait-veil', { opacity: 0 }, { opacity: 1, duration: .2 }, .36)
    .fromTo('.portrait-in', { opacity: 0, y: 70 }, { opacity: 1, y: 0, duration: .24, ease: 'power2.out' }, .42)
    .fromTo('#portraitArch .arch-pic img', { scale: 1.16 }, { scale: 1, duration: .45 }, .42)
    .to({}, { duration: .3 }, .7);
}

/* ---------------- Hero entrance: the names fade in once the garden is there ---------------- */
const heroIn = gsap.timeline({ paused: true });
if (!reduce) heroIn.from(['.hero-hi', '.hero-names', '.hero-date'], { opacity: 0, y: 14, duration: 1.5, stagger: .2, ease: 'power2.out' });

/* ---------------- The invitation ----------------
   Its ivory arch is drawn in the same shape and proportions as the garden's carved arch,
   so opening it pushes forward through one arch straight into the other. */
const gate = $('#gate');
const behind = $$('header.nav, main, footer.foot');
hero.setAttribute('tabindex', '-1');
let gateBox = null;

const layoutGate = () => {
  const T = gardenArch(), shape = gardenShape();
  const vw = innerWidth, vh = innerHeight;
  // the invitation's arch is a smaller copy of the garden's, so the push is always forwards
  const k = Math.min(.8, (vh * .64) / T.h, (vw * .8) / T.w);
  const w = T.w * k, h = T.h * k;
  const l = (vw - w) / 2, t = Math.max(vh * .17, (vh - h) / 2 + vh * .03);
  gateBox = { l, t, w, h, spring: shape.spring ?? .34 };
  gate.style.setProperty('--gl', l + 'px');
  gate.style.setProperty('--gt', t + 'px');
  gate.style.setProperty('--gw', w + 'px');
  gate.style.setProperty('--gh', h + 'px');
  gate.style.setProperty('--hole-mask', archMaskUrl(shape));
  $('#invClip path').setAttribute('d', archPath(shape));
  $('#invTrim').innerHTML = inviteTrim(shape) + inviteInnerLine(shape);
  const side = l - 18;
  const vineTop = h * gateBox.spring * .55, vineH = h - vineTop - 10;
  ['L', 'R'].forEach(sd => {
    const v = $('#vine' + sd);
    v.hidden = side < 44;
    v.style.top = vineTop + 'px';
    const vw2 = Math.min(56, side - 10);
    v.style.height = vineH + 'px';
    v.style.width = vw2 + 'px';
    if (!v.hidden) v.innerHTML = vineArt(vineH * 60 / vw2, sd.toLowerCase());
  });
  gate.style.setProperty('--copy-top', (h * gateBox.spring * .5) + 'px');
};

let resizeRaf = 0;
addEventListener('resize', () => {
  cancelAnimationFrame(resizeRaf);
  resizeRaf = requestAnimationFrame(() => {
    if (photoMode) layoutPhoto();
    if (gate.isConnected && !gate.classList.contains('opening')) layoutGate();
  });
});

const skipGate = sessionStorage.getItem('gate-opened') || (location.hash && location.hash !== '#top');
const revealHero = () => hero.classList.add('revealed');
const finishGate = () => {
  gate.remove();
  gsap.set(scene, { clearProps: 'transform' });
  behind.forEach(el => { el.inert = false; });
  document.body.classList.remove('locked');
  lenis?.start();
  revealHero();
  ScrollTrigger.refresh();
  hero.focus({ preventScroll: true });
};

if (skipGate) {
  gate.remove();
  heroIn.progress(1);
  revealHero();
  if (location.hash) requestAnimationFrame(() => document.querySelector(location.hash)?.scrollIntoView());
} else {
  document.body.classList.add('locked');
  behind.forEach(el => { el.inert = true; });
  lenis?.stop();
  gate.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><clipPath id="invClip" clipPathUnits="objectBoundingBox"><path d=""/></clipPath></svg>`);
  layoutGate();
  document.fonts?.ready.then(() => { if (photoMode) layoutPhoto(); });

  let opened = false;
  const open = () => {
    if (opened) return;
    opened = true;
    sessionStorage.setItem('gate-opened', '1');
    $('#openInvite').disabled = true;
    gate.classList.add('opening');
    if (reduce) {
      gsap.to(gate, { opacity: 0, duration: .6, ease: 'power1.inOut', onComplete: finishGate });
      return;
    }
    // Start the garden scaled down so its arch sits exactly in the invitation's arch,
    // then carry both forward together until the garden is at rest.
    const T = gardenArch(), G = gateBox, k = G.w / T.w, g = T.w / G.w;
    gsap.set(scene, { transformOrigin: '0 0', x: G.l - T.l * k, y: G.t - T.t * k, scale: k });
    gsap.set('#gateStage', { transformOrigin: '0 0' });
    gsap.timeline({ onComplete: finishGate })
      .to('#invCopy', { opacity: 0, y: -10, duration: .45, ease: 'power1.in' }, 0)
      .to('#invCentre', { opacity: 0, duration: .8, ease: 'power1.inOut' }, .3)
      .to('#gateStage', { x: T.l - G.l * g, y: T.t - G.t * g, scale: g, duration: 1.8, ease: 'power2.inOut' }, .7)
      .to(scene, { x: 0, y: 0, scale: 1, duration: 1.8, ease: 'power2.inOut' }, .7)
      // the emerald frame dissolves into the carved sandstone around the same opening
      .to(gate, { opacity: 0, duration: 1, ease: 'power1.inOut' }, 2.1)
      .add(() => heroIn.play(), 2.7);
  };
  $('#openInvite').addEventListener('click', open);
  $('#openInvite').focus({ preventScroll: true });
}

addEventListener('load', () => ScrollTrigger.refresh());
