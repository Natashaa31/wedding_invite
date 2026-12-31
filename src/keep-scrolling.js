/* ---------------- Keep scrolling ----------------
   A small button at the bottom of the screen for guests who have come to a stop. It appears after
   a short pause wherever there is more to see, hides the moment they move, and a tap takes them on.
   It stays away while `blocked()` is true, and while one of the fixed markers (.onward) or the
   opening arch's cue is already on screen saying the same thing. */
export function initKeepScrolling({ button, scroller = window, delay = 2200, blocked, onward }) {
  const top = () => (scroller === window ? scrollY : scroller.scrollTop);
  let last = Date.now(), at = top();
  const quiet = () => { last = Date.now(); button.classList.remove('is-on'); };

  scroller.addEventListener('scroll', () => {
    if (Math.abs(top() - at) < 4) return;   // ignore the browser's own small adjustments
    at = top();
    quiet();
  }, { passive: true });
  ['pointerdown', 'keydown', 'popstate', 'resize'].forEach(t => addEventListener(t, quiet, { passive: true }));
  button.addEventListener('click', () => { quiet(); onward(); });

  setInterval(() => {
    if (blocked()) quiet();
    else if (Date.now() - last >= delay) button.classList.add('is-on');
  }, 300);
}

/* Wholly in view (below the navigation): a marker cut off by the edge helps nobody. */
export const onScreen = el => {
  const r = el.getBoundingClientRect();
  return r.height > 0 && r.top >= 64 && r.bottom <= innerHeight && getComputedStyle(el).visibility !== 'hidden' && +getComputedStyle(el).opacity > .3;
};
