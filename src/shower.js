/* A light shower of dried petals and pressed flowers drifting across the page.
   burst() throws a handful over the screen as the invitation opens; start()
   keeps a few drifting in from the sides for the rest of the visit. */

export function createShower(canvas, sprites) {
  const ctx = canvas.getContext('2d');
  // Each sprite is drawn once into a small bitmap and the bitmap is what gets drawn every frame:
  // drawing the SVG itself is re-rendered on each call by some browsers (Safari, so every iPhone),
  // which made the shower a steady drain while scrolling.
  const SPRITE = 96;                    // px: the largest petal is ~40 css px at 2x
  const imgs = [];
  const weights = [];
  sprites.forEach(s => {
    const im = new Image();
    const bmp = document.createElement('canvas');
    bmp.width = bmp.height = SPRITE;
    bmp.ready = false;
    im.onload = () => { bmp.getContext('2d').drawImage(im, 0, 0, SPRITE, SPRITE); bmp.ready = true; };
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.svg);
    imgs.push(bmp);
    weights.push(s.w);
  });
  const total = weights.reduce((a, b) => a + b, 0);
  const pickImg = () => {
    let r = Math.random() * total;
    for (let i = 0; i < imgs.length; i++) { if ((r -= weights[i]) <= 0) return imgs[i]; }
    return imgs[0];
  };

  let W = 0, H = 0, dpr = 1, scale = 1;
  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    scale = Math.min(1.15, Math.max(.75, Math.min(W, H) / 800));
  };
  resize();
  addEventListener('resize', resize);

  const items = [];
  const rand = (a, b) => a + Math.random() * (b - a);

  // from: 'left' | 'right' | 'top'; fast items belong to the opening burst
  const spawn = (from, fast = false) => {
    const size = rand(16, 30) * scale * (fast ? 1.1 : 1);
    let x, y, vx, vy;
    if (from === 'top') {
      x = rand(-.05, 1.05) * W; y = rand(-120, -20);
      vx = rand(-12, 12); vy = fast ? rand(110, 190) : rand(28, 48);
    } else {
      const left = from === 'left';
      x = left ? -size - rand(0, 40) : W + size + rand(0, 40);
      y = fast ? rand(-.05, .45) * H : rand(-.1, .55) * H;
      vx = (left ? 1 : -1) * (fast ? rand(150, 320) : rand(26, 58));
      vy = fast ? rand(40, 120) : rand(22, 42);
    }
    items.push({
      img: pickImg(), x, y, vx, vy, size,
      rot: rand(0, Math.PI * 2), vr: rand(-1.1, 1.1),
      flip: rand(0, Math.PI * 2), vf: rand(1.2, 2.8),
      sway: rand(10, 28), sf: rand(.5, 1.2), ph: rand(0, Math.PI * 2),
      alpha: rand(.82, 1), drag: fast ? .985 : 1,
    });
  };

  let running = false, steady = false, raf = 0, last = 0, t = 0, nextSpawn = 0;
  const target = () => (W < 700 ? 7 : 12);

  const frame = now => {
    raf = 0;
    const dt = Math.min(.05, (now - (last || now)) / 1000);
    last = now; t += dt;
    if (steady && t >= nextSpawn && items.length < target()) {
      const r = Math.random();
      spawn(r < .42 ? 'left' : r < .84 ? 'right' : 'top');
      nextSpawn = t + rand(.7, 1.6);
    }
    const wind = Math.sin(t * .23) * 12 + Math.sin(t * .071 + 1) * 8;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    for (let i = items.length - 1; i >= 0; i--) {
      const p = items[i];
      p.vx *= p.drag; if (p.drag < 1 && Math.abs(p.vx) < 40) p.drag = 1;
      p.x += (p.vx + wind + Math.sin(t * p.sf + p.ph) * p.sway) * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt; p.flip += p.vf * dt;
      if (p.y > H + 60 || p.x < -200 || p.x > W + 200) { items.splice(i, 1); continue; }
      if (!p.img.ready) continue;
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(Math.cos(p.flip) * .75 + (Math.cos(p.flip) < 0 ? -.25 : .25), 1);
      ctx.drawImage(p.img, -p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();
    }
    if (running && (steady || items.length)) raf = requestAnimationFrame(frame);
    else { running = false; ctx.clearRect(0, 0, W, H); }
  };

  const run = () => {
    if (running || document.hidden) return;
    running = true; last = 0;
    raf = requestAnimationFrame(frame);
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; running = false; }
    else if (steady || items.length) run();
  });

  return {
    burst() {
      const n = W < 700 ? 26 : 44;
      for (let i = 0; i < n; i++) spawn(i % 3 === 0 ? 'top' : i % 3 === 1 ? 'left' : 'right', true);
      run();
    },
    start() { steady = true; nextSpawn = t + 2; run(); },
  };
}
