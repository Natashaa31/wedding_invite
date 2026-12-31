import '@fontsource-variable/cormorant-garamond/wght.css';
import '@fontsource-variable/cormorant-garamond/wght-italic.css';
import '@fontsource/libre-caslon-text/400.css';
import '@fontsource/libre-caslon-text/400-italic.css';
import '@fontsource/libre-caslon-text/700.css';
import '@fontsource/great-vibes/400.css';
import '@fontsource/tiro-devanagari-hindi/400.css';
import './styles.css';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createMusic } from './music.js';
import { initPhotoUpload } from './photo-upload.js';
import { initRoad } from './road.js';
import { initStory } from './story.js';
import { initKeepScrolling, onScreen } from './keep-scrolling.js';

import { COUPLE, GARDEN, TRAVEL, FUNCTIONS, DAY_NAMES, MOMENTS, HUNT } from './data.js';
import {
  defs, archFrame, archMaskUrl, archCarving, archBlooms, gardenArt,
  florals, goldSprig,
} from './art.js';
import { bouquetArt, bowArt, sealArt, pressedVineArt, pressedSprayArt, showerSprites } from './invite-art.js';
import { createShower } from './shower.js';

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
$('#footArch').innerHTML = archFrame('<img class="foot-logo" src="img/logo-400.png" alt="Isha and Aman’s monogram" width="400" height="355" loading="lazy">');
$('#footFloraL').innerHTML = florals({ w: 260, h: 220, s: 41, tone: 'blush' });
$('#footFloraR').innerHTML = florals({ w: 260, h: 220, s: 17, tone: 'lilac' });
$$('.sec-head .script, .moments-head .script').forEach(el => el.insertAdjacentHTML('afterend', goldSprig()));

/* ---------------- Celebrations ---------------- */
const tbc = t => `<span class="tbc">${t}</span>`;
const artFor = f => img(f.art, 576, `Illustration for the ${f.name}`, `loading="lazy" style="object-position:${f.artPosition || '50% 100%'}"`);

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
          <div><dt>Time</dt><dd>${f.time ? [].concat(f.time).map(esc).join('<br>') : tbc('To be confirmed')}</dd></div>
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
  return `${head}<a href="#fn-${f.id}" data-id="${f.id}">${esc(f.id === 'rang-lageya' ? f.theme : f.shortName || f.name)}</a>`;
}).join('') + `<button class="rail-planner" type="button" data-planner>Wardrobe planner</button>`;
$('#jump').innerHTML = FUNCTIONS.map(f =>
  `<a href="#fn-${f.id}" style="--c-wash:${f.palette.wash};--c-deep:${f.palette.deep}"><small>${esc(shortDate(f))}</small>${esc(f.id === 'rang-lageya' ? f.theme : f.shortName || f.name)}</a>`).join('');

