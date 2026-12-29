(() => {
  'use strict';

  const TAU = 2 * Math.PI;
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(x, hi));
  const palettes = [
    ['#79ddff', '#ffbfdf', '#96ffe7', '#b1a6ff'],
    ['#ffaad4', '#9be7ff', '#fff09d', '#d998ff'],
    ['#bea4ff', '#ffe3a6', '#87f5ff', '#ff9fcc'],
    ['#83efd9', '#acbdff', '#ffcaea', '#86e6ff'],
    ['#ffcd9b', '#faabe0', '#91edff', '#ff918d']
  ];

  function oval(ctx, x, y, rx, ry, angle, color) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
  }

  // Cache the thin-film reflections so motion only needs a few sprite draws.
  function makeFilm([base, rose, light, shade]) {
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 432;
    const c = sprite.getContext('2d');
    c.translate(216, 216);
    c.scale(2, 2);
    const radial = c.createRadialGradient(0, 0, 0, 0, 0, 106);
    [[0, base + '2e'], [.55, base + '3d'], [.79, shade + '66'],
      [.91, base + '9d'], [.94, light + 'bc'], [.95, base + '42'], [1, base + '00']
    ].forEach(([stop, color]) => radial.addColorStop(stop, color));
    oval(c, 0, 0, 106, 106, 0, radial);

    const rainbow = c.createConicGradient
      ? c.createConicGradient(-Math.PI, 0, 0)
      : c.createLinearGradient(-94, -40, 90, 50);
    [rose, '#fffadb', base, shade, rose, '#ffe89e', light, base, rose]
      .forEach((color, i) => rainbow.addColorStop(i / 8, color));
    c.beginPath();
    c.arc(0, 0, 98, 0, TAU);
    c.lineWidth = 4;
    c.strokeStyle = rainbow;
    c.stroke();

    const reflection = c.createLinearGradient(-25, -100, 25, 96);
    reflection.addColorStop(0, '#ffffffb8');
    reflection.addColorStop(.16, base + '6b');
    reflection.addColorStop(.42, base + '08');
    reflection.addColorStop(.68, shade + '13');
    reflection.addColorStop(.89, light + 'a6');
    reflection.addColorStop(1, '#fffce5fa');
    oval(c, 0, 0, 94, 94, 0, reflection);

    // Overlapping tapered crescents give both sides a liquid meniscus.
    function crescent(angle, size, depth, paint) {
      c.save();
      c.rotate(angle);
      const h = -94 * Math.cos(size), w = 94 * Math.sin(size);
      c.beginPath();
      c.arc(0, 0, 94, -Math.PI / 2 - size, -Math.PI / 2 + size);
      c.bezierCurveTo(.62 * w, depth, -.62 * w, depth, -w, h);
      c.fillStyle = paint;
      c.fill();
      c.restore();
    }
    crescent(2.98, 1.0, -80, rainbow);
    crescent(2.78, .64, -92, '#fffef5c9');
    crescent(-1.32, .49, -84, rose + 'a6');
    crescent(.88, .54, -85, '#ffefffbf');
    oval(c, -44, -58, 32, 14, -.62, '#ffffff5e');
    oval(c, -46, -60, 24, 10, -.64, '#fffffff5');
    oval(c, -74, -30, 5.5, 8, .5, '#ffffffff');
    oval(c, -16, -82, 4, 3, -.2, '#ffffffe6');
    oval(c, 68, 39, 10, 4, -1.0, '#ffffffe6');
    oval(c, 61, 55, 3, 3, 0, '#ffffffda');
    return sprite;
  }

  function glint(c, x, y, r) {
    c.beginPath();
    c.moveTo(x, y - r);
    c.quadraticCurveTo(x, y, x + r * .76, y);
    c.quadraticCurveTo(x, y, x, y + r);
    c.quadraticCurveTo(x, y, x - r * .76, y);
    c.quadraticCurveTo(x, y, x, y - r);
    c.fillStyle = '#fffde4';
    c.fill();
  }

  window.createBubbles = function createBubbles(canvas, onPop) {
    const ctx = canvas.getContext('2d');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const fingers = new Map();
    const films = [];
    let balls = [], bursts = [], queue = [];
    let width = 0, height = 0, radius = 0;
    let running = false, frame = 0, last = 0, clock = 0;
    let reduced = motion.matches;

    function add(scale, age) {
      // Give new bubbles the emptiest patch of air, including after a swipe.
      let best = -Infinity, x, y;
      const target = Math.min(radius * scale, Math.min(width, height) * .42);
      for (let n = 0; n < 65; n++) {
        const a = rand(target + 3, width - target - 3);
        const b = rand(target + 3, height - target - 3);
        let gap = Math.min(a, b, width - a, height - b) - 3;
        for (const other of balls) {
          gap = Math.min(gap, Math.hypot(a - other.x, b - other.y) - other.r - 4);
          if (gap < best) break;
        }
        for (const p of fingers.values()) gap = Math.min(gap, Math.hypot(a - p.x, b - p.y) - 20);
        if (gap > best) { x = a; y = b; best = gap; }
      }
      const phase = rand(0, TAU), speed = rand(9, 19);
      balls.push({
        x, y, r: clamp(best, Math.min(23, target), target), age, phase,
        vx: Math.cos(phase) * speed, vy: Math.sin(phase) * speed,
        tilt: rand(-.27, .27), color: Math.floor(rand(0, films.length))
      });
    }

    function refresh(animate = true) {
      if (!running || !width || !height) return;
      balls = []; bursts = []; queue = [];
      radius = Math.min(15 + Math.min(width, height) * .065, Math.min(width, height) * .29);
      const count = clamp(Math.round(width * height * .42 / (Math.PI * radius * radius)), 3, 32);
      for (let i = 0; i < count; i++) {
        add(1.32 - .67 * i / count + rand(-.05, .05), animate && !reduced ? rand(-.15, 0) : 1);
      }
      requestDraw();
    }

    function resize() {
      if (!running) return;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      const ratio = Math.min(2.5, window.devicePixelRatio || 1);
      if (w === width && h === height && canvas.width === Math.round(w * ratio)) return;
      width = w; height = h;
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (w > 12 && h > 12) refresh(false);
    }

    function move(dt) {
      for (let i = 0; i < balls.length; i++) {
        const a = balls[i];
        a.vx += Math.sin(clock * .85 + a.phase) * dt * 5;
        a.vy += Math.cos(clock * .7 + a.phase) * dt * 6;
        const speed = Math.hypot(a.vx, a.vy) || 1;
        const k = clamp(speed, 6, 23) / speed;
        a.vx *= k; a.vy *= k;
        a.x += a.vx * dt; a.y += a.vy * dt;
        for (let j = 0; j < i; j++) {
          const b = balls[j], dx = a.x - b.x, dy = a.y - b.y;
          const min = a.r + b.r + 3;
          if (dx * dx + dy * dy >= min * min) continue;
          const d = Math.hypot(dx, dy) || 1;
          const nx = dx / d, ny = dy / d;
          const wa = b.r ** 2 / (a.r ** 2 + b.r ** 2), wb = 1 - wa;
          const impulse = -1.88 * Math.min(0, (a.vx - b.vx) * nx + (a.vy - b.vy) * ny);
          a.vx += wa * impulse * nx; a.vy += wa * impulse * ny;
          b.vx -= wb * impulse * nx; b.vy -= wb * impulse * ny;
          a.x += wa * (min - d) * nx; a.y += wa * (min - d) * ny;
          b.x -= wb * (min - d) * nx; b.y -= wb * (min - d) * ny;
        }
      }
      for (const a of balls) {
        const margin = a.r + 3;
        if (a.x < margin) a.vx = Math.abs(a.vx);
        if (a.x > width - margin) a.vx = -Math.abs(a.vx);
        if (a.y < margin) a.vy = Math.abs(a.vy);
        if (a.y > height - margin) a.vy = -Math.abs(a.vy);
        a.x = clamp(a.x, margin, width - margin);
        a.y = clamp(a.y, margin, height - margin);
      }
    }

    function pop(i) {
      const [a] = balls.splice(i, 1);
      const count = reduced ? 6 : 18;
      const drops = Array.from({length: count}, (_, j) => {
        const angle = (j + Math.random()) * TAU / count;
        return {dx: Math.cos(angle), dy: Math.sin(angle), speed: rand(.45, 1.28), size: rand(1.4, 4.2)};
      });
      bursts.push({ ...a, drops, age: 0 });
      queue.push({ time: clock + (reduced ? .15 : rand(.35, .8)), scale: rand(.74, 1.25) });
      requestDraw();
      onPop?.(clamp((a.r / radius - .62) / .75, 0, 1));
    }

    function drawBurst(a) {
      const t = a.age / (reduced ? .15 : .48);
      if (t >= 1) return false;
      ctx.globalAlpha = (1 - t) ** 1.5;
      ctx.strokeStyle = palettes[a.color][2];
      ctx.lineWidth = 3 * (1 - t);
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r * (reduced ? 1 : 1 + .55 * t), 0, TAU);
      ctx.stroke();
      a.drops.forEach(({dx, dy, speed, size}, i) => {
        const d = a.r * (reduced ? 1 : .9 + speed * t * (2 - t));
        const x = a.x + d * dx, y = a.y + d * dy + (reduced ? 0 : t * t * 28);
        if (i % 4 === 0) glint(ctx, x, y, size * 2.8);
        else oval(ctx, x, y, size, size, 0, palettes[a.color][i % 4]);
      });
      ctx.globalAlpha = 1;
      return true;
    }

    function requestDraw() {
      if (running && width > 12 && height > 12 && !document.hidden && !frame) {
        frame = requestAnimationFrame(draw);
      }
    }

    function draw(now) {
      frame = 0;
      const dt = last ? Math.min(.05, (now - last) / 1000) : 0;
      last = now; clock += dt;
      for (let i = queue.length - 1; i >= 0; i--) {
        if (clock >= queue[i].time) add(queue.splice(i, 1)[0].scale, 0);
      }
      if (!reduced) move(dt);
      ctx.clearRect(0, 0, width, height);
      for (const a of balls) {
        a.age += dt;
        const t = reduced ? 1 : clamp(a.age / .32, 0, 1);
        if (!t) continue;
        const size = a.r * 1.08 * (1 + (t - 1) ** 2 * (2.5 * t - 1));
        const wobble = reduced ? 1 : 1 + .017 * Math.sin(clock * 2.35 + a.phase);
        ctx.save();
        ctx.translate(a.x, a.y);
        ctx.rotate(a.tilt + (reduced ? 0 : .07 * Math.sin(clock + a.phase)));
        ctx.scale(wobble, 1 / wobble);
        ctx.drawImage(films[a.color], -size, -size, size * 2, size * 2);
        if (a.phase < 2.3) {
          const shine = reduced ? .9 : .78 + .37 * Math.sin(2.8 * clock + a.phase * 5);
          glint(ctx, size * .62, -size * .61, size * .175 * shine);
        }
        ctx.restore();
      }
      bursts = bursts.filter(a => { a.age += dt; return drawBurst(a); });
      if (!reduced || bursts.length || queue.length) requestDraw();
    }

    function swipe(e) {
      if (!running || (e.type !== 'pointerdown' && !fingers.has(e.pointerId))) return;
      const box = canvas.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const p = { x: (e.clientX - box.left) * width / box.width, y: (e.clientY - box.top) * height / box.height };
      const from = fingers.get(e.pointerId) || p;
      fingers.set(e.pointerId, p);
      const dx = p.x - from.x, dy = p.y - from.y;
      // Test the swept segment, not just reported touch samples.
      for (let i = balls.length - 1; i >= 0; i--) {
        const a = balls[i];
        if (!reduced && a.age < .11) continue;
        const t = clamp(((a.x - from.x) * dx + (a.y - from.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        if (Math.hypot(a.x - from.x - dx * t, a.y - from.y - dy * t) <= a.r + 3) pop(i);
      }
    }

    function press(e) {
      if (!running || e.button !== 0) return;
      if (e.isTrusted) canvas.setPointerCapture(e.pointerId);
      swipe(e);
    }
    function release(e) { fingers.delete(e.pointerId); }
    function visibility() {
      cancelAnimationFrame(frame);
      frame = last = 0;
      fingers.clear();
      reduced = motion.matches;
      requestDraw();
    }
    const observer = new ResizeObserver(resize);
    function start() {
      if (running) return;
      running = true;
      if (!films.length) films.push(...palettes.map(makeFilm));
      observer.observe(canvas);
      resize();
      document.addEventListener('visibilitychange', visibility);
      motion.addEventListener('change', visibility);
      canvas.addEventListener('pointerdown', press);
      canvas.addEventListener('pointermove', swipe);
      for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(name, release);
      visibility();
    }
    function stop() {
      running = false;
      observer.disconnect();
      document.removeEventListener('visibilitychange', visibility);
      motion.removeEventListener('change', visibility);
      canvas.removeEventListener('pointerdown', press);
      canvas.removeEventListener('pointermove', swipe);
      for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.removeEventListener(name, release);
      visibility();
    }
    return {
      start, stop,
      refresh: () => refresh(true),
      popOne() { if (running && balls.length) pop(Math.floor(rand(0, balls.length))); }
    };
  };
})();
