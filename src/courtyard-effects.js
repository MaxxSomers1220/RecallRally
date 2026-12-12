// The effect layer travels with the scenery. All anchors use painting percentages.
function academyEffects(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { setScene() {}, setActive() {}, burst() {} };

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = Math.PI * 2;
  const discoveries = [];
  let scene = null;
  let active = false;
  let width = 0, height = 0, unit = 1;
  let frame = 0, previous = 0, time = 0;

  // Cache soft lights at sprite resolution instead of blurring the entire canvas.
  function halo(color, middle) {
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 96;
    const brush = sprite.getContext('2d');
    const gradient = brush.createRadialGradient(48, 48, 0, 48, 48, 48);
    gradient.addColorStop(0, color);
    gradient.addColorStop(.35, middle);
    gradient.addColorStop(1, 'transparent');
    brush.fillStyle = gradient;
    brush.fillRect(0, 0, 96, 96);
    return sprite;
  }
  const amber = halo('#fffbd3', '#ffb34180');
  const mist = halo('#f4efff', '#e2edffaa');
  const shimmer = halo('#f7ffff', '#76e8ff88');

  function light(sprite, x, y, radius, alpha) {
    ctx.globalAlpha = alpha;
    ctx.drawImage(sprite, x - radius, y - radius, radius * 2, radius * 2);
  }

  const star = new Path2D('M0 -1 Q.08 -.1 .7 0 Q.08 .1 0 1 Q-.08 .1 -.7 0 Q-.08 -.1 0 -1Z');
  const petal = new Path2D('M-4 -1 Q-5 -5 1 -3 Q4 -2 6 1 Q0 4 -5 2Z');
  const wing = new Path2D('M0 0 C1 -5 7 -10 10 -8 Q12 -4 6 .4 C10 3 5 8 4 7 Q1 6 0 0Z');
  const veins = new Path2D('M0 0 Q5 -2 9 -7 M2 -1 L6 -6 M0 0 Q4 0 7 0 M0 0 Q4 2 5 6');

  function sparkle(x, y, size, alpha) {
    light(amber, x, y, size * 2, alpha * .62);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.scale(size, size);
    ctx.fillStyle = '#fffcd6';
    ctx.fill(star);
    ctx.restore();
  }

  function butterfly(x, y, index) {
    const phase = time * 1.6 + index * 4;
    const flutter = .61 + .39 * Math.sin(phase * 13);
    const lilac = index % 2;
    x += unit * (26 * Math.sin(phase) + 8 * Math.sin(phase * 2.2));
    y += unit * (11 * Math.cos(phase * 1.6) + 3 * Math.cos(phase * 4));
    light(shimmer, x, y, 16 * unit, .52);
    ctx.save();
    ctx.globalAlpha = .94;
    ctx.translate(x, y);
    ctx.rotate(Math.cos(phase) * .92);
    ctx.scale(unit, unit);
    ctx.fillStyle = '#301c46';
    ctx.fillRect(-.8, -3, 1.6, 8);
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side * flutter, 1);
      ctx.fillStyle = lilac ? '#d3a3ff' : '#60e1ff';
      ctx.strokeStyle = '#3e346e';
      ctx.lineWidth = 1.1;
      ctx.fill(wing);
      ctx.stroke(wing);
      ctx.strokeStyle = '#fff6d4';
      ctx.lineWidth = .65;
      ctx.stroke(veins);
      ctx.fillStyle = '#ffe07c';
      ctx.beginPath();
      ctx.arc(8, -5, 1.4, 0, tau);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function waterfall(x, y, span, drop) {
    // Broken strands gather speed at the foot of the fall.
    ctx.strokeStyle = '#d8ffff';
    ctx.lineWidth = unit;
    for (let i = 0; i < 12; i++) {
      const t = (time * (1.1 + .14 * (i % 4)) + i * .618) % 1;
      const px = x + span * (.4 * Math.sin(i * 5) + .02 * Math.cos(time + i));
      ctx.globalAlpha = .48 * Math.sin(Math.PI * t);
      ctx.beginPath();
      ctx.moveTo(px, y + drop * t * t);
      ctx.lineTo(px, y + drop * Math.min(1, t * t + .13 * t));
      ctx.stroke();
    }
    for (let i = 0; i < 5; i++) {
      const t = (time * .63 + i * .2) % 1;
      light(mist, x + span * .42 * Math.cos(i * 3), y + drop - span * .42 * t,
        span * (.28 + .24 * t), .22 * Math.sin(Math.PI * t));
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    let index = 0;
    for (const [x, y] of scene.lights || []) {
      const glow = .38 + .07 * Math.sin(time * 2 + index++) + .035 * Math.sin(time * 7 + x);
      light(amber, x * width / 100, y * height / 100, 24 * unit, glow);
      light(amber, x * width / 100, y * height / 100, 7 * unit, .72);
    }
    for (const [x, y] of scene.smoke || []) {
      for (let i = 0; i < 9; i++) {
        const t = (time * .21 + i / 9) % 1;
        const drift = t * (32 + 10 * Math.sin(time * 1.3 - t * 7 + x));
        light(mist, x * width / 100 + drift * unit, y * height / 100 - t * 78 * unit,
          (6 + 21 * t) * unit, .14 * Math.sin(Math.PI * t));
      }
    }
    for (const [x, y, span, drop] of scene.falls || []) {
      waterfall(x * width / 100, y * height / 100, span * width / 100, drop * height / 100);
    }
    index = 0;
    for (const [x, y] of scene.butterflies || []) {
      butterfly(x * width / 100, y * height / 100, index++);
    }

    // Offset each particle's phase so opening the scene never starts a shower.
    for (let i = 0; i < 31; i++) {
      const t = (i * .683 + time * .082) % 1;
      const x = width * ((i * .376) % 1) + 15 * unit * Math.sin(time + i);
      const y = height * (.86 - .49 * ((i * .285) % 1)) - t * 70 * unit;
      sparkle(x, y, unit * (1.6 + i % 4), .86 * Math.sin(Math.PI * t) ** 4);
    }
    for (let i = 0; i < 22; i++) {
      const t = (time * (.049 + .01 * (i % 3)) + i * .619) % 1;
      const angle = time * 1.7 + i;
      const scale = unit * (.53 + .18 * (i % 4));
      const x = width * (((i * .419 + t * .29) % 1) * 1.2 - .1);
      ctx.save();
      ctx.globalAlpha = Math.min(.9, t * 6, (1 - t) * 6);
      ctx.translate(x + 17 * unit * Math.sin(angle), height * t);
      ctx.rotate(.9 * Math.sin(angle) + i);
      ctx.scale(scale, scale * Math.cos(angle * 1.6));
      ctx.fillStyle = i % 2 ? '#ffdce5' : '#ffb3ce';
      ctx.fill(petal);
      ctx.restore();
    }

    for (const spot of discoveries) {
      const t = (time - spot.start) / 1.1;
      const x = spot.x * width / 100, y = spot.y * height / 100;
      light(amber, x, y, (20 + t * 36) * unit, .68 * (1 - t) ** 2);
      for (let i = 0; i < 15; i++) {
        const angle = tau * i / 15;
        const radius = unit * (18 + 9 * (i % 5)) * (1 - (1 - t) ** 3);
        sparkle(x + radius * Math.cos(angle), y + radius * Math.sin(angle) - t * 21 * unit,
          unit * (4 + i % 4), (1 - t) * (.8 + .2 * Math.sin(i + t * 15)));
      }
    }
    ctx.globalAlpha = 1;
  }

  function animate(now) {
    if (!canvas.isConnected) {
      frame = 0;
      return;
    }
    frame = requestAnimationFrame(animate);
    if (now - previous < 32) return;
    time += Math.min(now - previous, 80) / 1000;
    previous = now;
    while (discoveries.length && time - discoveries[0].start >= 1.1) discoveries.shift();
    draw();
  }

  function sync() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    discoveries.length = 0;
    if (!active || !scene || document.hidden || !width || !height) return;
    draw();
    previous = performance.now();
    if (!reduced.matches) frame = requestAnimationFrame(animate);
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (width && height) {
      const density = Math.min(devicePixelRatio || 1, 1.6, Math.sqrt(1600000 / (width * height)));
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
      ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
      unit = Math.max(.68, Math.min(1.65, width / 1250));
    }
    sync();
  }

  if (typeof ResizeObserver === 'function') new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  resize();

  return {
    setScene(next) {
      scene = next;
      sync();
    },
    setActive(next) {
      if (active === next) return;
      active = next;
      sync();
    },
    burst(x, y) {
      if (!frame) return;
      if (discoveries.length >= 4) discoveries.shift();
      discoveries.push({x, y, start: time});
    }
  };
}