/* ---------------- Travel ---------------- */
$('#borderHoursA').textContent = `Open ${TRAVEL.borderHours}`;
$('#borderHoursB').textContent = `from ${TRAVEL.borderHours}`;
$('#docs').innerHTML = TRAVEL.documents.map(d => `<li>${esc(d)}</li>`).join('');
$('#notAccepted').textContent = TRAVEL.notAccepted;
$('#tLow').textContent = `${TRAVEL.weather.low}°`;
$('#tHigh').textContent = `${TRAVEL.weather.high}°C`;
{
  const [lat, lng] = TRAVEL.hotelCoords;
  $('#mapFrame').src = `https://maps.google.com/maps?q=${encodeURIComponent(TRAVEL.hotel + ', ' + TRAVEL.hotelPlace)}&ll=${lat},${lng}&z=15&output=embed`;
  $('#mapOpen').href = TRAVEL.hotelMap;
  $('#mapDirections').href = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

/* ---------------- Moments: carousel ----------------
   The current photo sits large in the centre as a print; its neighbours fan out
   behind it. Arrows, dots, swipe, arrow keys, or a click on a side print move it. */
{
  const car = $('#carousel'), stage = $('#carStage'), cap = $('#carCap');
  const n = MOMENTS.length;
  stage.innerHTML = MOMENTS.map((m, i) => {
    const media = m.video
      ? `${img(m.poster, 576, '', 'draggable="false"')}<button class="play" type="button" data-video="media/${m.video}.mp4" aria-label="Play video: ${esc(m.caption)}"><span></span></button>`
      : m.width ? img(m.src, m.width, m.caption, 'draggable="false"')
        : photo(m.src, m.caption, '(max-width: 700px) 72vw, 420px', `draggable="false"${i > 2 && i < n - 2 ? ' loading="lazy"' : ''}`);
    return `<figure class="slide" data-i="${i}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${n}: ${esc(m.caption)}"><div class="print">${media}</div></figure>`;
  }).join('');
  $('#carDots').innerHTML = MOMENTS.map((m, i) => `<button type="button" data-go="${i}" aria-label="Show photo ${i + 1}: ${esc(m.caption)}"></button>`).join('');
  const slides = $$('.slide', stage), dots = $$('#carDots button');

  let active = 0, first = true, slow = false, lastMove = Date.now();
  const offset = i => { let d = ((i - active) % n + n) % n; if (d > n / 2) d -= n; return d; };
  const layout = () => {
    const narrow = innerWidth < 700;
    const sw = slides[0].offsetWidth;
    const reach = narrow ? 1 : 2;
    slides.forEach((s, i) => {
      const d = offset(i), a = Math.abs(d);
      const shown = a <= reach;
      const x = Math.sign(d) * (a === 0 ? 0 : sw * (narrow ? .78 : .66) + (a - 1) * sw * .5);
      const props = {
        x, y: a * 18, rotation: d * 3.5, scale: 1 - Math.min(a, 3) * .14,
        opacity: shown ? (a === 0 ? 1 : a === 1 ? .9 : .55) : 0,
        zIndex: 10 - a,
      };
      gsap.to(s, { ...props, duration: first || reduce ? 0 : slow ? 1.6 : .8, ease: slow ? 'power2.inOut' : 'power3.out', overwrite: true });
      s.classList.toggle('is-active', d === 0);
      s.setAttribute('aria-hidden', d !== 0);
      s.style.pointerEvents = shown ? '' : 'none';
      $$('button', s).forEach(b => { b.tabIndex = d === 0 ? 0 : -1; });
      if (d !== 0) $('video', s)?.pause();
    });
    dots.forEach((b, i) => b.setAttribute('aria-current', i === active));
    cap.textContent = MOMENTS[active].caption;
    first = false;
  };
  const go = (i, auto = false) => { active = ((i % n) + n) % n; slow = auto; lastMove = Date.now(); layout(); };
  layout();
  addEventListener('resize', () => { first = true; layout(); });

  // Moves on by itself every few seconds, slowly; holds still while someone is looking closely.
  const toggle = $('#carPause');
  let paused = reduce, inView = false, hovering = false, focused = false;
  const setPaused = p => {
    paused = p;
    toggle.setAttribute('aria-label', p ? 'Play slideshow' : 'Pause slideshow');
    toggle.classList.toggle('is-paused', p);
  };
  setPaused(paused);
  if (reduce) toggle.hidden = true;
  toggle.addEventListener('click', () => setPaused(!paused));
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; }, { threshold: .4 }).observe(stage);
  car.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hovering = true; });
  car.addEventListener('pointerleave', () => { hovering = false; });
  car.addEventListener('focusin', e => { focused = e.target !== toggle; });
  car.addEventListener('focusout', () => { focused = false; });
  setInterval(() => {
    const video = slides[active].querySelector('video');
    if (paused || !inView || hovering || focused || document.hidden || (video && !video.paused)) return;
    if (Date.now() - lastMove >= 4800) go(active + 1, true);
  }, 500);

  $('#carPrev').addEventListener('click', () => go(active - 1));
  $('#carNext').addEventListener('click', () => go(active + 1));
  $('#carDots').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(+b.dataset.go); });
  car.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(active - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(active + 1); }
  });

  // swipe / drag; a tap on a side print brings it forward
  let sx = 0, sy = 0, dragging = false, moved = false;
  stage.addEventListener('pointerdown', e => {
    if (e.button) return;
    dragging = true; moved = false; sx = e.clientX; sy = e.clientY;
  });
  stage.addEventListener('pointermove', e => {
    if (dragging && Math.abs(e.clientX - sx) > 8 && Math.abs(e.clientX - sx) > Math.abs(e.clientY - sy)) moved = true;
  });
  addEventListener('pointerup', e => {
    if (!dragging) return;
    dragging = false;
    const dx = e.clientX - sx;
    if (moved && Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1));
  });
  stage.addEventListener('click', e => {
    if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; return; }
    const s = e.target.closest('.slide');
    if (!s) return;
    const i = +s.dataset.i;
    if (i !== active) { e.preventDefault(); go(i); return; }
    const b = e.target.closest('.play');
    if (!b) return;
    const v = document.createElement('video');
    v.src = b.dataset.video; v.controls = true; v.playsInline = true; v.autoplay = true;
    b.parentElement.replaceChildren(v);
    v.play().catch(() => {});
  }, true);
}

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

