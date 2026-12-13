// Small, seedable landscape sculptures. Bake the pigment into each face so
// whole groves can be drawn together, with just one material and no textures.
function questGroves(T) {
  const material = new T.MeshLambertMaterial({ vertexColors: true });
  const tau = 2 * Math.PI;
  const bark = new T.Color(0x754942);
  const pine = [0x196058, 0x20675d, 0x215561, 0x277268];
  const foliage = {
    oak: [0x62952e, 0x86ad38, 0x548f42, 0x9cba49],
    cherry: [0xffa2ad, 0xf481a7, 0xe888a8, 0xffc6b5],
    autumn: [0xf8a026, 0xf87532, 0xde552c, 0xf8b742],
    willow: [0x5aa365, 0x5c9d42, 0x8ac75a, 0x82b849]
  };

  function sculpture(seed) {
    let state = Math.imul(seed ^ 0x51ed270b, 0x45d9f3b) >>> 0;
    const positions = [];
    const colors = [];
    function rand(min, max) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return min + (max - min) * (state / 4294967296);
    }
    function face(a, b, c, color, tone = 1) {
      const scale = tone * rand(.94, 1.06);
      positions.push(...a, ...b, ...c);
      for (let i = 0; i < 3; i++) {
        colors.push(color.r * scale, color.g * scale, color.b * scale);
      }
    }
    // All rings wind counterclockwise when viewed from above.
    function band(lower, upper, color, shade = 1) {
      for (let i = 0; i < lower.length; i++) {
        const next = (i + 1) % lower.length;
        face(lower[i], lower[next], upper[i], color, shade * .9);
        face(upper[i], lower[next], upper[next], color, shade);
      }
    }
    function cap(ring, pole, color, shade, underside = false) {
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i], b = ring[(i + 1) % ring.length];
        if (underside) face(b, a, pole, color, shade);
        else face(a, b, pole, color, shade);
      }
    }
    function finish() {
      const geometry = new T.BufferGeometry();
      geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
      geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
      geometry.computeVertexNormals();
      const group = new T.Group();
      group.add(new T.Mesh(geometry, material));
      return group;
    }
    return { rand, face, band, cap, finish };
  }

  function offset([x, y, z], angle, radius, rise) {
    return [x + radius * Math.cos(angle), y + rise, z - radius * Math.sin(angle)];
  }

  function ring(center, count, radius, phase = 0) {
    return Array.from({length: count}, (_, i) => offset(center, phase + tau * i / count, radius, 0));
  }

  function tree(kind, seed) {
    const { rand, cap, band, finish } = sculpture(seed);
    const height = rand(4.5, 5.8);
    const phase = rand(0, tau);
    const trunk = [rand(-.16, .16), height * .29, rand(-.16, .16)];
    const fork = [rand(-.21, .21), height * .61, rand(-.21, .21)];
    const roots = ring([0, 0, 0], 6, .31, phase);
    const waist = ring(trunk, 6, .16, phase);
    band(roots, waist, bark, .74);
    band(waist, ring(fork, 6, .095, phase), bark);

    if (kind === 'pine') {
      const color = new T.Color(pine[Math.floor(rand(0, pine.length))]);
      const spread = rand(1.12, 1.42);
      // A folded, scalloped hem under each tier. Lift the notches and
      // stagger the tips to suggest individual snow-swept branches.
      for (let layer = 0; layer < 4; layer++) {
        const radius = spread * (1 - layer * .18);
        const center = [trunk[0], height * (.21 + layer * .166), trunk[2]];
        const tips = 8 - layer;
        const rim = [], shoulders = [];
        for (let i = 0; i < tips * 2; i++) {
          const theta = phase + layer * .71 + i * Math.PI / tips;
          const reach = i % 2 ? .64 : rand(.89, 1.09);
          rim.push(offset(center, theta, reach * radius, i % 2 ? .26 : rand(-.08, .08)));
          shoulders.push(offset(center, theta, reach * radius * .54, height * .12));
        }
        cap(rim, offset(center, 0, 0, .15), color, .46, true);
        band(rim, shoulders, color, .85 + layer * .15);
        const tip = [trunk[0] + .1, Math.min(height, center[1] + height * .31), trunk[2]];
        cap(shoulders, tip, color, 1.25 + layer * .16);
      }
      return finish();
    }

    const palette = foliage[kind] || foliage.oak;
    const spread = rand(1.45, 1.88);
    // Low oval crowns, with lit upper facets and deep shadow between layers.
    function crown(center, radius, color, tint) {
      const angle = rand(0, tau);
      const belly = ring(center, 6, radius, angle);
      const top = ring(offset(center, angle, radius * .11, radius * .53), 6, radius * .69, angle + .32);
      cap(belly, offset(center, 0, 0, -radius * .58), color, tint * .51, true);
      band(belly, top, color, tint);
      cap(top, offset(center, angle, radius * .19, radius * .75), color, tint * 1.19);
    }
    for (let i = 0; i < 6; i++) {
      const theta = phase + i * tau / 6;
      const reach = spread * rand(.46, .62);
      const joint = offset(trunk, theta, reach * .72, height * .19);
      const end = offset(joint, theta, reach * .28, height * rand(.15, .28));
      const elbow = ring(joint, 3, .092, theta);
      band(ring(trunk, 3, .105, theta), elbow, bark);
      cap(elbow, end, bark, 1);
      const leaf = new T.Color(palette[Math.floor(rand(0, palette.length))]);
      const radius = spread * rand(.41, .53);
      crown(end, radius, leaf, rand(.75, .97));
      if (kind === 'willow') {
        // Narrow, trailing fronds taper at different heights.
        for (let j = -1; j <= 1; j++) {
          const fringe = offset(end, theta + j * .65, radius * .73, .06);
          const tip = offset(fringe, theta, .12, -rand(1.11, 2.06));
          cap(ring(fringe, 4, .22, theta), tip, leaf, .79, true);
        }
      } else {
        const spray = offset(end, theta + .43, radius * .66, radius * .29);
        const buds = ring(spray, 5, radius * .39, theta);
        cap(buds, offset(spray, theta, .09, radius * .38), leaf, 1.25);
        cap(buds, offset(spray, theta, 0, -radius * .33), leaf, .82, true);
      }
    }
    const treetop = [fork[0], height - spread * .52, fork[2]];
    cap(ring(fork, 6, .095, phase), treetop, bark, .87);
    const topColor = new T.Color(palette[Math.floor(rand(0, palette.length))]);
    crown(treetop, spread * .67, topColor, 1.08);
    crown(offset(treetop, phase, spread * .48, -.14), spread * .43, topColor, .94);
    return finish();
  }

  function rock(seed) {
    const { rand, cap, band, finish } = sculpture(seed);
    const color = new T.Color().setHSL(rand(.58, .71), .13, rand(.16, .27));
    const phase = rand(0, tau);
    const base = ring([0, 0, 0], 7, rand(.72, 1.05), phase);
    const ridge = ring([.11, rand(.42, .68), -.15], 7, .71, phase + .25);
    const crown = ring([.17, .84, -.19], 7, .45, phase + .45);
    ridge.forEach(p => { p[1] += rand(-.14, .14); });
    band(base, ridge, color, .65);
    band(ridge, crown, color, 1.02);
    cap(crown, [.15, 1, -.23], color, 1.36);
    return finish();
  }

  function bloom(seed) {
    const { rand, cap, face, finish } = sculpture(seed);
    const phase = rand(0, tau);
    const petal = new T.Color([0xff92c5, 0xffc33f, 0xffebe8, 0xae95ff, 0x8fefff][Math.floor(rand(0, 5))]);
    const gold = new T.Color(0xffbc37);
    const green = new T.Color(0x699538);
    for (let i = 0; i < 11; i++) {
      const theta = phase + i * tau / 11;
      const bottom = ring(offset([0, 0, 0], theta, .18, 0), 3, .147, theta);
      cap(bottom, offset([0, 0, 0], theta, rand(.29, .53), rand(.21, .51)), green, rand(.7, 1.22));
    }
    for (let i = 0; i < 3; i++) {
      const center = offset([0, 0, 0], phase + i * tau / 3, rand(.14, .29), rand(.41, .62));
      cap(ring([center[0], 0, center[2]], 3, .038), center, green, .78);
      for (let j = 0; j < 5; j++) {
        const angle = phase + j * tau / 5;
        const tip = offset(center, angle, .177, .05);
        const left = offset(center, angle - .57, .135, .022);
        const right = offset(center, angle + .57, .135, .022);
        face(center, left, tip, petal);
        face(center, tip, right, petal);
      }
      cap(ring(center, 5, .07), offset(center, 0, 0, .096), gold, 1.12);
    }
    return finish();
  }

  function peak(seed) {
    const { rand, cap, band, finish } = sculpture(seed);
    const ink = new T.Color(0x484569);
    const stone = new T.Color(0x72769d);
    const ice = new T.Color(0xb6d7ff);
    const snow = new T.Color(0xfff7ec);
    const phase = rand(0, tau);
    const height = rand(10.3, 11.8);
    const tip = offset([0, 0, 0], phase, rand(.8, 1.65), height);
    // Alternate projecting buttresses and shadowed gullies. The snow
    // reaches farther down the gullies, independently on each ridge.
    const base = [], crags = [], snowline = [], summit = [];
    for (let i = 0; i < 18; i++) {
      const theta = phase + i * tau / 18;
      const reach = i % 2 ? .72 : 1;
      const rise = i % 2 ? rand(.45, .6) : rand(.66, .79);
      base.push(offset([0, 0, 0], theta, reach * rand(5.4, 6.7), 0));
      crags.push(offset([tip[0] * .34, 0, tip[2] * .34], theta, reach * rand(3.1, 4.55), height * rand(.28, .41)));
      snowline.push(offset([tip[0] * rise, 0, tip[2] * rise], theta, reach * (1 - rise) * 5.4, height * rise));
      summit.push(offset(tip, theta, reach * rand(.63, 1.05), -height * rand(.08, .18)));
    }
    band(base, crags, ink);
    band(crags, snowline, stone);
    band(snowline, summit, ice);
    cap(summit, tip, snow, .99);
    return finish();
  }

  return { tree, rock, bloom, peak };
}
