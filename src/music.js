/* ---------------- Background music ----------------
   One looping song for the whole visit, on by default. It tries to start as the page loads;
   browsers that refuse sound before a guest's first gesture get it on that first tap or key
   (the seal that opens the invitation, usually). The gold control only mutes and unmutes.
   It steps aside while a video plays with sound, and comes back afterwards only if it was on. */

const SRC = 'media/wedding-song.mp3';
const VOLUME = 0.3;              // gentle: guests are reading, not dancing (yet)
const MUTED_KEY = 'music-muted'; // a guest's mute lasts for the visit, reloads included
const GESTURES = ['pointerup', 'touchend', 'keydown', 'click']; // events browsers accept as permission for sound

export function createMusic(button, gsap) {
  const audio = new Audio();
  audio.loop = true;
  audio.preload = 'auto';
  audio.src = SRC;

  const label = button.querySelector('.music-label');
  let on = sessionStorage.getItem(MUTED_KEY) !== '1'; // the guest wants music
  let waiting = false;           // on, but the browser wants a gesture first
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
      : state === 'waiting' ? 'Music starts with your first tap. Tap here to mute'
      : on ? 'Music on. Tap to mute' : 'Music off. Tap to play';
  };

  const quietPause = () => { fade?.kill(); audio.pause(); };

  // Blocked until the guest does something: start on their first gesture anywhere.
  const onGesture = (e) => {
    if (!waiting || !on) return;
    if (e.target instanceof Element && e.target.closest('#music')) return; // the control itself means "mute"
    play();
  };
  const awaitGesture = () => {
    waiting = true;
    render('waiting');
    GESTURES.forEach((t) => document.addEventListener(t, onGesture, true));
  };
  const stopAwaiting = () => {
    waiting = false;
    GESTURES.forEach((t) => document.removeEventListener(t, onGesture, true));
  };
  const fail = () => { on = false; heldBy = null; stopAwaiting(); quietPause(); render('failed'); };

  const play = ({ fadeIn = 1.5 } = {}) => {
    on = true;
    const id = ++attempt;
    if (audio.error) { audio.src = SRC; audio.load(); }      // a retry after a failed load
    fade?.kill();
    audio.volume = fadeIn ? 0 : VOLUME;
    if (!waiting) render('loading');
    let p;
    try { p = audio.play(); } catch { fail(); return; }
    Promise.resolve(p).then(() => {
      if (id !== attempt || !on) return;
      stopAwaiting();
      render(heldBy ? 'held' : 'playing');
      if (fadeIn) fade = gsap.to(audio, { volume: VOLUME, duration: fadeIn, ease: 'sine.inOut' });
    }).catch((err) => {
      if (id !== attempt || !on) return;
      if (err?.name === 'NotAllowedError') awaitGesture(); // no sound before a gesture: wait for one
      else fail();                                          // the file is missing or unplayable
    });
  };

  const mute = () => {
    on = false; heldBy = null; attempt++;
    stopAwaiting(); quietPause(); render('off');
    sessionStorage.setItem(MUTED_KEY, '1');
  };
  const unmute = () => { sessionStorage.removeItem(MUTED_KEY); play({ fadeIn: 1.2 }); };

  button.addEventListener('click', () => (on ? mute() : unmute()));
  audio.addEventListener('error', () => { if (on) fail(); });
  // the system paused it (headphones unplugged, a call, lock-screen controls): show that honestly
  audio.addEventListener('pause', () => { if (on && !heldBy && !waiting && !audio.ended) mute(); });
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

  render(on ? 'waiting' : 'off');
  return {
    // As the page loads: play now if the browser allows it, otherwise on the first gesture.
    autoplay: () => { if (on) play(); },
    // From inside the tap that opens the invitation: a gesture, so this one always may play.
    start: () => { if (on && (audio.paused || waiting)) play(); },
  };
}
