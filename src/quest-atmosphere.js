// Project effects from the same landmarks and trail as the camera and traveler.
// The landscape owns the animation clock, including transitions and pauses.
function questAtmosphere(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  function halo(center, edge) {
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 80;
    const brush = sprite.getContext('2d');
    const gradient = brush.createRadialGradient(40, 40, 0, 40, 40, 40);
    gradient.addColorStop(0, center);
    gradient.addColorStop(.31, edge);
    gradient.addColorStop(1, edge.slice(0, 7) + '00');
    brush.fillStyle = gradient;
    brush.fillRect(0, 0, 80, 80);
    return sprite;
  }

  // Bake two translucent cloud banks once. Sinuous rows give them feathered
  // edges and internal curls even at the closest zoom.
  function veil(phase) {
    const sprite = document.createElement('canvas');
    const w = sprite.width = 280, h = sprite.height = 104;
    const brush = sprite.getContext('2d');
    const image = brush.createImageData(w, h);
    for (let i = 0; i < w; i++) {
      const x = i * 2 / w - 1;
      const bend = .19 * Math.sin(5 * x + phase) + .07 * Math.sin(17 * x - phase);
      const edge = (1 - x * x) ** 2;
      for (let j = 0; j < h; j++) {
        const y = j * 2 / h - 1;
        const drift = y - bend + .055 * Math.cos(16 * x + 7 * y + phase);
        const fold = .5 + .5 * Math.cos(15 * drift + 2.5 * Math.sin(6 * x + 4 * y));
        const density = Math.exp(-3.8 * drift * drift) * edge * (1 - y * y);
        const k = (j * w + i) * 4;
        image.data[k] = 156 + 41 * fold + 20 * phase;
        image.data[k + 1] = 183 + 46 * fold - 8 * phase;
        image.data[k + 2] = 255;
        image.data[k + 3] = 255 * density * (.73 + .27 * fold);
      }
    }
    brush.putImageData(image, 0, 0);
    return sprite;
  }

  const blue = veil(0), lilac = veil(1);
  const warm = halo('#fffde2', '#ffb633af');
  const ice = halo('#fbffff', '#68e8ff99');
  const star = new Path2D('M0 -1 Q.06 -.1 .76 0 Q.06 .1 0 1 Q-.06 .1 -.76 0 Q-.06 -.1 0 -1Z');
  const paw = new Path2D('M-4 2 Q0 -4 4 2 Q7 7 1 5 Q0 4 -1 5 Q-7 7 -4 2Z');
  for (const [x,y] of [[-5,-1.8],[-2,-4.9],[2,-4.9],[5,-1.8]]) {
    paw.moveTo(x + 1.48, y);
    paw.ellipse(x, y, 1.48, 1.9, 0, 0, Math.PI * 2);
  }

  function glow(sprite, x, y, radius, alpha) {
    ctx.globalAlpha = alpha;
    ctx.drawImage(sprite, x - radius, y - radius, 2 * radius, 2 * radius);
  }

  function sparkle(x, y, size, alpha) {
    glow(warm, x, y, size * 2.3, alpha * .65);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#fffde5';
    ctx.fill(star);
    ctx.restore();
  }

  function pawprints(point, unit, distance, time) {
    const count = Math.min(14, Math.max(4, Math.floor(distance / 2.4)));
    const size = Math.max(.57, Math.min(1.8, unit / 12));
    for (let i = 0; i < count; i++) {
      const t = .08 + .84 * (i + .5) / count;
      const a = point(t), b = point(t + .015);
      const pulse = (.5 + .5 * Math.cos(6.283 * (t - time * .39))) ** 3;
      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.rotate(Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2);
      ctx.scale(size, size);
      ctx.translate(i % 2 ? 2.6 : -2.6, 0);
      glow(warm, 0, 0, 15, .42 + pulse * .56);
      ctx.globalAlpha = .74 + pulse * .26;
      ctx.lineWidth = 1.95;
      ctx.strokeStyle = '#774122';
      ctx.stroke(paw);
      ctx.fillStyle = pulse > .28 ? '#ffffeb' : '#ffed97';
      ctx.fill(paw);
      ctx.restore();
    }
  }

  function unlock(point, unit, fraction) {
    const strength = Math.sin(Math.PI * fraction);
    for (let i = 0; i < 28; i++) {
      const t = .28 + .45 * i / 27;
      const p = point(t);
      const angle = t * 25 + fraction * 8;
      const x = p.x + Math.cos(angle) * unit * 1.75;
      const y = p.y + (Math.sin(angle) - fraction * 2) * unit;
      glow(i % 2 ? warm : ice, x, y, 1.65 * unit, strength * .46);
      sparkle(x, y, unit * (.26 + .08 * (i % 4)), strength);
    }
  }

  return function draw({geo, realm, project, width, height, unit, time, earned, opening, fraction, reduce}) {
    if (!width || !height) return;
    const density = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(1600000 / (width * height)));
    const w = Math.round(width * density), h = Math.round(height * density);
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    ctx.setTransform(w / width, 0, 0, h / height, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const clock = reduce ? 0 : time;

    // Small flecks of reflected skylight break up the water even on the
    // software renderer, where the shaded terrain can stay cached.
    ctx.fillStyle = '#e4ffff';
    for (const {x,z,phase} of realm.ripplesOnWater) {
      const pulse = Math.sin(phase + clock * 1.35);
      if (pulse < .33) continue;
      const p = project(x + pulse * .28, 0, z);
      if (p.x < 0 || p.x > width || p.y < 0 || p.y > height) continue;
      ctx.globalAlpha = (pulse - .33) * .74;
      ctx.fillRect(p.x, p.y, unit * (.27 + pulse * .45), Math.max(1,unit * .085));
    }
    for (const site of geo.sites) {
      const {x, y, z, i} = site;
      const p = project(x, y, z);
      const span = site.w * unit;
      if (p.x < -2 * span || p.x > width + 2 * span || p.y < -span || p.y > height + 2 * span) continue;
      const wind = Math.sin(clock * .29 + i * 2.7) * span * .14;
      if (i === 8) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#f0ffff';
        ctx.lineWidth = Math.max(.75, unit * .085);
        for (const streams of realm.falls) {
          for (let k = 1; k < streams.length - 1; k++) {
            const t = (clock * (.69 + k * .017) + k * .62) % 1;
            const start = streams[k](t), end = streams[k](Math.min(1, t + .15));
            const a = project(start.x, start.y, start.z), b = project(end.x, end.y, end.z);
            ctx.globalAlpha = .8 * Math.sin(Math.PI * t);
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        ctx.restore();
        const cloud = project(x, y - 4, z + 6);
        ctx.globalAlpha = .63;
        ctx.drawImage(blue, cloud.x - 1.67 * span + wind, cloud.y - .35 * span, span * 3.34, span * .75);
        ctx.globalAlpha = .55;
        ctx.drawImage(lilac, cloud.x - 1.2 * span - wind, cloud.y - .16 * span, span * 2.56, span * .55);
      }

      const cover = i === opening ? 1 - fraction : i > earned ? 1 : 0;
      if (cover > 0) {
        ctx.globalAlpha = .64 * cover;
        ctx.drawImage(blue, p.x - span * 1.51 + wind, p.y - span * .74, span * 3.05, span * 1.48);
        ctx.globalAlpha = .43 * cover;
        ctx.drawImage(lilac, p.x - span * 1.23 - wind, p.y - span * .88, span * 2.66, span * 1.08);
      }

      if (i === 9) {
        const moon = project(x, y + 15.41, z - 1.68);
        glow(warm, moon.x, moon.y, 5.5 * unit, .62 + .08 * Math.sin(clock * 1.9));
        for (let j = 0; j < 10; j++) {
          const angle = j * 2.4;
          const radius = (2.4 + j % 3) * unit;
          sparkle(moon.x + Math.cos(angle) * radius, moon.y + Math.sin(angle) * radius * .7,
            unit * (.17 + .11 * (j % 3)), .64 + .34 * Math.sin(clock * 2 + j));
        }
      }
      if (i === 1 || i === earned || i === earned - 1) {
        for (let j = 0; j < 16; j++) {
          const phase = j * 2.4 + i;
          const firefly = project(x + Math.cos(phase) * site.w * .6 + Math.sin(clock + j),
            y + 1.8 + 1.2 * Math.sin(clock * 1.5 + phase), z + Math.sin(phase) * site.d * .55);
          const pulse = .57 + .42 * Math.sin(phase * 4 + clock * 2.7);
          glow(warm, firefly.x, firefly.y, .68 * unit, pulse);
          glow(ice, firefly.x, firefly.y, .28 * unit, pulse);
        }
      }
    }

    for (const lamp of realm.lights) {
      const p = project(lamp.x, lamp.y, lamp.z);
      glow(warm, p.x, p.y, 1.43 * unit, .53 + .06 * Math.sin(lamp.x + clock * 3));
      glow(warm, p.x, p.y, .45 * unit, .88);
    }
    function route(index, t) {
      const p = geo.sample(index, t);
      return project(p.x, p.y + .1, p.z);
    }
    if (opening >= 0 && opening < geo.sites.length && !reduce && fraction < 1) {
      unlock(t => route(opening, t), unit, fraction);
    } else if (earned < geo.sites.length) {
      const from = geo.sample(earned, 0), to = geo.sample(earned, 1);
      pawprints(t => route(earned, t), unit, Math.hypot(to.x - from.x, to.z - from.z), clock);
    }
    ctx.globalAlpha = 1;
  };
}
