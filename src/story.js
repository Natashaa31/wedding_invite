/* ---------------- Our story ----------------
   A letter that opens from the portrait: the arch around the couple widens until it fills the
   screen. The words live in src/data.js (STORY).

   Closing always returns to the same place on the page: the × button, Escape and the phone's
   back button all do it. Opening adds one history entry so "back" closes the story rather than
   leaving the site. */
import { gsap } from 'gsap';
import { STORY } from './data.js';
import { florals, goldSprig } from './art.js';

export function initStory({ dialog, from, openers, reduce, esc, pause, resume, onEnd }) {
  const $ = s => dialog.querySelector(s);
  const page = $('#storyPage');

  $('#storyText').innerHTML = `
    <p class="script">${esc(STORY.title)}</p>
    <h2>${esc(STORY.heading)}</h2>
    ${goldSprig()}
    <div class="story-parts"><i class="story-line" aria-hidden="true"></i>${STORY.parts.map(p => `<p class="story-part"><span class="story-lead">${esc(p.lead)}</span> ${esc(p.text)}</p>`).join('')}</div>
    <p class="story-end">${STORY.ending.map(esc).join('<br>')}</p>
    <p class="story-sign">With love,<br><b>Isha &amp; Aman</b></p>
    <p class="story-tag">#IAMinlove</p>`;
  $('#storyFloraL').innerHTML = florals({ w: 260, h: 220, s: 41, tone: 'blush' });
  $('#storyFloraR').innerHTML = florals({ w: 260, h: 220, s: 17, tone: 'lilac' });

  const lines = [...$('#storyText').children].filter(el => !el.matches('.story-parts'));
  const parts = [...dialog.querySelectorAll('.story-part')], thread = $('.story-line');
  let closing = false, opener = null, after = null;

  // The sheet, clipped to the portrait's arch on the page, and unclipped
  const OPEN = 'inset(0px 0px 0px 0px round 0px 0px 0px 0px)';
  const atArch = () => {
    const r = from().getBoundingClientRect(), c = r.width / 2;
    return `inset(${Math.max(0, r.top)}px ${innerWidth - r.right}px ${Math.max(0, innerHeight - r.bottom)}px ${r.left}px round ${c}px ${c}px 0px 0px)`;
  };
  const stop = () => gsap.killTweensOf([page, ...lines]);

  // Each paragraph slides in from its own side as it comes up, and the gold line follows the reader.
  const seen = reduce ? null : new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
  }), { root: page, rootMargin: '0px 0px -8% 0px' });
  const draw = () => {
    const box = thread.parentElement.getBoundingClientRect();
    thread.style.transform = `scaleY(${Math.min(1, Math.max(0, (innerHeight * .72 - box.top) / box.height))})`;
  };
  if (!reduce) { page.classList.add('moving'); page.addEventListener('scroll', draw, { passive: true }); }

  const open = e => {
    if (dialog.open) return;
    opener = e.currentTarget;
    pause();
    dialog.showModal();
    page.scrollTop = 0;
    page.focus({ preventScroll: true });   // so the arrow keys and space scroll the letter
    history.pushState({ story: true }, '');
    if (reduce) return;
    stop();
    draw();
    parts.forEach(p => { p.classList.remove('in'); seen.observe(p); });
    gsap.fromTo(page, { clipPath: atArch(), opacity: 0 }, { clipPath: OPEN, duration: .95, ease: 'power3.inOut', clearProps: 'clipPath' });
    gsap.to(page, { opacity: 1, duration: .25, ease: 'none' });
    gsap.fromTo(lines, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .6, delay: .45, stagger: .08, ease: 'power2.out', clearProps: 'all' });
  };

  const shut = () => {
    if (!dialog.open || closing) return;
    if (reduce) { dialog.close(); return; }
    closing = true;
    stop();
    gsap.timeline({ onComplete: () => dialog.close() })
      .fromTo(page, { clipPath: OPEN }, { clipPath: atArch(), duration: .6, ease: 'power3.inOut' }, 0)
      .to(page, { opacity: 0, duration: .25, ease: 'none' }, .4);
  };
  // Every way out goes through "back", so the extra history entry is always used up.
  const leave = () => { if (history.state?.story) history.back(); else shut(); };
  addEventListener('popstate', shut);

  dialog.addEventListener('close', () => {
    closing = false;
    stop();
    gsap.set([page, ...lines], { clearProps: 'all' });
    if (history.state?.story) history.back();   // closed by the browser itself
    resume();
    if (after) { const go = after; after = null; go(); }
    else (opener?.matches('button') ? opener : openers[0]).focus({ preventScroll: true });
  });
  dialog.addEventListener('cancel', e => { e.preventDefault(); leave(); });

  openers.forEach(el => el.addEventListener('click', open));
  $('#storyClose').addEventListener('click', leave);
  $('#storyRide').addEventListener('click', () => { after = onEnd; leave(); });
}