/* ---------------- Our story: opens from the portrait ---------------- */
initStory({
  dialog: $('#story'), openers: [$('#storyOpen'), $('#portraitArch')], from: () => $('#portraitArch .arch'),
  reduce, esc,
  pause: () => lenis?.stop(), resume: () => lenis?.start(),
  onEnd: () => { if (lenis) lenis.scrollTo('#road', { duration: 1.6 }); else $('#road').scrollIntoView(); },
});

/* ---------------- Keep scrolling: for guests who have paused ---------------- */
{
  const heroEl = $('.hero'), road = $('#road'), foot = $('.foot');
  const markers = [$('#scrollCue'), $('#roadKeep'), ...$$('.onward')];
  const onward = () => {
    const vh = innerHeight, y = scrollY;
    if (!lenis) { scrollTo(0, y + vh * .8); return; }
    const portrait = heroEl.offsetHeight - vh, roadTop = road.offsetTop, roadEnd = roadTop + road.offsetHeight - vh;
    let to = y + vh * .75;
    if (y < portrait - 20) to = portrait;                                 // through the arch, to the couple
    else if (y < roadTop - 20) to = roadTop + vh * .5;                    // the car sets off
    else if (y < roadEnd - 20) to = Math.min(y + vh * 1.2, roadEnd);      // the drive
    lenis.scrollTo(to, { duration: Math.min(2.4, Math.max(1.1, (to - y) / vh * 1.4)) });
  };
  [$('#scrollCue'), $('#roadKeep')].forEach(b => b.addEventListener('click', onward));
  initKeepScrolling({
    button: $('#keepScrolling'), onward,
    blocked: () => !!$('#gate') || !!$('dialog[open]') || !$('#upPanel').hidden && $('#upPanel').getBoundingClientRect().bottom > 0 && $('#upPanel').getBoundingClientRect().top < innerHeight
      || foot.getBoundingClientRect().top < innerHeight * .8 || markers.some(onScreen),
  });
  const letter = $('#storyPage');
  initKeepScrolling({
    button: $('#storyKeep'), scroller: letter,
    blocked: () => !$('#story').open || onScreen($('#storyRide')),
    onward: () => letter.scrollBy({ top: innerHeight * .65, behavior: reduce ? 'auto' : 'smooth' }),
  });
}

/* ---------------- Nav ---------------- */
const nav = $('#nav');
const setScrolled = () => nav.toggleAttribute('data-scrolled', scrollY > 30);
/* ---------------- The #IAMinlove photo hunt ---------------- */
$('#huntIntro').textContent = HUNT.intro;
$('#huntDays').innerHTML = HUNT.days.map((d, i) => `
  <section class="hunt-day" aria-labelledby="hunt-day-${i}" style="--d-wash:${d.palette.wash};--d-deep:${d.palette.deep}">
    <h4 id="hunt-day-${i}"><span class="hunt-date">${esc(d.date)}</span><span class="hunt-events">${esc(d.events)}</span></h4>
    <ul>${d.ideas.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
  </section>`).join('');
