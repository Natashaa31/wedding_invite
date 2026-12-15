/* ---------------- Background music ----------------
   One looping song for the whole visit, started by the tap that opens the invitation.
   It steps aside while a video plays with sound, and comes back afterwards only if it was on. */

const SRC = 'media/wedding-song.mp3';
const VOLUME = 0.3;              // gentle: guests are reading, not dancing (yet)

export function createMusic(button, gsap) {
  const audio = new Audio();
  audio.loop = true;
  audio.preload = 'none';
  audio.src = SRC;

  const label = button.querySelector('.music-label');
  let on = false;                // the guest wants music
  let heldBy = null;             // the video with sound that the song is waiting on
  let attempt = 0;               // ignores the result of a play() that was superseded
  let fade = null;

  const render = (state) => {
    button.dataset.state = state;
    button.setAttribute('aria-pressed', String(on));
    const failed = state === 'failed';
    label.textContent = failed ? 'Music couldn’t play, try again' : 'Music';
    button.title = failed ? 'Music couldn’t play. Tap to try again'
      : state === 'held' ? 'Music paused for the video'
      : on ? 'Music on. Tap to turn off' : 'Music off. Tap to turn on';
  };

  const fail = () => { on = false; heldBy = null; quietPause(); render('failed'); };

  const quietPause = () => { fade?.kill(); audio.pause(); };

  // Must be called from inside a click handler the first time, or browsers refuse it.
  const play = ({ fadeIn = 3 } = {}) => {
    on = true;
    const id = ++attempt;
    if (audio.error) { audio.src = SRC; audio.load(); }      // a retry after a failed load
    fade?.kill();
    audio.volume = fadeIn ? 0 : VOLUME;
    render('loading');
    let p;
    try { p = audio.play(); } catch { fail(); return; }
    Promise.resolve(p).then(() => {
      if (id !== attempt || !on) return;
      render(heldBy ? 'held' : 'playing');
      if (fadeIn) fade = gsap.to(audio, { volume: VOLUME, duration: fadeIn, ease: 'sine.inOut' });
    }).catch(() => { if (id === attempt && on) fail(); });
  };

  const stop = () => { on = false; heldBy = null; attempt++; quietPause(); render('off'); };

  button.addEventListener('click', () => (on ? stop() : play({ fadeIn: 1.2 })));
  audio.addEventListener('error', () => { if (on) fail(); });
  // the system paused it (headphones unplugged, a call, lock-screen controls): show that honestly
  audio.addEventListener('pause', () => { if (on && !heldBy && !audio.ended) stop(); });
  audio.addEventListener('playing', () => { if (on) render(heldBy ? 'held' : 'playing'); });

  // Videos with sound: media events don't bubble, so listen while they travel down.
  const audible = (v) => !v.paused && !v.ended && !v.muted && v.volume > 0;
  const onVideo = (e) => {
    const v = e.target;
    if (!(v instanceof HTMLVideoElement)) return;
    if (audible(v)) {
      if (on && !heldBy) { heldBy = v; quietPause(); render('held'); }
      else if (heldBy) heldBy = v;
    } else if (v === heldBy) {
      heldBy = null;
      if (on) play({ fadeIn: 1.5 });
    }
  };
  ['play', 'playing', 'pause', 'ended', 'volumechange', 'emptied'].forEach((t) => document.addEventListener(t, onVideo, true));

  render('off');
  return {
    start: () => play({ fadeIn: 4 }),
    show: () => { button.hidden = false; },
  };
}
