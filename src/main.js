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

import { COUPLE, TRAVEL, FUNCTIONS, DAY_NAMES, MOMENTS } from './data.js';
import { defs, archFrame, haldiArt, doorArt } from './art.js';
import { createParticles } from './particles.js';

gsap.registerPlugin(ScrollTrigger);

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const img = (name, w, alt = '', extra = '') => `<img src="img/${name}-${w}.webp" alt="${esc(alt)}" ${extra}>`;

/* ---------------- Static artwork ---------------- */
$('#defs').innerHTML = defs();
$('#doorL').innerHTML = doorArt('l');
$('#doorR').innerHTML = doorArt('r');
$('#heroArch').innerHTML = archFrame(
  `<img src="img/cover-1100.webp" srcset="img/cover-640.webp 640w, img/cover-1100.webp 1100w" sizes="(max-width: 900px) 70vw, 30vw"
     alt="Isha and Aman sitting together in a sunlit room, framed by an open glass door" fetchpriority="high">`);
$('#footArch').innerHTML = archFrame('');

/* ---------------- Celebrations ---------------- */
const tbc = t => `<span class="tbc">${t}</span>`;
const artFor = f => f.art === 'haldi'
  ? haldiArt()
  : img(f.art, 576, `Illustration for the ${f.name}`, `loading="lazy" style="object-position:${f.artPosition || '50% 100%'}"`);

$('#deck').innerHTML = FUNCTIONS.map((f, i) => `
  <article class="fn" id="fn-${f.id}" data-i="${i}" aria-labelledby="fn-${f.id}-name"
    style="--c-bg:${f.palette.bg};--c-accent:${f.palette.accent};--c-glow:${f.palette.glow};--c-ink:${f.palette.ink}">
    <div class="fn-card">
      ${archFrame(artFor(f), { cls: f.artVariant ? 'art-' + f.artVariant : '' })}
      <div class="fn-text">
        <p class="fn-day"><b>${DAY_NAMES[f.day]}</b>${esc(f.date)}</p>
        ${f.theme ? `<p class="fn-theme">${esc(f.theme)}</p>` : ''}
        <h3 class="fn-name" id="fn-${f.id}-name">${esc(f.name)}</h3>
        <p class="fn-about">${esc(f.about)}</p>
        <dl class="fn-facts">
          <div><dt>Time</dt><dd>${f.time ? esc(f.time) : tbc('To be confirmed')}</dd></div>
          <div><dt>Venue</dt><dd>${f.venue ? esc(f.venue) : tbc('To be confirmed')}${f.map ? `<br><a href="${esc(f.map)}" target="_blank" rel="noopener">Open in Maps</a>` : ''}</dd></div>
        </dl>
        <div class="fn-dress">
          <h4>Dress code</h4>
          ${f.dress ? `
            <dl><dt>Women</dt><dd>${esc(f.dress.women)}</dd><dt>Men</dt><dd>${esc(f.dress.men)}</dd></dl>
            <div class="swatches" role="img" aria-label="Colour palette: ${esc(f.dress.mood)}">
              ${f.dress.colors.map(c => `<i style="background:${esc(c)}"></i>`).join('')}
              <span>${esc(f.dress.mood)}</span>
            </div>` : `<p class="fn-pending">The couple’s dress note for this one is on its way. Check back soon.</p>`}
          ${f.note ? `<p class="fn-note">${esc(f.note)}</p>` : ''}
        </div>
      </div>
    </div>
    <div class="fn-shade" aria-hidden="true"></div>
  </article>`).join('');

let lastDay = 0;
$('#rail').innerHTML = FUNCTIONS.map(f => {
  const head = f.day !== lastDay ? `<p class="rail-day">${DAY_NAMES[f.day]}, ${esc(f.date.split(',')[1].trim().replace(' January', ' Jan'))}</p>` : '';
  lastDay = f.day;
  return `${head}<a href="#fn-${f.id}" data-id="${f.id}">${esc(f.name)}</a>`;
}).join('');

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

