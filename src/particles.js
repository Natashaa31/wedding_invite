/* Ambient particles for the celebrations stage.
   petals: drift down and sway; sparkles: twinkle and rise; fireflies: wander and glow.
   Changing the palette fades the old particles out and lets new ones drift in. */

export function createParticles(canvas) {
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = 1, raf = 0, running = false;
  let style = { type: 'petals', colors: ['#fff'] };
  const parts = [];

  const target = () => Math.round(Math.min(56, Math.max(22, (W * H) / 26000)));

  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  const spawn = (anywhere) => {
    const t = style.type;
    const c = style.colors[(Math.random() * style.colors.length) | 0];
    const p = { t, c, a: 0, dying: false, age: 0, rot: Math.random() * 6.28, vr: (Math.random() - .5) * .03 };
    p.x = Math.random() * W;
    if (t === 'petals') {
      p.y = anywhere ? Math.random() * H : -20;
      p.s = 5 + Math.random() * 7; p.vy = .35 + Math.random() * .55; p.sway = Math.random() * 6.28; p.max = .85;
    } else if (t === 'sparkles') {
      p.y = anywhere ? Math.random() * H : H + 10;
      p.s = 1.5 + Math.random() * 3.5; p.vy = -(.12 + Math.random() * .3); p.tw = Math.random() * 6.28; p.max = 1;
    } else {
      p.y = Math.random() * H;
      p.s = 1.6 + Math.random() * 2.2; p.vx = (Math.random() - .5) * .4; p.vy = (Math.random() - .5) * .3; p.tw = Math.random() * 6.28; p.max = .9;
    }
    parts.push(p);
  };

  const draw = (p) => {
    ctx.globalAlpha = p.a;
    ctx.fillStyle = p.c;
    if (p.t === 'petals') {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.scale(1, .55 + .45 * Math.abs(Math.sin(p.rot * 1.7)));
      ctx.beginPath();
      ctx.moveTo(0, -p.s);
      ctx.bezierCurveTo(p.s * .9, -p.s * .5, p.s * .7, p.s * .7, 0, p.s);
      ctx.bezierCurveTo(-p.s * .7, p.s * .7, -p.s * .9, -p.s * .5, 0, -p.s);
      ctx.fill(); ctx.restore();
    } else if (p.t === 'sparkles') {
      const k = .45 + .55 * Math.abs(Math.sin(p.tw));
      ctx.globalAlpha = p.a * k;
      const s = p.s * (0.7 + k * .6);
      ctx.save(); ctx.translate(p.x, p.y);
      ctx.beginPath();
      ctx.moveTo(0, -s * 2.4); ctx.quadraticCurveTo(0, 0, s * 2.4, 0); ctx.quadraticCurveTo(0, 0, 0, s * 2.4);
      ctx.quadraticCurveTo(0, 0, -s * 2.4, 0); ctx.quadraticCurveTo(0, 0, 0, -s * 2.4);
      ctx.fill(); ctx.restore();
    } else {
      const k = .35 + .65 * Math.abs(Math.sin(p.tw));
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.s * 6);
      g.addColorStop(0, p.c); g.addColorStop(1, 'rgba(255,220,140,0)');
      ctx.globalAlpha = p.a * k * .55; ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.s * 6, 0, 6.283); ctx.fill();
      ctx.globalAlpha = p.a * k; ctx.fillStyle = '#fff6d8';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.s * .6, 0, 6.283); ctx.fill();
    }
  };

  const tick = () => {
    if (!running) { raf = 0; return; }
    ctx.clearRect(0, 0, W, H);
    const alive = parts.filter(p => !p.dying).length;
    if (alive < target() && Math.random() < .25) spawn(false);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.age++;
      p.a += p.dying ? -.012 : (p.a < p.max ? .01 : 0);
      if (p.t === 'petals') { p.sway += .012; p.x += Math.sin(p.sway) * .5; p.y += p.vy; p.rot += p.vr; }
      else if (p.t === 'sparkles') { p.tw += .04; p.y += p.vy; }
      else { p.tw += .03; p.x += p.vx + Math.sin(p.age * .01) * .15; p.y += p.vy + Math.cos(p.age * .012) * .12; }
      const out = p.y > H + 30 || p.y < -40 || p.x < -40 || p.x > W + 40;
      if (p.a <= 0 && p.dying || out) { parts.splice(i, 1); continue; }
      draw(p);
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(tick);
  };

  return {
    set(next) {
      if (next.type === style.type && next.colors.join() === style.colors.join()) return;
      style = next;
      parts.forEach(p => { p.dying = true; });
      for (let i = 0; i < target() * .5; i++) spawn(true);
    },
    start() { if (running) return; running = true; if (!parts.length) for (let i = 0; i < target(); i++) spawn(true); raf = requestAnimationFrame(tick); },
    stop() { running = false; },
  };
}