initPhotoUpload($('#hunt'));

addEventListener('scroll', setScrolled, { passive: true }); setScrolled();

/* ---------------- Celebrations: the tint follows the card on screen ---------------- */
const tinted = $$('.cel-tint, #rail');   // the only things that use the tint
const themeMeta = $('meta[name=theme-color]');
const railLinks = $$('#rail a');
let current = -1;
const activate = i => {
  i = Math.max(0, Math.min(FUNCTIONS.length - 1, i));
  if (i === current) return;
  current = i;
  const f = FUNCTIONS[i];
  tinted.forEach(el => { el.style.setProperty('--fn-wash', f.palette.wash); el.style.setProperty('--fn-deep', f.palette.deep); });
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
    .to('#scrollCue', { autoAlpha: 0, duration: .06 }, 0)
    .to('#heroTitle', { opacity: 0, y: -50, duration: .22 }, 0)
    .to($('#wall') || {}, { scale: 2.6, duration: .5, ease: 'power1.in' }, 0)
    .to($('#wall') || {}, { opacity: 0, duration: .12 }, .38)
    .to('#gardenWrap', { scale: 1.3, duration: .6 }, 0)
    .fromTo('.portrait-veil', { opacity: 0 }, { opacity: 1, duration: .2 }, .36)
    .fromTo('.portrait-in', { autoAlpha: 0, y: 70 }, { autoAlpha: 1, y: 0, duration: .24, ease: 'power2.out' }, .42)
    .fromTo('#portraitArch .arch-pic img', { scale: 1.16 }, { scale: 1, duration: .45 }, .42)
    .to({}, { duration: .3 }, .7);
}

/* ---------------- The Road to Us: the scroll-driven drive after the portrait ---------------- */
initRoad({ reduce });

/* ---------------- Hero entrance: the names fade in once the garden is there ---------------- */
const heroIn = gsap.timeline({ paused: true });
if (!reduce) heroIn.from(['.hero-hi', '.hero-names', '.hero-date'], { opacity: 0, y: 14, duration: 1.5, stagger: .2, ease: 'power2.out' });

/* ---------------- Petal shower ---------------- */
const shower = reduce ? null : createShower($('#shower'), showerSprites());

/* ---------------- The invitation ----------------
   A parchment folio: two flaps with curved inner edges, tied with jute around a
   dried-flower bouquet and sealed with wax. Breaking the seal unties the twine,
   lifts the bouquet away and parts the flaps onto the garden. */
const gate = $('#gate');
const behind = $$('header.nav, main, footer.foot');
hero.setAttribute('tabindex', '-1');

/* The left flap's outline in px; the right flap is its mirror. Returns [fill, edge]. */
const flapPaths = (W, H, g, mirror) => {
  const cx = W / 2, w0 = Math.max(4, W * .01);
  const X = x => (mirror ? W - x : x).toFixed(1), Y = y => y.toFixed(1);
  const edge = `M${X(cx - g)} ${Y(-2)}C${X(cx - g)} ${Y(H * .2)} ${X(cx - w0)} ${Y(H * .22)} ${X(cx - w0)} ${Y(H * .4)}`
    + `L${X(cx - w0)} ${Y(H * .6)}C${X(cx - w0)} ${Y(H * .78)} ${X(cx - g)} ${Y(H * .8)} ${X(cx - g)} ${Y(H + 2)}`;
  const fill = `M${X(-2)} ${Y(-2)}L${edge.slice(1)}L${X(-2)} ${Y(H + 2)}Z`;
  return [fill, edge];
};
const layoutGate = () => {
  const W = innerWidth, H = innerHeight;
  const g = Math.max(80, Math.min(W * .26, H * .24));
  gate.style.setProperty('--g', g + 'px');
  [['#flapL', false], ['#flapR', true]].forEach(([sel, mirror]) => {
    const el = $(sel), [fill, edge] = flapPaths(W, H, g, mirror);
    $('.flap-paper', el).style.setProperty('--clip', `path('${fill}')`);
    const svg = $('.flap-edge', el);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const inset = mirror ? 1 : -1;
    $('.e1', svg).setAttribute('d', edge);
    $('.e2', svg).setAttribute('d', edge);
    $('.e2', svg).setAttribute('transform', `translate(${inset * 7} 0)`);
    $('.e3', svg).setAttribute('d', edge);
    $('.e3', svg).setAttribute('transform', `translate(${inset * 13} 0)`);
    const vine = $('.flap-vine', el);
    vine.innerHTML = pressedVineArt(vine.clientHeight * 80 / Math.max(1, vine.clientWidth));
  });
};