/* ---------------- Moments ---------------- */
$('#reel').innerHTML = MOMENTS.map((m, i) => m.video ? `
  <figure>
    <div class="ph">${img(m.poster, 576, '', 'loading="lazy"')}
      <button class="play" type="button" data-video="media/${m.video}.mp4" aria-label="Play video: ${esc(m.caption)}"><span></span></button>
    </div>
    <figcaption>${esc(m.caption)}</figcaption>
  </figure>` : `
  <figure>
    <div class="ph">${m.width
      ? img(m.src, m.width, m.caption, 'loading="lazy"')
      : `<img src="img/${m.src}-640.webp" srcset="img/${m.src}-640.webp 640w, img/${m.src}-1100.webp 1100w" sizes="(max-width: 900px) 70vw, 26vw" alt="${esc(m.caption)}" loading="${i < 3 ? 'eager' : 'lazy'}">`}
    </div>
    <figcaption>${esc(m.caption)}</figcaption>
  </figure>`).join('');

$('#reel').addEventListener('click', e => {
  const b = e.target.closest('.play');
  if (!b) return;
  const v = document.createElement('video');
  v.src = b.dataset.video; v.controls = true; v.playsInline = true; v.autoplay = true;
  b.parentElement.replaceChildren(v);
  v.play().catch(() => {});
});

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
$('#playPlanner').addEventListener('click', () => {
  if (!filmVideo.src) filmVideo.src = 'media/wardrobe-planner.mp4';
  film.showModal();
  filmVideo.play().catch(() => {});
});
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

/* ---------------- Nav tone ---------------- */
const nav = $('#nav');
const setScrolled = () => nav.toggleAttribute('data-scrolled', scrollY > 30);
addEventListener('scroll', setScrolled, { passive: true }); setScrolled();
$$('[data-tone]').forEach(sec => ScrollTrigger.create({
  trigger: sec, start: 'top top+=64', end: 'bottom top+=64',
  onToggle: s => { if (s.isActive) nav.dataset.tone = sec.dataset.tone; else if (nav.dataset.tone === sec.dataset.tone) delete nav.dataset.tone; },
}));

/* ---------------- The procession: palette follows the card on screen ---------------- */
const root = document.documentElement;
const particles = reduce ? null : createParticles($('#particles'));
const railLinks = $$('#rail a');
let current = -1;
const activate = i => {
  i = Math.max(0, Math.min(FUNCTIONS.length - 1, i));
  if (i === current) return;
  current = i;
  const f = FUNCTIONS[i];
  root.style.setProperty('--fn-bg', f.palette.bg);
  root.style.setProperty('--fn-accent', f.palette.accent);
  root.style.setProperty('--fn-glow', f.palette.glow);
  $('meta[name=theme-color]').content = f.palette.bg;
  railLinks.forEach(a => a.setAttribute('aria-current', a.dataset.id === f.id));
  particles?.set(f.particles);
};
activate(0);

const cards = $$('.fn');
cards.forEach((card, i) => ScrollTrigger.create({
  trigger: card, start: 'top 55%',
  onEnter: () => activate(i), onLeaveBack: () => activate(i - 1),
}));
ScrollTrigger.create({
  trigger: '#celebrations', start: 'top bottom', end: 'bottom top',
  onToggle: s => { if (!particles) return; s.isActive ? particles.start() : particles.stop(); },
  onLeave: () => { $('meta[name=theme-color]').content = '#4a0a18'; },
  onLeaveBack: () => { $('meta[name=theme-color]').content = '#4a0a18'; },
});

if (!reduce) {
  const mm = gsap.matchMedia();
  // Stacking: the card underneath settles back as the next one rises over it.
  mm.add('(min-width: 901px) and (min-height: 621px)', () => {
    cards.forEach((card, i) => {
      const next = cards[i + 1];
      if (!next) return;
      gsap.timeline({ scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top+=90', scrub: true } })
        .to(card.querySelector('.fn-card'), { scale: 0.9, y: -20, ease: 'none' }, 0)
        .to(card.querySelector('.fn-shade'), { opacity: 0.55, ease: 'none' }, 0);
    });
  });
  // The artwork inside each arch drifts gently as the card arrives.
  cards.forEach(card => {
    const pic = card.querySelector('.arch-pic > *');
    gsap.fromTo(pic, { scale: 1.18, yPercent: 4 }, {
      scale: 1, yPercent: 0, ease: 'none',
      scrollTrigger: { trigger: card, start: 'top bottom', end: 'top top+=80', scrub: true },
    });
  });
  // Route line draws itself.
  gsap.fromTo('#routePath', { strokeDashoffset: 1 }, {
    strokeDashoffset: 0, ease: 'none',
    scrollTrigger: { trigger: '#route', start: 'top 80%', end: 'top 35%', scrub: true },
  });
  // Moments: vertical scroll drives the film strip sideways on larger screens.
  mm.add('(min-width: 901px)', () => {
    const reel = $('#reel');
    const dist = () => Math.max(0, reel.scrollWidth - innerWidth);
    gsap.to(reel, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: '#moments', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.6, invalidateOnRefresh: true },
    });
  });
}

/* ---------------- Gate and the hero's entrance ---------------- */
const gate = $('#gate');
const heroIn = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
if (!reduce) {
  heroIn
    .from('.hero-arch .arch-line', { opacity: 0, scale: 0.96, duration: 1.8, stagger: 0.25 }, 0)
    .from('.hero-arch .arch-pic', { opacity: 0, scale: 1.06, duration: 1.6 }, 0.3)
    .from('.hero-names .n1', { xPercent: -18, opacity: 0, duration: 1.4 }, 0.5)
    .from('.hero-names .n2', { xPercent: 18, opacity: 0, duration: 1.4 }, 0.6)
    .from('.hero-names .amp', { opacity: 0, scale: 0.7, duration: 1.2 }, 1.1)
    .from(['.hero-hi', '.hero-foot'], { opacity: 0, y: 14, duration: 1, stagger: 0.1 }, 1.2);
}

const skipGate = sessionStorage.getItem('gate-opened') || (location.hash && location.hash !== '#top');
const finishGate = () => {
  gate.remove();
  document.body.classList.remove('locked');
  lenis?.start();
  ScrollTrigger.refresh();
};

if (skipGate) {
  gate.remove();
  heroIn.progress(1);
  if (location.hash) requestAnimationFrame(() => document.querySelector(location.hash)?.scrollIntoView());
} else {
  document.body.classList.add('locked');
  lenis?.stop();
  const open = () => {
    sessionStorage.setItem('gate-opened', '1');
    $('#seal').disabled = true;
    if (reduce) {
      gsap.to(gate, { opacity: 0, duration: 0.4, onComplete: finishGate });
      return;
    }
    gsap.timeline({ onComplete: finishGate })
      .to('.seal', { scale: 1.25, opacity: 0, duration: 0.5, ease: 'power2.in' })
      .to('.gate-copy > :not(.seal)', { opacity: 0, y: -10, duration: 0.4, stagger: 0.04 }, 0)
      .to('#doorL', { rotateY: -108, duration: 1.8, ease: 'power3.inOut' }, 0.35)
      .to('#doorR', { rotateY: 108, duration: 1.8, ease: 'power3.inOut' }, 0.35)
      .to(gate, { backgroundColor: 'rgba(28,4,11,0)', duration: 1.2 }, 0.6)
      .add(() => heroIn.play(), 0.9)
      .to(gate, { opacity: 0, duration: 0.4 }, 1.8);
  };
  $('#seal').addEventListener('click', open);
  const onKey = e => {
    if (!['Enter', ' ', 'Escape'].includes(e.key)) return;
    e.preventDefault();
    removeEventListener('keydown', onKey);
    open();
  };
  addEventListener('keydown', onKey);
  $('#seal').focus({ preventScroll: true });
}

addEventListener('load', () => ScrollTrigger.refresh());