let resizeRaf = 0;
addEventListener('resize', () => {
  cancelAnimationFrame(resizeRaf);
  resizeRaf = requestAnimationFrame(() => {
    if (photoMode) layoutPhoto();
    if (gate.isConnected && !gate.classList.contains('opening')) layoutGate();
  });
});

const music = createMusic($('#music'), gsap);
music.autoplay();          // music first: now if the browser allows it, else on the guest's first tap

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
  shower?.start();
  if (location.hash) requestAnimationFrame(() => document.querySelector(location.hash)?.scrollIntoView());
} else {
  document.body.classList.add('locked');
  behind.forEach(el => { el.inert = true; });
  lenis?.stop();
  $('#bouquet').innerHTML = bouquetArt();
  $('#bow').innerHTML = bowArt();
  $('#sealWax').innerHTML = sealArt();
  $$('.flap-spray', gate).forEach(el => { el.innerHTML = pressedSprayArt(); });
  if (finePointer) $('#sealLabel').textContent = 'Click to open';
  layoutGate();
  document.fonts?.ready.then(() => { if (photoMode) layoutPhoto(); });

  let opened = false;
  const open = () => {
    if (opened) return;
    opened = true;
    // Start the song inside this tap, as the garden transition begins (if it isn't playing
    // already): browsers allow sound from a guest's gesture. If it fails, the invitation opens
    // anyway and the control offers a retry.
    music.start();
    sessionStorage.setItem('gate-opened', '1');
    gate.classList.add('opening');
    if (reduce) {
      gsap.to(gate, { opacity: 0, duration: .6, ease: 'power1.inOut', onComplete: finishGate });
      return;
    }
    const W = innerWidth;
    gsap.set(scene, { transformOrigin: '50% 45%', scale: 1.08 });
    gsap.timeline({ onComplete: finishGate })
      // the seal gives under the press, then lifts away
      .to('#openInvite', { scale: .9, duration: .14, ease: 'power2.out' }, 0)
      .to('#openInvite', { scale: 1.25, y: -14, opacity: 0, duration: .5, ease: 'power2.in' }, .14)
      // the bow slips loose and the twine draws back to either edge
      .to('#bow', { scale: .5, opacity: 0, rotation: 8, duration: .5, ease: 'power2.in' }, .3)
      .to('.tw', { scaleX: 0, duration: .7, ease: 'power2.inOut' }, .4)
      .to('.strip-top, .strip-bottom', { opacity: 0, duration: .5, ease: 'power1.in' }, .55)
      // the bouquet is lifted up and out
      .to('#bouquet', { yPercent: -95, scale: .9, duration: 1.2, ease: 'power2.in' }, .7)
      .to('#bouquet', { opacity: 0, duration: .45, ease: 'none' }, 1.4)
      // the flaps part onto the garden
      .to('#flapL', { x: -(W / 2 + 40), duration: 1.5, ease: 'power3.inOut' }, 1.05)
      .to('#flapR', { x: W / 2 + 40, duration: 1.5, ease: 'power3.inOut' }, 1.05)
      .to('#gateStrip', { opacity: 0, duration: 1, ease: 'power1.inOut' }, 1.25)
      .to(scene, { scale: 1, duration: 2.2, ease: 'power2.out' }, 1.05)
      .add(() => shower?.burst(), 1.2)
      .add(() => heroIn.play(), 1.9)
      .add(() => shower?.start(), 2.4);
  };
  $('#openInvite').addEventListener('click', open);
  $('#openInvite').focus({ preventScroll: true });
}

addEventListener('load', () => ScrollTrigger.refresh());
